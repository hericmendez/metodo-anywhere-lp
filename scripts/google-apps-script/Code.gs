/**
 * Método Anywhere — API pública (somente leitura) da agenda de eventos.
 *
 * Fluxo: Google Sheets (aba "Eventos") → este Web App → proxy server-side
 * (`/api/events`) → React. A planilha NÃO é pública: o Web App roda sob a
 * identidade do proprietário e valida um segredo compartilhado (Script
 * Properties) antes de qualquer leitura.
 *
 * Configuração (ver docs/GOOGLE_SHEETS_SETUP.md):
 * 1. Project Settings → Time zone: (GMT-03:00) America/Sao_Paulo.
 * 2. Project Settings → Script Properties: SHARED_SECRET = valor aleatório.
 * 3. Deploy → Web App: "Execute as: Me", "Who has access: Anyone".
 *    (O acesso público do Web App é seguro apenas porque a validação do
 *    segredo ocorre antes de ler qualquer célula.)
 *
 * O segredo trafega como parâmetro `key` porque Web Apps do Apps Script não
 * suportam headers customizados de forma confiável. Risco residual: logs de
 * execução podem registrar parâmetros — por isso o segredo deve ser tratado
 * como rotacionável e nunca aparecer em logs da aplicação, docs ou Git.
 */

var SHEET_NAME = "Eventos";
var CACHE_TTL_SECONDS = 300; // ~5 minutos, alinhado à política geral
var MAX_RANGE_DAYS = 31;
var REQUIRED_HEADERS = [
  "id",
  "data",
  "hora_inicio",
  "hora_fim",
  "titulo",
  "tema",
  "descricao",
  "especialista",
  "especialista_descricao",
  "modalidade",
  "link_participacao",
  "link_inscricao",
  "status",
];

function doGet(e) {
  try {
    if (!isAuthorized(e)) {
      return jsonResponse({
        error: { code: "EVENT_SOURCE_UNAVAILABLE", message: "Não autorizado." },
      });
    }

    var from = String((e && e.parameter && e.parameter.from) || "");
    var to = String((e && e.parameter && e.parameter.to) || "");
    if (!isValidRange(from, to)) {
      return jsonResponse({
        error: { code: "INVALID_RANGE", message: "Intervalo inválido." },
      });
    }

    var cache = CacheService.getPublicCache();
    var cacheKey = "v1_" + from + "_" + to;
    var cached = null;
    try {
      cached = cache.get(cacheKey);
    } catch (err) {
      cached = null;
    }
    if (cached) return jsonResponse(JSON.parse(cached));

    var events = readPublishedEvents(from, to);
    var payload = {
      events: events,
      updatedAt: Utilities.formatDate(
        new Date(),
        "America/Sao_Paulo",
        "yyyy-MM-dd'T'HH:mm:ssXXX",
      ),
      timeZone: "America/Sao_Paulo",
      range: { from: from, to: to },
    };

    try {
      cache.put(cacheKey, JSON.stringify(payload), CACHE_TTL_SECONDS);
    } catch (err) {
      /* cache é opcional */
    }
    return jsonResponse(payload);
  } catch (err) {
    // Nunca vazar stack traces, mensagens internas ou segredos.
    return jsonResponse({
      error: {
        code: "EVENT_SOURCE_UNAVAILABLE",
        message: "Não foi possível consultar a agenda.",
      },
    });
  }
}

function isAuthorized(e) {
  var expected =
    PropertiesService.getScriptProperties().getProperty("SHARED_SECRET") || "";
  var provided = String((e && e.parameter && e.parameter.key) || "");
  if (!expected || !provided) return false;
  // Comparação em tempo (aproximadamente) constante sobre os bytes.
  var a = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, expected);
  var b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, provided);
  var diff = 0;
  for (var i = 0; i < a.length; i++) diff |= (a[i] & 0xff) ^ (b[i] & 0xff);
  return diff === 0;
}

function isValidRange(from, to) {
  if (!isRealCivilDate(from) || !isRealCivilDate(to) || from > to) return false;
  return civilDayNumber(to) - civilDayNumber(from) + 1 <= MAX_RANGE_DAYS;
}

function readPublishedEvents(from, to) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error("Aba Eventos não encontrada");

  // getValues(): valores TIPADOS (Date/number/string), imunes ao locale de
  // exibição. getDisplayValues() devolveria "15/01/2027" numa planilha
  // pt-BR para uma data digitada normalmente — formato que rejeitamos.
  var values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];

  var headers = values[0].map(function (h) {
    return String(h).trim();
  });
  for (var i = 0; i < REQUIRED_HEADERS.length; i++) {
    if (headers.indexOf(REQUIRED_HEADERS[i]) === -1)
      throw new Error("Cabeçalho ausente");
  }
  var col = {};
  REQUIRED_HEADERS.forEach(function (name) {
    col[name] = headers.indexOf(name);
  });

  var events = [];
  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    if (
      String(row[col.status] || "")
        .trim()
        .toLowerCase() !== "publicado"
    )
      continue;

    var ev = normalizeRow(row, col);
    if (ev === null) continue; // linha inválida: nunca publicada
    if (ev.date < from || ev.date > to) continue;
    events.push(ev);
  }

  events.sort(function (a, b) {
    if (a.date !== b.date) return a.date < b.date ? -1 : 1;
    if (a.startTime !== b.startTime) return a.startTime < b.startTime ? -1 : 1;
    return a.id < b.id ? -1 : 1;
  });
  return events;
}

function normalizeRow(row, col) {
  function cell(name) {
    return String(row[col[name]] || "").trim();
  }

  var id = cell("id");
  var titulo = cell("titulo");
  var tema = cell("tema");
  var especialista = cell("especialista");
  var modalidade = cell("modalidade").toLowerCase();

  var date = normalizeDateCell(row[col.data]);
  var startTime = normalizeTimeCell(row[col.hora_inicio]);
  var endTime = normalizeTimeCell(row[col.hora_fim]);

  if (!id || !titulo || !tema || !especialista) return null;
  if (modalidade !== "online" && modalidade !== "presencial") return null;
  if (!date || !startTime || !endTime || endTime <= startTime) return null;

  var linkParticipacao = cell("link_participacao");
  var linkInscricao = cell("link_inscricao");
  if (linkParticipacao && !isHttpsUrl(linkParticipacao)) return null;
  if (linkInscricao && !isHttpsUrl(linkInscricao)) return null;

  // SOMENTE campos públicos do contrato — nada além disto sai da planilha.
  return {
    id: id,
    date: date,
    startTime: startTime,
    endTime: endTime,
    title: titulo,
    topic: tema,
    description: cell("descricao") || null,
    speaker: especialista,
    speakerDescription: cell("especialista_descricao") || null,
    modality: modalidade,
    participationUrl: linkParticipacao || null,
    registrationUrl: linkInscricao || null,
  };
}

/**
 * Normaliza o valor bruto da célula de data:
 * - Date (célula de data do Sheets): formata em America/Sao_Paulo.
 * - String "AAAA-MM-DD" (texto puro): validação estrita de existência.
 * - Qualquer outro formato textual (ex.: "15/01/2027", "15 de janeiro"):
 *   REJEITADO — ambíguo demais para publicar silenciosamente.
 * O fuso da planilha e o do projeto Apps Script DEVEM ser
 * America/Sao_Paulo (Settings), para a célula digitada como 19:00 ser
 * interpretada e formatada nesse mesmo fuso.
 */
function normalizeDateCell(value) {
  if (value instanceof Date) {
    if (isNaN(value.getTime())) return null;
    return Utilities.formatDate(value, "America/Sao_Paulo", "yyyy-MM-dd");
  }
  if (typeof value !== "string") return null;
  var raw = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return isRealCivilDate(raw) ? raw : null;
  return null;
}

/**
 * Normaliza o valor bruto da célula de horário:
 * - Date (célula de hora do Sheets): formata "HH:mm" em America/Sao_Paulo.
 * - String "HH:mm" ou "HH:mm:ss": aceita, devolve "HH:mm".
 * - Qualquer outro formato: REJEITADO.
 */
function normalizeTimeCell(value) {
  if (value instanceof Date) {
    if (isNaN(value.getTime())) return null;
    return Utilities.formatDate(value, "America/Sao_Paulo", "HH:mm");
  }
  if (typeof value !== "string") return null;
  var m = /^([01]\d|2[0-3]):([0-5]\d)(:\d{2})?$/.exec(value.trim());
  return m ? m[1] + ":" + m[2] : null;
}

function isHttpsUrl(value) {
  return /^https:\/\//i.test(value);
}

function isRealCivilDate(value) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return false;
  var month = Number(m[2]);
  var day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1) return false;
  var daysInMonth = [
    31,
    isLeap(Number(m[1])) ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];
  return day <= daysInMonth[month - 1];
}

function isLeap(year) {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

/** Número serial do dia (só para diferenças) via UTC civil — sem componentes locais. */
function civilDayNumber(value) {
  var parts = value.split("-").map(Number);
  return Math.floor(Date.UTC(parts[0], parts[1] - 1, parts[2]) / 86400000);
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
