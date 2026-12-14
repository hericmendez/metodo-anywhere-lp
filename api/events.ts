import type { IncomingMessage, ServerResponse } from "node:http";

import { EventsService } from "../server/events/events-service";
import { handleEventsRequest } from "../server/events/http-handler";

/**
 * Adaptador Vercel para `GET /api/events` (homologação/desenvolvimento).
 *
 * Arquivo deliberadamente fino: apenas traduz a requisição/resposta da
 * plataforma para a lógica portável em `server/events/`. No VPS futuro,
 * este arquivo é substituído por um `listen()` Node equivalente — serviço,
 * contrato, cache e validações permanecem os mesmos.
 *
 * Variáveis de ambiente (somente servidor, nunca `VITE_*`):
 * - `GOOGLE_APPS_SCRIPT_URL`
 * - `GOOGLE_APPS_SCRIPT_SECRET`
 */
let serviceSingleton: EventsService | null = null;

function getService(): EventsService {
  serviceSingleton ??= new EventsService({
    appsScriptUrl: process.env.GOOGLE_APPS_SCRIPT_URL ?? "",
    sharedSecret: process.env.GOOGLE_APPS_SCRIPT_SECRET ?? "",
  });
  return serviceSingleton;
}

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  if (req.method !== undefined && req.method !== "GET") {
    res.writeHead(405, { "content-type": "application/json; charset=utf-8" });
    res.end(
      JSON.stringify({
        error: { code: "INVALID_RANGE", message: "Método não permitido." },
      }),
    );
    return;
  }

  const rawUrl = req.url ?? "/";
  const query = Object.fromEntries(
    new URL(rawUrl, "http://localhost").searchParams,
  );

  const result = await handleEventsRequest(query, getService());

  res.writeHead(result.status, result.headers);
  res.end(JSON.stringify(result.body));
}
