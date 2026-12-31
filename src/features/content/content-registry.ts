import type { z } from "zod";

import {
  baseMetadataSchema,
  jobMetadataSchema,
  parseMetadataBlock,
  slugFromPath,
} from "./content-metadata";
import { sanitizeHtml } from "./sanitize-html";

/**
 * Registry de conteúdo estático (blog de dicas e portal de vagas).
 *
 * Estratégia (adaptada do portfólio de referência, que guarda os .html em
 * `public/posts/`, lista metadados num registry TS manual e busca o HTML
 * por `fetch`): aqui os arquivos ficam em `src/content/{blog,jobs}/` e são
 * descobertos por `import.meta.glob(..., { query: "?raw" })`. Arquivos em
 * `public/` NÃO são descobertos pelo glob, por isso a pasta `src/content/`
 * garante a listagem automática também no build de produção — basta
 * adicionar um novo `.html` versionado, sem editar nenhum registry.
 *
 * Metadados obrigatórios ficam num comentário no topo de cada arquivo:
 *
 *   <!--
 *   title: Título do conteúdo
 *   category: Categoria
 *   date: 2027-01-15
 *   description: Resumo de uma linha.
 *   -->
 *
 * Vagas aceitam ainda: company, role, area, modality, location, status
 * (aberta|encerrada|expirada), deadline e applyUrl (HTTPS, opcional).
 * O slug da URL amigável é o nome do arquivo sem `.html`.
 */

// Parser de metadados e schemas vivem em `content-metadata.ts`
// (compartilhados com o validador Node do build — correção B-1).

export interface StaticContentEntry {
  slug: string;
  title: string;
  category: string;
  date: string; // YYYY-MM-DD
  description: string;
  /** HTML sanitizado, pronto para renderizar (sem o bloco de metadados). */
  html: string;
}

export type JobStatus = "aberta" | "encerrada" | "expirada";

export interface JobEntry extends StaticContentEntry {
  company: string;
  role: string;
  area: string;
  modality: string;
  location: string;
  status: JobStatus;
  deadline: string;
  applyUrl: string | null;
}

export const jobStatusLabel: Record<JobStatus, string> = {
  aberta: "Aberta",
  encerrada: "Encerrada",
  expirada: "Expirada",
};

function stripMetadataBlock(html: string): string {
  return html.replace(/^\s*<!--[\s\S]*?-->/, "");
}

function loadEntries(
  modules: Record<string, string>,
  kind: "blog" | "jobs",
): StaticContentEntry[] {
  const entries: StaticContentEntry[] = [];
  for (const [path, rawHtml] of Object.entries(modules).sort(([a], [b]) =>
    a.localeCompare(b),
  )) {
    const slug = slugFromPath(path);
    const metadata = parseMetadataBlock(rawHtml);
    const parsed =
      kind === "jobs"
        ? jobMetadataSchema.safeParse(metadata)
        : baseMetadataSchema.safeParse(metadata);
    if (!parsed.success) {
      // Falha explícita (build/teste): um arquivo versionado inválido nunca
      // desaparece silenciosamente da listagem.
      const fields = parsed.error.issues
        .map((issue) => issue.path.join(".") || "(raiz)")
        .join(", ");
      throw new Error(
        `[conteúdo] Metadados inválidos em ${path} (${kind}/${slug}.html): campos ${fields}`,
      );
    }
    const extra: Partial<JobEntry> =
      kind === "jobs"
        ? {
            company: (parsed.data as z.infer<typeof jobMetadataSchema>).company,
            role: (parsed.data as z.infer<typeof jobMetadataSchema>).role,
            area: (parsed.data as z.infer<typeof jobMetadataSchema>).area,
            modality: (parsed.data as z.infer<typeof jobMetadataSchema>)
              .modality,
            location: (parsed.data as z.infer<typeof jobMetadataSchema>)
              .location,
            status: (parsed.data as z.infer<typeof jobMetadataSchema>).status,
            deadline: (parsed.data as z.infer<typeof jobMetadataSchema>)
              .deadline,
            applyUrl:
              (parsed.data as z.infer<typeof jobMetadataSchema>).applyUrl ??
              null,
          }
        : {};
    entries.push({
      slug,
      title: parsed.data.title,
      category: parsed.data.category,
      date: parsed.data.date,
      description: parsed.data.description,
      html: sanitizeHtml(stripMetadataBlock(rawHtml)),
      ...extra,
    } as StaticContentEntry);
  }
  return entries;
}

const blogModules = import.meta.glob<string>("/src/content/blog/*.html", {
  query: "?raw",
  import: "default",
  eager: true,
});

const jobModules = import.meta.glob<string>("/src/content/jobs/*.html", {
  query: "?raw",
  import: "default",
  eager: true,
});

/** Artigos do blog, mais recentes primeiro. */
export const blogArticles: StaticContentEntry[] = loadEntries(
  blogModules,
  "blog",
).sort((a, b) => b.date.localeCompare(a.date));

/** Oportunidades do portal, mais recentes primeiro. */
export const jobEntries: JobEntry[] = loadEntries(
  jobModules,
  "jobs",
) as JobEntry[];
jobEntries.sort((a, b) => b.date.localeCompare(a.date));

export const blogCategories: string[] = [
  ...new Set(blogArticles.map((article) => article.category)),
].sort((a, b) => a.localeCompare(b, "pt-BR"));

export function formatContentDate(isoDate: string): string {
  const [year, month, day] = isoDate.slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return isoDate;
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function findArticle(
  slug: string | undefined,
): StaticContentEntry | undefined {
  return blogArticles.find((article) => article.slug === slug);
}

export function findJob(slug: string | undefined): JobEntry | undefined {
  return jobEntries.find((job) => job.slug === slug);
}

/** Exportado para testes da análise de metadados/sanitização. */
export const __loadEntriesForTests = loadEntries;
export const __parseMetadataForTests = parseMetadataBlock;
