/**
 * Dados fictícios da DEMO da futura plataforma (branch demo/apresentacao-cliente).
 *
 * Todos os artigos, vagas, eventos, inscrições, parceiros e números de
 * analytics abaixo são INVENTADOS para demonstração visual. Nenhuma empresa,
 * pessoa ou oportunidade aqui é real; nada é enviado a serviços externos.
 * Esta camada NÃO é usada pelos serviços reais das Fases 3/4.
 */

export interface DemoArticle {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: string;
  publishedAt: string; // ISO date
  status: "publicado" | "rascunho";
  views: number;
  body: string[];
}

export const demoArticleCategories = [
  "Trabalho remoto",
  "Carreira",
  "Produtividade",
  "Mercado de trabalho",
  "Desenvolvimento profissional",
] as const;

export const demoArticles: DemoArticle[] = [
  {
    id: "art-1",
    slug: "primeiros-passos-home-office",
    title: "Primeiros passos para sair do presencial e ir para o home office",
    summary:
      "Um roteiro simples para entender onde você está, quais funções já são remotas e como organizar a transição sem promessas milagrosas.",
    category: "Trabalho remoto",
    publishedAt: "2026-11-04",
    status: "publicado",
    views: 1840,
    body: [
      "Trabalhar de casa não começa abrindo o notebook: começa entendendo quais funções do seu perfil já são exercidas remotamente por outras pessoas. Faça uma lista do que você faz hoje e, para cada item, pesquise se existe vaga remota com essas atividades.",
      "Depois, escolha uma área principal e prepare currículo e LinkedIn direcionados para ela. Currículo genérico demais costuma ser ignorado — recrutadores procuram correspondência com a vaga.",
      "Por fim, monte uma rotina de busca: poucos canais, candidaturas bem feitas e registro do que já foi enviado. Constância vence volume.",
    ],
  },
  {
    id: "art-2",
    slug: "sinais-de-golpe-em-vagas",
    title:
      "Golpe ou vaga de verdade? 6 sinais para desconfiar antes de se candidatar",
    summary:
      "Taxa para cadastro, salário alto demais para quase nenhuma exigência, contratação sem entrevista: aprenda a reconhecer os sinais clássicos de golpe.",
    category: "Mercado de trabalho",
    publishedAt: "2026-11-11",
    status: "publicado",
    views: 2315,
    body: [
      "Vaga de verdade não cobra para você trabalhar. Se pedirem taxa de cadastro, treinamento ou compra de equipamento como condição para começar, pare.",
      "Desconfie também de salários muito acima do mercado para pouquíssima exigência, contratações com pressa extrema e empresas que não têm site ou LinkedIn verificáveis.",
      "Na dúvida, pesquise o nome da empresa, o site oficial e o LinkedIn dela antes de responder qualquer mensagem.",
    ],
  },
  {
    id: "art-3",
    slug: "curriculo-para-vaga-remota",
    title: "O que ajustar no currículo quando a vaga é remota",
    summary:
      "Resumo profissional direto, ferramentas citadas com contexto e disponibilidade de fuso: os ajustes que mais aparecem em currículos aprovados para vagas remotas.",
    category: "Carreira",
    publishedAt: "2026-11-18",
    status: "publicado",
    views: 1522,
    body: [
      "No topo do currículo, diga em uma ou duas linhas qual é o seu perfil e para que tipo de vaga remota você está se candidatando. Isso ajuda quem lê a entender rápido.",
      "Cite ferramentas com contexto: em vez de apenas listar planilhas, mostre o que você fazia com elas. E informe cidade, fuso e disponibilidade de horário de forma clara.",
      "Revise erros de digitação e exporte em PDF com o nome do arquivo legível, por exemplo: nome-sobrenome-curriculo.pdf.",
    ],
  },
  {
    id: "art-4",
    slug: "rotina-sem-distracoes",
    title: "Rotina em casa sem cair nas distrações (nem na culpa)",
    summary:
      "Horário de começo e fim, mesa de trabalho delimitada e pausas de verdade: uma estrutura mínima para produzir em home office.",
    category: "Produtividade",
    publishedAt: "2026-11-25",
    status: "publicado",
    views: 987,
    body: [
      "Defina um lugar para trabalhar — mesmo que seja um canto da mesa — e use esse lugar só para o trabalho. O cérebro associa o espaço à postura.",
      "Combine horários de começo, pausas e fim com quem divide a casa com você. Limite claro reduz interrupções e a sensação de estar sempre trabalhando.",
      "Feche o dia com uma lista curta do que ficou para amanhã. Isso evita que as pendências virem parte da noite.",
    ],
  },
  {
    id: "art-5",
    slug: "entrevista-online",
    title: "Entrevista online: preparação técnica e comportamental",
    summary:
      "Teste de áudio e vídeo, fundo neutro, respostas com exemplos das suas experiências: checklist prático antes da conversa com o recrutador.",
    category: "Desenvolvimento profissional",
    publishedAt: "2026-12-02",
    status: "publicado",
    views: 1204,
    body: [
      "Um dia antes, teste câmera, microfone e internet no mesmo horário da entrevista. No dia, entre com 10 minutos de antecedência e feche abas desnecessárias.",
      "Prepare exemplos concretos de situações que você resolveu: o que aconteceu, o que você fez e qual foi o resultado. Entrevistas remotas valorizam clareza, não frases prontas.",
      "Tenha à mão papel, caneta e o resumo da vaga impresso ou em outra tela. Anotar perguntas mostra interesse real.",
    ],
  },
  {
    id: "art-6",
    slug: "onde-procurar-vagas-remotas",
    title: "Onde procurar vagas remotas (além dos sites óbvios)",
    summary:
      "Plataformas especializadas, páginas de carreiras das empresas e alertas bem configurados: como montar uma busca que funciona.",
    category: "Trabalho remoto",
    publishedAt: "2026-12-09",
    status: "rascunho",
    views: 0,
    body: [
      "Rascunho de demonstração: texto completo seria publicado pela Thaíssa na versão real da plataforma.",
    ],
  },
];

/* ------------------------------------------------------------------ */

export type DemoJobStatus = "aberta" | "encerrada" | "expirada";

export interface DemoJob {
  id: string;
  title: string;
  company: string;
  role: string;
  area: string;
  description: string;
  requirements: string[];
  modality: "Remoto" | "Híbrido" | "Presencial";
  location: string;
  publishedAt: string;
  deadline: string;
  applyUrl: string;
  status: DemoJobStatus;
}

/** Empresas e vagas 100% fictícias, apenas para demonstração. */
export const demoJobs: DemoJob[] = [
  {
    id: "vaga-1",
    title: "Atendente de suporte ao cliente (remoto)",
    company: "Lume Atendimento (fictícia)",
    role: "Atendente de suporte",
    area: "Atendimento",
    description:
      "Atendimento a clientes por chat e e-mail para empresa de tecnologia em expansão. Treinamento inicial remunerado e jornada em horário comercial.",
    requirements: [
      "Experiência com atendimento",
      "Boa digitação",
      "Internet estável",
    ],
    modality: "Remoto",
    location: "Brasil",
    publishedAt: "2026-12-01",
    deadline: "2026-12-20",
    applyUrl: "https://example.org/vagas/atendente",
    status: "aberta",
  },
  {
    id: "vaga-2",
    title: "Assistente administrativo remoto",
    company: "Vetor Serviços (fictícia)",
    role: "Assistente administrativo",
    area: "Administrativo",
    description:
      "Organização de documentos, planilhas e atendimento interno para escritório de serviços. Ambiente calmo e rotina previsível.",
    requirements: ["Pacotes de escritório", "Organização", "Comunicação clara"],
    modality: "Remoto",
    location: "São Paulo (remoto)",
    publishedAt: "2026-12-03",
    deadline: "2026-12-28",
    applyUrl: "https://example.org/vagas/administrativo",
    status: "aberta",
  },
  {
    id: "vaga-3",
    title: "Analista de RH júnior — recrutamento",
    company: "Prumo Gestão (fictícia)",
    role: "Analista de RH",
    area: "Recursos Humanos",
    description:
      "Apoio a processos de recrutamento e seleção: triagem de currículos, agendamento de entrevistas e contato com candidatos.",
    requirements: [
      "Conhecimento de recrutamento",
      "Proatividade",
      "Boa comunicação",
    ],
    modality: "Híbrido",
    location: "Belo Horizonte (híbrido)",
    publishedAt: "2026-11-24",
    deadline: "2026-12-10",
    applyUrl: "https://example.org/vagas/rh",
    status: "encerrada",
  },
  {
    id: "vaga-4",
    title: "Vendedora interna de cursos online",
    company: "Horizonte Educação (fictícia)",
    role: "Vendedora interna",
    area: "Vendas",
    description:
      "Prospecção e atendimento de interessados em cursos online, com metas claras e treinamento de produto.",
    requirements: [
      "Experiência em vendas",
      "Disciplina com metas",
      "CRM básico",
    ],
    modality: "Remoto",
    location: "Brasil",
    publishedAt: "2026-11-18",
    deadline: "2026-11-30",
    applyUrl: "https://example.org/vagas/vendas",
    status: "expirada",
  },
  {
    id: "vaga-5",
    title: "Supervisora de equipe de atendimento",
    company: "Lume Atendimento (fictícia)",
    role: "Supervisora de atendimento",
    area: "Atendimento",
    description:
      "Liderança de equipe remota de atendimento: distribuição de demandas, feedbacks e acompanhamento de qualidade.",
    requirements: [
      "Experiência em liderança",
      "Gestão de indicadores",
      "Comunicação assertiva",
    ],
    modality: "Remoto",
    location: "Brasil",
    publishedAt: "2026-12-08",
    deadline: "2027-01-05",
    applyUrl: "https://example.org/vagas/supervisao",
    status: "aberta",
  },
];

export function demoJobStatusLabel(status: DemoJobStatus): string {
  return status === "aberta"
    ? "Aberta"
    : status === "encerrada"
      ? "Encerrada"
      : "Expirada";
}

/* ------------------------------------------------------------------ */

function isoDaysFromNow(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export type DemoEventOccurrence = "futura" | "agora" | "encerrada";

export interface DemoEvent {
  id: string;
  title: string;
  topic: string;
  description: string;
  speaker: string;
  speakerRole: string;
  modality: "Online" | "Presencial";
  date: string; // ISO civil date (demo, gerada em relação a hoje)
  startTime: string;
  endTime: string;
  occurrence: DemoEventOccurrence;
  capacity: number;
}

/** Eventos fictícios da experiência demonstrativa de agenda (não usam o serviço real). */
export const demoEvents: DemoEvent[] = [
  {
    id: "evt-demo-1",
    title: "Currículo para vagas remotas: revisão ao vivo",
    topic: "Carreira",
    description:
      "Revisão coletiva de currículos de participantes (com autorização), mostrando o que ajustar para cada tipo de vaga remota.",
    speaker: "Thaíssa Ribeiro",
    speakerRole: "Criadora do Método Anywhere",
    modality: "Online",
    date: isoDaysFromNow(0),
    startTime: "19:00",
    endTime: "20:00",
    occurrence: "agora",
    capacity: 100,
  },
  {
    id: "evt-demo-2",
    title: "Onde procurar vagas remotas de atendimento e vendas",
    topic: "Mercado de trabalho",
    description:
      "Mapa de plataformas e páginas de carreiras com vagas frequentes nessas áreas, e como configurar alertas que funcionam.",
    speaker: "Convidado demonstrativo",
    speakerRole: "Recrutamento (fictício)",
    modality: "Online",
    date: isoDaysFromNow(2),
    startTime: "19:30",
    endTime: "20:30",
    occurrence: "futura",
    capacity: 80,
  },
  {
    id: "evt-demo-3",
    title: "Entrevista online sem travamentos",
    topic: "Desenvolvimento profissional",
    description:
      "Checklist técnico e comportamental para entrevistas por vídeo, com perguntas frequentes e como respondê-las com exemplos.",
    speaker: "Thaíssa Ribeiro",
    speakerRole: "Criadora do Método Anywhere",
    modality: "Online",
    date: isoDaysFromNow(5),
    startTime: "19:00",
    endTime: "20:00",
    occurrence: "futura",
    capacity: 100,
  },
  {
    id: "evt-demo-4",
    title: "Rotina de home office: o que funcionou (e o que não)",
    topic: "Produtividade",
    description:
      "Encontro de encerramento do ciclo anterior sobre organização da rotina em casa, com espaço para dúvidas dos participantes.",
    speaker: "Convidado demonstrativo",
    speakerRole: "Psicologia organizacional (fictício)",
    modality: "Online",
    date: isoDaysFromNow(-3),
    startTime: "19:00",
    endTime: "20:00",
    occurrence: "encerrada",
    capacity: 60,
  },
];

/* ------------------------------------------------------------------ */

export type DemoRegistrationStatus = "confirmada" | "pendente" | "presente";

export interface DemoRegistration {
  id: string;
  eventId: string;
  eventTitle: string;
  name: string;
  email: string;
  registeredAt: string; // ISO date-time (fictício)
  status: DemoRegistrationStatus;
}

export const demoRegistrations: DemoRegistration[] = [
  {
    id: "insc-1",
    eventId: "evt-demo-2",
    eventTitle: demoEvents[1].title,
    name: "Ana Paula Souza (fictícia)",
    email: "ana.exemplo@email.com",
    registeredAt: "2026-12-10T09:14",
    status: "confirmada",
  },
  {
    id: "insc-2",
    eventId: "evt-demo-2",
    eventTitle: demoEvents[1].title,
    name: "Carlos Eduardo Lima (fictício)",
    email: "carlos.exemplo@email.com",
    registeredAt: "2026-12-10T11:02",
    status: "confirmada",
  },
  {
    id: "insc-3",
    eventId: "evt-demo-2",
    eventTitle: demoEvents[1].title,
    name: "Juliana Mendes (fictícia)",
    email: "juliana.exemplo@email.com",
    registeredAt: "2026-12-11T08:40",
    status: "pendente",
  },
  {
    id: "insc-4",
    eventId: "evt-demo-3",
    eventTitle: demoEvents[2].title,
    name: "Roberto Almeida (fictício)",
    email: "roberto.exemplo@email.com",
    registeredAt: "2026-12-11T15:22",
    status: "confirmada",
  },
  {
    id: "insc-5",
    eventId: "evt-demo-3",
    eventTitle: demoEvents[2].title,
    name: "Fernanda Rocha (fictícia)",
    email: "fernanda.exemplo@email.com",
    registeredAt: "2026-12-12T10:05",
    status: "confirmada",
  },
  {
    id: "insc-6",
    eventId: "evt-demo-4",
    eventTitle: demoEvents[3].title,
    name: "Mariana Costa (fictícia)",
    email: "mariana.exemplo@email.com",
    registeredAt: "2026-12-05T19:31",
    status: "presente",
  },
];

/* ------------------------------------------------------------------ */

export type DemoPartnerStatus = "novo" | "em análise" | "aprovado" | "recusado";

export interface DemoPartner {
  id: string;
  name: string;
  profession: string;
  specialty: string;
  contact: string; // fictício, só para demonstração
  proposal: string;
  availability: string;
  registeredAt: string;
  interest: "Gratuita" | "Paga" | "Conversar antes";
  status: DemoPartnerStatus;
}

export const demoPartners: DemoPartner[] = [
  {
    id: "parc-1",
    name: "Patrícia Gomes (fictícia)",
    profession: "Analista de RH",
    specialty: "Recrutamento e seleção",
    contact: "patricia.exemplo@email.com",
    proposal:
      "Aula prática sobre triagem de currículos e primeiros contatos com recrutadores.",
    availability: "Terças à noite · online",
    registeredAt: "2026-12-08",
    interest: "Gratuita",
    status: "novo",
  },
  {
    id: "parc-2",
    name: "Diego Santos (fictício)",
    profession: "Professor de inglês",
    specialty: "Inglês para entrevistas",
    contact: "diego.exemplo@email.com",
    proposal:
      "Sessão de preparação para entrevistas em inglês, com simulação de perguntas comuns.",
    availability: "Quintas à noite · online",
    registeredAt: "2026-12-05",
    interest: "Conversar antes",
    status: "em análise",
  },
  {
    id: "parc-3",
    name: "Camila Duarte (fictícia)",
    profession: "Designer de currículos",
    specialty: "Currículo e LinkedIn",
    contact: "camila.exemplo@email.com",
    proposal:
      "Revisão ao vivo de currículos de participantes, com critérios objetivos.",
    availability: "Segundas à noite · online",
    registeredAt: "2026-11-28",
    interest: "Gratuita",
    status: "aprovado",
  },
];

/* ------------------------------------------------------------------ */

/** Números de analytics 100% fictícios, apenas para visualização na demo. */
export const demoAnalytics = {
  periodLabel: "Últimos 30 dias (dados fictícios de demonstração)",
  totalViews: 12840,
  viewsByDay: [
    210, 340, 290, 410, 380, 320, 460, 390, 350, 520, 610, 480, 430, 390, 570,
    640, 510, 470, 690, 580, 620, 540, 710, 660, 590, 630, 720, 680, 760, 810,
  ],
  topPages: [
    { path: "/", label: "Página inicial", views: 3420 },
    {
      path: "/blog/sinais-de-golpe-em-vagas",
      label: "Artigo: sinais de golpe",
      views: 2315,
    },
    {
      path: "/blog/primeiros-passos-home-office",
      label: "Artigo: primeiros passos",
      views: 1840,
    },
    { path: "/vagas", label: "Portal de vagas", views: 1675 },
    { path: "/seja-parceiro", label: "Seja parceiro (Wizard)", views: 640 },
  ],
  topArticles: [
    { title: "Golpe ou vaga de verdade?", views: 2315 },
    { title: "Primeiros passos para o home office", views: 1840 },
    { title: "O que ajustar no currículo", views: 1522 },
    { title: "Entrevista online: preparação", views: 1204 },
  ],
  jobsViews: 1675,
  jobsClicksApply: 312,
  calendarSelections: 905,
  eventRegistrations: 128,
} as const;

export function formatDemoDate(isoDate: string): string {
  const [year, month, day] = isoDate.slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return isoDate;
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
