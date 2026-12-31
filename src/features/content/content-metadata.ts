import { z } from "zod";

/**
 * Metadados do conteúdo estático — fonte única das regras, compartilhada
 * entre o registry do frontend (`content-registry.ts`, via
 * `import.meta.glob`) e o validador Node do build
 * (`scripts/validate-content.ts`, via filesystem). Nenhuma regra é
 * duplicada: alterar um schema aqui afeta os dois caminhos.
 *
 * Módulo puro (somente Zod): sem DOM, sem `import.meta.glob` e sem
 * importações de frontend, para poder rodar em Node 24+.
 */

export const slugFromPath = (path: string): string =>
  path
    .split("/")
    .pop()
    ?.replace(/\.html$/, "") ?? "";

export function parseMetadataBlock(html: string): Record<string, string> {
  const match = /<!--([\s\S]*?)-->/.exec(html);
  if (match === null) return {};
  const metadata: Record<string, string> = {};
  for (const line of (match[1] ?? "").split(/\r?\n/)) {
    const field = /^([a-zA-Z]+):\s*(.+?)\s*$/.exec(line.trim());
    if (field?.[1] && field[2]) metadata[field[1].toLowerCase()] = field[2];
  }
  return metadata;
}

export const baseMetadataSchema = z.object({
  title: z.string().min(1),
  category: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "date deve ser YYYY-MM-DD."),
  description: z.string().min(1),
});

export const jobMetadataSchema = baseMetadataSchema.extend({
  company: z.string().min(1),
  role: z.string().min(1),
  area: z.string().min(1),
  modality: z.string().min(1),
  location: z.string().min(1),
  status: z.enum(["aberta", "encerrada", "expirada"]),
  deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  applyUrl: z
    .string()
    .refine((value) => {
      try {
        return new URL(value).protocol === "https:";
      } catch {
        return false;
      }
    }, "applyUrl deve ser HTTPS.")
    .optional(),
});

export type BaseMetadata = z.infer<typeof baseMetadataSchema>;
export type JobMetadata = z.infer<typeof jobMetadataSchema>;
