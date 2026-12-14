import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { inputClassName } from "@/features/blog/BlogPages";
import {
  demoJobStatusLabel,
  demoJobs,
  formatDemoDate,
  type DemoJobStatus,
} from "@/mocks/demo-data";

const statusClasses: Record<DemoJobStatus, string> = {
  aberta: "bg-girassol/25 text-espresso",
  encerrada: "bg-areia text-cafe",
  expirada: "bg-cereja/15 text-cereja",
};

export function JobStatusBadge({ status }: { status: DemoJobStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 font-text text-sm font-medium ${statusClasses[status]}`}
    >
      {demoJobStatusLabel(status)}
    </span>
  );
}

function unique(values: string[]): string[] {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b, "pt-BR"));
}

export function JobsListPage() {
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("todas");
  const [company, setCompany] = useState("todas");
  const [role, setRole] = useState("todas");
  const [modality, setModality] = useState("todas");
  const [fromDate, setFromDate] = useState("");

  const areas = useMemo(() => unique(demoJobs.map((job) => job.area)), []);
  const companies = useMemo(
    () => unique(demoJobs.map((job) => job.company)),
    [],
  );
  const roles = useMemo(() => unique(demoJobs.map((job) => job.role)), []);

  const jobs = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return demoJobs.filter((job) => {
      if (area !== "todas" && job.area !== area) return false;
      if (company !== "todas" && job.company !== company) return false;
      if (role !== "todas" && job.role !== role) return false;
      if (modality !== "todas" && job.modality !== modality) return false;
      if (fromDate !== "" && job.publishedAt < fromDate) return false;
      if (normalized === "") return true;
      return [job.title, job.company, job.role, job.area, job.description]
        .join(" ")
        .toLowerCase()
        .includes(normalized);
    });
  }, [query, area, company, role, modality, fromDate]);

  return (
    <Container>
      <div className="flex flex-col gap-10 py-12 sm:py-16">
        <SectionHeading
          eyebrow="Portal de vagas"
          title={<span id="vagas-title">Oportunidades remotas</span>}
          description="Uma vitrine organizada das oportunidades compartilhadas com a comunidade — com busca e filtros combináveis."
        />
        <p
          role="note"
          className="rounded-lg border border-girassol/60 bg-girassol/10 px-4 py-3 text-sm text-cafe"
        >
          Demonstração: empresas e vagas abaixo são <strong>fictícias</strong>,
          criadas só para visualização — não são oportunidades abertas de
          verdade.
        </p>

        <form
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          onSubmit={(event) => event.preventDefault()}
          role="search"
        >
          <div className="sm:col-span-2 lg:col-span-1">
            <label
              htmlFor="vaga-busca"
              className="mb-1 block font-text text-sm font-medium text-cafe"
            >
              Buscar por nome da vaga
            </label>
            <input
              id="vaga-busca"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Ex.: atendente, RH, vendas…"
              className={inputClassName}
            />
          </div>
          <FilterSelect
            id="vaga-area"
            label="Área de atuação"
            value={area}
            onChange={setArea}
            options={areas}
          />
          <FilterSelect
            id="vaga-empresa"
            label="Empresa"
            value={company}
            onChange={setCompany}
            options={companies}
          />
          <FilterSelect
            id="vaga-cargo"
            label="Cargo"
            value={role}
            onChange={setRole}
            options={roles}
          />
          <FilterSelect
            id="vaga-modalidade"
            label="Modalidade"
            value={modality}
            onChange={setModality}
            options={["Remoto", "Híbrido", "Presencial"]}
          />
          <div>
            <label
              htmlFor="vaga-data"
              className="mb-1 block font-text text-sm font-medium text-cafe"
            >
              Publicadas a partir de
            </label>
            <input
              id="vaga-data"
              type="date"
              value={fromDate}
              onChange={(event) => setFromDate(event.target.value)}
              className={inputClassName}
            />
          </div>
        </form>

        <p role="status" className="font-text text-cafe">
          {jobs.length}{" "}
          {jobs.length === 1
            ? "oportunidade encontrada"
            : "oportunidades encontradas"}{" "}
          (demonstração)
        </p>

        {jobs.length === 0 ? (
          <p className="text-lg text-cafe">
            Nenhuma vaga corresponde a essa combinação de filtros. Tente limpar
            algum critério.
          </p>
        ) : (
          <ul
            className="grid gap-6 md:grid-cols-2"
            aria-label="Vagas de demonstração"
          >
            {jobs.map((job) => (
              <li
                key={job.id}
                className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-latte/60 bg-areia/40 p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-title text-2xl leading-snug font-medium text-espresso">
                    <Link
                      to={`/vagas/${job.id}`}
                      className="underline-offset-4 hover:underline"
                    >
                      {job.title}
                    </Link>
                  </h2>
                  <JobStatusBadge status={job.status} />
                </div>
                <p className="font-text text-cafe">
                  {job.company} · {job.role} · {job.modality} · {job.location}
                </p>
                <p className="text-sm text-cafe">
                  Publicada em {formatDemoDate(job.publishedAt)} · candidaturas
                  até {formatDemoDate(job.deadline)}
                </p>
                <p className="text-cafe">{job.description}</p>
                <p className="mt-auto">
                  <Button to={`/vagas/${job.id}`} variant="secondary">
                    Ver detalhes
                  </Button>
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Container>
  );
}

function FilterSelect(props: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <div>
      <label
        htmlFor={props.id}
        className="mb-1 block font-text text-sm font-medium text-cafe"
      >
        {props.label}
      </label>
      <select
        id={props.id}
        value={props.value}
        onChange={(event) => props.onChange(event.target.value)}
        className={inputClassName}
      >
        <option value="todas">Todas</option>
        {props.options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

export function JobDetailPage() {
  const { id } = useParams();
  const job = demoJobs.find((item) => item.id === id);

  return (
    <Container>
      <div className="flex max-w-3xl flex-col gap-8 py-12 sm:py-16">
        <p>
          <Link
            to="/vagas"
            className="font-text font-medium text-cafe underline-offset-4 hover:underline"
          >
            ← Voltar ao portal de vagas
          </Link>
        </p>
        {job === undefined ? (
          <div role="status" className="flex flex-col gap-4">
            <h1 className="font-title text-4xl font-medium text-espresso">
              Vaga não encontrada
            </h1>
            <p className="text-lg text-cafe">
              Esta oportunidade não existe na demonstração.
            </p>
          </div>
        ) : (
          <article
            aria-labelledby="vaga-titulo"
            className="flex flex-col gap-6"
          >
            <div className="flex flex-wrap items-center gap-3">
              <h1
                id="vaga-titulo"
                className="font-title text-4xl leading-tight font-medium text-espresso sm:text-5xl"
              >
                {job.title}
              </h1>
              <JobStatusBadge status={job.status} />
            </div>
            <p className="font-text text-lg text-cafe">
              {job.company} (empresa fictícia de demonstração) · {job.role} ·
              Área: {job.area} · {job.modality} · {job.location}
            </p>
            <p className="text-sm text-cafe">
              Publicada em {formatDemoDate(job.publishedAt)} · candidaturas até{" "}
              {formatDemoDate(job.deadline)}
            </p>
            <h2 className="font-title text-2xl font-medium text-espresso">
              Sobre a vaga
            </h2>
            <p className="text-lg leading-relaxed text-espresso/90">
              {job.description}
            </p>
            <h2 className="font-title text-2xl font-medium text-espresso">
              Requisitos
            </h2>
            <ul className="flex list-disc flex-col gap-2 pl-6 text-lg text-espresso/90">
              {job.requirements.map((requirement) => (
                <li key={requirement}>{requirement}</li>
              ))}
            </ul>
            {job.status === "aberta" ? (
              <p className="flex flex-col gap-2">
                <Button href={job.applyUrl} size="lg">
                  Candidatar-se (demonstração — link fictício)
                </Button>
                <span className="text-sm text-cafe">
                  Este botão aponta para example.org e não representa uma
                  candidatura real.
                </span>
              </p>
            ) : (
              <p role="status" className="text-lg text-cafe">
                Esta vaga está {demoJobStatusLabel(job.status).toLowerCase()} na
                demonstração e não aceita candidaturas.
              </p>
            )}
          </article>
        )}
      </div>
    </Container>
  );
}
