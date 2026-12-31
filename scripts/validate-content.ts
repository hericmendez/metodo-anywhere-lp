import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  baseMetadataSchema,
  jobMetadataSchema,
  parseMetadataBlock,
} from "../src/features/content/content-metadata.ts";

/**
 * Validação obrigatória de conteúdo no build (correção B-1 da
 * reaudição): descoberta via filesystem (sem `import.meta.glob`),
 * mesmas regras Zod do registry (`content-metadata.ts`). Executado por
 * `pnpm build` antes do Vite; qualquer arquivo inválido interrompe o
 * build com caminho e campos indicados e exit code ≠ 0.
 */

const rootDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);

const TARGETS = [
  { kind: "blog", dir: "src/content/blog", schema: baseMetadataSchema },
  { kind: "jobs", dir: "src/content/jobs", schema: jobMetadataSchema },
] as const;

const errors: string[] = [];
const counts: Record<string, number> = {};

for (const target of TARGETS) {
  const absoluteDir = path.join(rootDir, ...target.dir.split("/"));
  let files: string[];
  try {
    files = readdirSync(absoluteDir)
      .filter((file) => file.endsWith(".html"))
      .sort();
  } catch {
    errors.push(`[conteúdo] Diretório não encontrado: ${target.dir}/`);
    continue;
  }
  counts[target.kind] = files.length;
  for (const file of files) {
    const relativePath = `${target.dir}/${file}`;
    const html = readFileSync(path.join(absoluteDir, file), "utf8");
    const parsed = target.schema.safeParse(parseMetadataBlock(html));
    if (!parsed.success) {
      const fields = parsed.error.issues
        .map((issue) => issue.path.join(".") || "(raiz)")
        .join(", ");
      errors.push(
        `[conteúdo] Metadados inválidos em ${relativePath} (${target.kind}/${file}): campos ${fields}`,
      );
    }
  }
}

if (errors.length > 0) {
  console.error("[conteúdo] Validação falhou — build interrompido:");
  for (const error of errors) console.error(`  ${error}`);
  process.exit(1);
}

console.log(
  `[conteúdo] OK — ${counts.blog ?? 0} artigo(s) de blog e ${counts.jobs ?? 0} vaga(s) validados.`,
);
