import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { inputClassName } from "@/features/blog/BlogPages";
import {
  demoAnalytics,
  demoArticles,
  demoEvents,
  demoJobs,
  demoPartners,
  demoRegistrations,
  formatDemoDate,
  type DemoArticle,
  type DemoJob,
  type DemoPartner,
  type DemoPartnerStatus,
  type DemoRegistration,
} from "@/mocks/demo-data";

/**
 * Dashboard administrativo da DEMO.
 * Rota própria, sem autenticação real: é uma ilustração navegável com dados
 * fictícios. Ações (editar, excluir, presença, exportar) mexem apenas no
 * estado local da sessão — nada é gravado em servidor, Drive ou banco.
 */

type TabId =
  "visao-geral" | "conteudo" | "vagas" | "eventos" | "parceiros" | "analytics";

const tabs: Array<{ id: TabId; label: string }> = [
  { id: "visao-geral", label: "Visão geral" },
  { id: "conteudo", label: "Conteúdos" },
  { id: "vagas", label: "Vagas" },
  { id: "eventos", label: "Eventos e inscrições" },
  { id: "parceiros", label: "Parceiros" },
  { id: "analytics", label: "Analytics" },
];

export function DemoAdminPage() {
  const [tab, setTab] = useState<TabId>("visao-geral");
  const [articles, setArticles] = useState<DemoArticle[]>(demoArticles);
  const [jobs, setJobs] = useState<DemoJob[]>(demoJobs);
  const [registrations, setRegistrations] =
    useState<DemoRegistration[]>(demoRegistrations);
  const [partners, setPartners] = useState<DemoPartner[]>(demoPartners);
  const [notice, setNotice] = useState<string | null>(null);

  const say = (message: string) => setNotice(message);

  return (
    <Container>
      <div className="flex flex-col gap-8 py-10 sm:py-14">
        <header className="flex flex-col gap-3">
          <p className="font-text text-sm font-medium tracking-[0.3em] text-cafe uppercase">
            Área administrativa · demonstração
          </p>
          <h1 className="font-title text-4xl leading-tight font-medium text-espresso sm:text-5xl">
            Painel Método Anywhere
          </h1>
          <p className="max-w-3xl text-lg text-cafe">
            Prévia navegável do futuro painel de gestão. Todos os dados são
            fictícios; nenhuma ação aqui publica, salva ou envia qualquer coisa
            de verdade.{" "}
            <Link
              to="/"
              className="font-medium text-espresso underline-offset-4 hover:underline"
            >
              Voltar ao site
            </Link>
          </p>
        </header>

        {notice !== null && (
          <p
            role="status"
            className="rounded-lg border border-girassol/60 bg-girassol/10 px-4 py-3 text-cafe"
          >
            {notice}
          </p>
        )}

        <nav aria-label="Seções do painel demonstrativo">
          <ul className="flex flex-wrap gap-2">
            {tabs.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  aria-current={tab === item.id ? "page" : undefined}
                  onClick={() => setTab(item.id)}
                  className={
                    tab === item.id
                      ? "min-h-11 rounded-full bg-espresso px-5 font-text font-medium text-linho"
                      : "min-h-11 rounded-full border border-latte bg-transparent px-5 font-text font-medium text-espresso transition-colors hover:bg-areia"
                  }
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {tab === "visao-geral" && (
          <Overview
            articles={articles}
            jobs={jobs}
            registrations={registrations}
            partners={partners}
          />
        )}
        {tab === "conteudo" && (
          <ArticlesAdmin
            articles={articles}
            setArticles={setArticles}
            say={say}
          />
        )}
        {tab === "vagas" && (
          <JobsAdmin jobs={jobs} setJobs={setJobs} say={say} />
        )}
        {tab === "eventos" && (
          <EventsAdmin
            registrations={registrations}
            setRegistrations={setRegistrations}
            say={say}
          />
        )}
        {tab === "parceiros" && (
          <PartnersAdmin
            partners={partners}
            setPartners={setPartners}
            say={say}
          />
        )}
        {tab === "analytics" && <AnalyticsAdmin />}
      </div>
    </Container>
  );
}

/* ---------------------------------------------------------------- */

function StatCard(props: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-latte/60 bg-areia/40 p-5">
      <p className="font-text text-sm font-medium tracking-wide text-cafe uppercase">
        {props.label}
      </p>
      <p className="mt-2 font-title text-4xl font-medium text-espresso">
        {props.value}
      </p>
      <p className="mt-1 text-sm text-cafe">{props.hint}</p>
    </div>
  );
}

function Overview(props: {
  articles: DemoArticle[];
  jobs: DemoJob[];
  registrations: DemoRegistration[];
  partners: DemoPartner[];
}) {
  const upcomingEvents = demoEvents.filter(
    (event) => event.occurrence !== "encerrada",
  ).length;
  const openJobs = props.jobs.filter((job) => job.status === "aberta").length;

  return (
    <section aria-labelledby="demo-visao-title" className="flex flex-col gap-6">
      <h2
        id="demo-visao-title"
        className="font-title text-3xl font-medium text-espresso"
      >
        Visão geral
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Visualizações (30 dias)"
          value={demoAnalytics.totalViews.toLocaleString("pt-BR")}
          hint="Número fictício de demonstração"
        />
        <StatCard
          label="Artigos publicados"
          value={String(
            props.articles.filter((a) => a.status === "publicado").length,
          )}
          hint={`${props.articles.length} no total, incl. rascunhos (demo)`}
        />
        <StatCard
          label="Vagas abertas"
          value={String(openJobs)}
          hint={`${props.jobs.length} no total, incl. encerradas/expiradas (demo)`}
        />
        <StatCard
          label="Eventos futuros"
          value={String(upcomingEvents)}
          hint="Eventos fictícios da demonstração"
        />
        <StatCard
          label="Inscrições em eventos"
          value={String(props.registrations.length)}
          hint="Pessoas fictícias cadastradas na demo"
        />
        <StatCard
          label="Parceiros cadastrados"
          value={String(props.partners.length)}
          hint={`${props.partners.filter((p) => p.status === "novo").length} aguardando avaliação (demo)`}
        />
      </div>
      <div className="rounded-[var(--radius-card)] border border-latte/60 bg-areia/40 p-6">
        <h3 className="font-title text-2xl font-medium text-espresso">
          Atividades recentes (demonstração)
        </h3>
        <ul className="mt-3 flex list-disc flex-col gap-2 pl-6 text-cafe">
          <li>
            Novo parceiro demonstrativo cadastrado pelo Wizard (fictício).
          </li>
          <li>
            Inscrição demonstrativa recebida para “Onde procurar vagas remotas”.
          </li>
          <li>
            Vaga fictícia “Supervisora de equipe de atendimento” publicada.
          </li>
        </ul>
      </div>
      <p className="text-sm text-cafe">
        Na plataforma real, estes indicadores viriam das inscrições/parceiros
        persistidos e do Google Analytics — aqui são apenas ilustrações.
      </p>
    </section>
  );
}

/* ---------------------------------------------------------------- */

function ArticlesAdmin(props: {
  articles: DemoArticle[];
  setArticles: React.Dispatch<React.SetStateAction<DemoArticle[]>>;
  say: (message: string) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftCategory, setDraftCategory] = useState("");
  const [draftStatus, setDraftStatus] = useState<"publicado" | "rascunho">(
    "publicado",
  );

  const startEdit = (article: DemoArticle) => {
    setEditingId(article.id);
    setDraftTitle(article.title);
    setDraftCategory(article.category);
    setDraftStatus(article.status);
  };

  return (
    <section
      aria-labelledby="demo-conteudo-title"
      className="flex flex-col gap-6"
    >
      <h2
        id="demo-conteudo-title"
        className="font-title text-3xl font-medium text-espresso"
      >
        Conteúdos / Blog
      </h2>
      <p className="text-cafe">
        Na versão real, os arquivos ficariam na pasta do Google Drive; aqui,
        editar/excluir muda só a memória desta página.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left">
          <thead>
            <tr className="border-b border-latte font-text text-sm tracking-wide text-cafe uppercase">
              <th scope="col" className="py-3 pr-4">
                Título
              </th>
              <th scope="col" className="py-3 pr-4">
                Categoria
              </th>
              <th scope="col" className="py-3 pr-4">
                Publicação
              </th>
              <th scope="col" className="py-3 pr-4">
                Status
              </th>
              <th scope="col" className="py-3">
                Ações (demo)
              </th>
            </tr>
          </thead>
          <tbody>
            {props.articles.map((article) => (
              <tr
                key={article.id}
                className="border-b border-latte/50 align-top"
              >
                <td className="py-3 pr-4 font-medium text-espresso">
                  {article.title}
                </td>
                <td className="py-3 pr-4 text-cafe">{article.category}</td>
                <td className="py-3 pr-4 text-cafe">
                  {formatDemoDate(article.publishedAt)}
                </td>
                <td className="py-3 pr-4 text-cafe">{article.status}</td>
                <td className="py-3">
                  <span className="flex flex-wrap gap-2">
                    {article.status === "publicado" && (
                      <Link
                        to={`/blog/${article.slug}`}
                        className="font-medium text-espresso underline-offset-4 hover:underline"
                      >
                        Visualizar
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => startEdit(article)}
                      className="font-medium text-espresso underline-offset-4 hover:underline"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        props.setArticles((current) =>
                          current.filter((item) => item.id !== article.id),
                        );
                        props.say(
                          `Artigo “${article.title}” removido apenas da demonstração — nenhum arquivo real foi apagado.`,
                        );
                      }}
                      className="font-medium text-cereja underline-offset-4 hover:underline"
                    >
                      Excluir
                    </button>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editingId !== null && (
        <form
          className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-latte/60 bg-areia/40 p-6"
          onSubmit={(event) => {
            event.preventDefault();
            props.setArticles((current) =>
              current.map((item) =>
                item.id === editingId
                  ? {
                      ...item,
                      title: draftTitle,
                      category: draftCategory,
                      status: draftStatus,
                    }
                  : item,
              ),
            );
            setEditingId(null);
            props.say("Edição demonstrativa aplicada apenas nesta sessão.");
          }}
        >
          <h3 className="font-title text-2xl font-medium text-espresso">
            Editar artigo (demonstração)
          </h3>
          <div>
            <label
              htmlFor="demo-art-titulo"
              className="mb-1 block font-text text-sm font-medium text-cafe"
            >
              Título
            </label>
            <input
              id="demo-art-titulo"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              className={inputClassName}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="demo-art-cat"
                className="mb-1 block font-text text-sm font-medium text-cafe"
              >
                Categoria
              </label>
              <input
                id="demo-art-cat"
                value={draftCategory}
                onChange={(e) => setDraftCategory(e.target.value)}
                className={inputClassName}
              />
            </div>
            <div>
              <label
                htmlFor="demo-art-status"
                className="mb-1 block font-text text-sm font-medium text-cafe"
              >
                Status
              </label>
              <select
                id="demo-art-status"
                value={draftStatus}
                onChange={(e) =>
                  setDraftStatus(e.target.value as "publicado" | "rascunho")
                }
                className={inputClassName}
              >
                <option value="publicado">Publicado</option>
                <option value="rascunho">Rascunho</option>
              </select>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button type="submit">Salvar (demonstração)</Button>
            <Button variant="secondary" onClick={() => setEditingId(null)}>
              Cancelar
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}

/* ---------------------------------------------------------------- */

function JobsAdmin(props: {
  jobs: DemoJob[];
  setJobs: React.Dispatch<React.SetStateAction<DemoJob[]>>;
  say: (message: string) => void;
}) {
  const [areaFilter, setAreaFilter] = useState("todas");
  const areas = useMemo(
    () => [...new Set(props.jobs.map((j) => j.area))],
    [props.jobs],
  );
  const visible = props.jobs.filter(
    (job) => areaFilter === "todas" || job.area === areaFilter,
  );

  return (
    <section aria-labelledby="demo-vagas-title" className="flex flex-col gap-6">
      <h2
        id="demo-vagas-title"
        className="font-title text-3xl font-medium text-espresso"
      >
        Vagas
      </h2>
      <div className="max-w-xs">
        <label
          htmlFor="demo-vagas-filtro"
          className="mb-1 block font-text text-sm font-medium text-cafe"
        >
          Filtrar por área
        </label>
        <select
          id="demo-vagas-filtro"
          value={areaFilter}
          onChange={(e) => setAreaFilter(e.target.value)}
          className={inputClassName}
        >
          <option value="todas">Todas</option>
          {areas.map((area) => (
            <option key={area} value={area}>
              {area}
            </option>
          ))}
        </select>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead>
            <tr className="border-b border-latte font-text text-sm tracking-wide text-cafe uppercase">
              <th scope="col" className="py-3 pr-4">
                Vaga
              </th>
              <th scope="col" className="py-3 pr-4">
                Empresa (fictícia)
              </th>
              <th scope="col" className="py-3 pr-4">
                Publicação
              </th>
              <th scope="col" className="py-3 pr-4">
                Prazo
              </th>
              <th scope="col" className="py-3 pr-4">
                Status
              </th>
              <th scope="col" className="py-3">
                Ação (demo)
              </th>
            </tr>
          </thead>
          <tbody>
            {visible.map((job) => (
              <tr key={job.id} className="border-b border-latte/50 align-top">
                <td className="py-3 pr-4 font-medium text-espresso">
                  {job.title}
                </td>
                <td className="py-3 pr-4 text-cafe">{job.company}</td>
                <td className="py-3 pr-4 text-cafe">
                  {formatDemoDate(job.publishedAt)}
                </td>
                <td className="py-3 pr-4 text-cafe">
                  {formatDemoDate(job.deadline)}
                </td>
                <td className="py-3 pr-4 text-cafe">{job.status}</td>
                <td className="py-3">
                  {job.status === "aberta" ? (
                    <button
                      type="button"
                      className="font-medium text-espresso underline-offset-4 hover:underline"
                      onClick={() => {
                        props.setJobs((current) =>
                          current.map((item) =>
                            item.id === job.id
                              ? { ...item, status: "encerrada" }
                              : item,
                          ),
                        );
                        props.say(
                          `Vaga “${job.title}” encerrada apenas na demonstração.`,
                        );
                      }}
                    >
                      Encerrar vaga
                    </button>
                  ) : (
                    <span className="text-cafe">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- */

function EventsAdmin(props: {
  registrations: DemoRegistration[];
  setRegistrations: React.Dispatch<React.SetStateAction<DemoRegistration[]>>;
  say: (message: string) => void;
}) {
  const [eventId, setEventId] = useState(demoEvents[1].id);
  const visible = props.registrations.filter(
    (item) => item.eventId === eventId,
  );
  const selectedEvent = demoEvents.find((event) => event.id === eventId);

  const exportCsv = () => {
    const header = "evento;nome;e-mail;inscrito em;status\n";
    const rows = visible
      .map((item) =>
        [item.eventTitle, item.name, item.email, item.registeredAt, item.status]
          .map((cell) => `"${cell.replaceAll('"', '""')}"`)
          .join(";"),
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "inscritos-demonstracao.csv";
    link.click();
    URL.revokeObjectURL(url);
    props.say(
      "CSV de demonstração gerado localmente com dados fictícios (nada saiu do navegador além do download).",
    );
  };

  return (
    <section
      aria-labelledby="demo-eventos-title"
      className="flex flex-col gap-6"
    >
      <h2
        id="demo-eventos-title"
        className="font-title text-3xl font-medium text-espresso"
      >
        Eventos e inscrições
      </h2>
      <div className="flex flex-wrap items-end gap-4">
        <div className="min-w-64 flex-1">
          <label
            htmlFor="demo-evento-select"
            className="mb-1 block font-text text-sm font-medium text-cafe"
          >
            Evento (demonstração)
          </label>
          <select
            id="demo-evento-select"
            value={eventId}
            onChange={(e) => setEventId(e.target.value)}
            className={inputClassName}
          >
            {demoEvents.map((event) => (
              <option key={event.id} value={event.id}>
                {event.title}
              </option>
            ))}
          </select>
        </div>
        <Button variant="secondary" onClick={exportCsv}>
          Exportar lista (CSV demo)
        </Button>
      </div>
      <p className="text-cafe">
        {selectedEvent?.title} · {visible.length} inscrições na demonstração ·
        capacidade fictícia: {selectedEvent?.capacity}
      </p>
      {visible.length === 0 ? (
        <p role="status" className="text-cafe">
          Nenhuma inscrição fictícia para este evento.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-b border-latte font-text text-sm tracking-wide text-cafe uppercase">
                <th scope="col" className="py-3 pr-4">
                  Participante (fictício)
                </th>
                <th scope="col" className="py-3 pr-4">
                  E-mail (fictício)
                </th>
                <th scope="col" className="py-3 pr-4">
                  Inscrição
                </th>
                <th scope="col" className="py-3 pr-4">
                  Status
                </th>
                <th scope="col" className="py-3">
                  Presença (demo)
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-latte/50 align-top"
                >
                  <td className="py-3 pr-4 font-medium text-espresso">
                    {item.name}
                  </td>
                  <td className="py-3 pr-4 text-cafe">{item.email}</td>
                  <td className="py-3 pr-4 text-cafe">
                    {item.registeredAt.replace("T", " às ")}
                  </td>
                  <td className="py-3 pr-4 text-cafe">{item.status}</td>
                  <td className="py-3">
                    <label className="inline-flex min-h-11 items-center gap-2 font-text text-espresso">
                      <input
                        type="checkbox"
                        checked={item.status === "presente"}
                        onChange={(e) => {
                          props.setRegistrations((current) =>
                            current.map((reg) =>
                              reg.id === item.id
                                ? {
                                    ...reg,
                                    status: e.target.checked
                                      ? "presente"
                                      : "confirmada",
                                  }
                                : reg,
                            ),
                          );
                          props.say(
                            "Presença demonstrativa atualizada apenas nesta sessão.",
                          );
                        }}
                        className="size-5"
                      />
                      Presente
                    </label>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

/* ---------------------------------------------------------------- */

function PartnersAdmin(props: {
  partners: DemoPartner[];
  setPartners: React.Dispatch<React.SetStateAction<DemoPartner[]>>;
  say: (message: string) => void;
}) {
  const statuses: DemoPartnerStatus[] = [
    "novo",
    "em análise",
    "aprovado",
    "recusado",
  ];

  return (
    <section
      aria-labelledby="demo-parceiros-title"
      className="flex flex-col gap-6"
    >
      <h2
        id="demo-parceiros-title"
        className="font-title text-3xl font-medium text-espresso"
      >
        Parceiros interessados
      </h2>
      <p className="text-cafe">
        Status abaixo são uma proposta visual para validação com a Thaíssa — não
        uma regra operacional definida. Contatos são fictícios.
      </p>
      <ul className="flex flex-col gap-4">
        {props.partners.map((partner) => (
          <li
            key={partner.id}
            className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-latte/60 bg-areia/40 p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-title text-2xl font-medium text-espresso">
                {partner.name}
              </h3>
              <span className="rounded-full bg-latte/50 px-3 py-1 font-text text-sm font-medium text-espresso">
                {partner.status}
              </span>
            </div>
            <p className="text-cafe">
              {partner.profession} · {partner.specialty} · {partner.contact}
            </p>
            <p className="text-cafe">{partner.proposal}</p>
            <p className="text-sm text-cafe">
              Disponibilidade: {partner.availability} · Interesse:{" "}
              {partner.interest} · Cadastro demo:{" "}
              {formatDemoDate(partner.registeredAt)}
            </p>
            <div className="max-w-xs">
              <label
                htmlFor={`status-${partner.id}`}
                className="mb-1 block font-text text-sm font-medium text-cafe"
              >
                Situação da avaliação (demo)
              </label>
              <select
                id={`status-${partner.id}`}
                value={partner.status}
                onChange={(e) => {
                  const next = e.target.value as DemoPartnerStatus;
                  props.setPartners((current) =>
                    current.map((item) =>
                      item.id === partner.id ? { ...item, status: next } : item,
                    ),
                  );
                  props.say(
                    `Status de ${partner.name} alterado para “${next}” apenas na demonstração.`,
                  );
                }}
                className={inputClassName}
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------------------------------------------------------------- */

function AnalyticsAdmin() {
  const max = Math.max(...demoAnalytics.viewsByDay);
  return (
    <section
      aria-labelledby="demo-analytics-title"
      className="flex flex-col gap-6"
    >
      <h2
        id="demo-analytics-title"
        className="font-title text-3xl font-medium text-espresso"
      >
        Analytics
      </h2>
      <p
        role="note"
        className="rounded-lg border border-girassol/60 bg-girassol/10 px-4 py-3 text-sm text-cafe"
      >
        {demoAnalytics.periodLabel}. Nenhuma integração com Google Analytics foi
        feita nesta etapa.
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Visualizações"
          value={demoAnalytics.totalViews.toLocaleString("pt-BR")}
          hint="Total fictício do período"
        />
        <StatCard
          label="Portal de vagas"
          value={demoAnalytics.jobsViews.toLocaleString("pt-BR")}
          hint={`${demoAnalytics.jobsClicksApply} cliques em candidatar-se (demo)`}
        />
        <StatCard
          label="Seleções na agenda"
          value={String(demoAnalytics.calendarSelections)}
          hint="Dias/eventos consultados (demo)"
        />
        <StatCard
          label="Inscrições em eventos"
          value={String(demoAnalytics.eventRegistrations)}
          hint="Conversão demonstrativa"
        />
      </div>

      <div className="rounded-[var(--radius-card)] border border-latte/60 bg-areia/40 p-6">
        <h3 className="font-title text-2xl font-medium text-espresso">
          Visualizações por dia
        </h3>
        <div
          className="mt-4 flex h-40 items-end gap-1"
          role="img"
          aria-label={`Gráfico de barras fictício: pico de ${max} visualizações em um dia do período`}
        >
          {demoAnalytics.viewsByDay.map((value, index) => (
            <div
              key={`${index}-${value}`}
              className="flex-1 rounded-t bg-girassol"
              style={{
                height: `${Math.max(4, Math.round((value / max) * 100))}%`,
              }}
              title={`Dia ${index + 1}: ${value}`}
            />
          ))}
        </div>
        <p className="mt-2 text-sm text-cafe">
          Barras à esquerda = início do período; à direita = dias recentes
          (fictício).
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[var(--radius-card)] border border-latte/60 bg-areia/40 p-6">
          <h3 className="font-title text-2xl font-medium text-espresso">
            Páginas mais acessadas
          </h3>
          <ol className="mt-3 flex list-decimal flex-col gap-2 pl-6 text-cafe">
            {demoAnalytics.topPages.map((page) => (
              <li key={page.path}>
                {page.label}{" "}
                <span className="text-sm">
                  ({page.views.toLocaleString("pt-BR")} — {page.path})
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-[var(--radius-card)] border border-latte/60 bg-areia/40 p-6">
          <h3 className="font-title text-2xl font-medium text-espresso">
            Artigos mais lidos
          </h3>
          <ol className="mt-3 flex list-decimal flex-col gap-2 pl-6 text-cafe">
            {demoAnalytics.topArticles.map((article) => (
              <li key={article.title}>
                {article.title}{" "}
                <span className="text-sm">
                  ({article.views.toLocaleString("pt-BR")})
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
