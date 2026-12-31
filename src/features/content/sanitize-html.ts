import DOMPurify from "dompurify";

/**
 * Sanitização de HTML estático local (artigos e vagas) com DOMPurify.
 *
 * O conteúdo em `src/content/` é versionado no repositório, mas é tratado
 * como não confiável na renderização: DOMPurify (biblioteca dedicada,
 * testada contra mXSS) aplica uma allowlist editorial — sem scripts,
 * handlers inline, `javascript:`, SVG/MathML, iframes ou atributos
 * perigosos — inclusive dentro de tags não permitidas que são removidas
 * (o sanitizador próprio anterior não limpava os filhos desembrulhados;
 * ver auditoria pré-commit A1).
 */

const ALLOWED_TAGS = [
  "article",
  "section",
  "p",
  "h1",
  "h2",
  "h3",
  "h4",
  "ul",
  "ol",
  "li",
  "a",
  "strong",
  "em",
  "b",
  "i",
  "code",
  "pre",
  "blockquote",
  "br",
  "hr",
  "span",
  "time",
  "img",
];

const ALLOWED_ATTR = ["href", "datetime", "alt", "src", "target", "rel"];

function isBlockedUrl(value: string): boolean {
  const normalized = value.trim().toLowerCase();
  return (
    normalized.startsWith("//") ||
    normalized.startsWith("data:") ||
    normalized.startsWith("vbscript:")
  );
}

// Links externos seguros abrem em nova aba; URLs protocol-relative e
// `data:`/`vbscript:` (que o DOMPurify toleraria em alguns contextos)
// são removidas dos atributos.
DOMPurify.addHook("afterSanitizeAttributes", (node) => {
  if (node instanceof HTMLAnchorElement) {
    const href = node.getAttribute("href");
    if (href !== null && isBlockedUrl(href)) {
      node.removeAttribute("href");
    } else if (href !== null) {
      node.setAttribute("target", "_blank");
      node.setAttribute("rel", "noopener noreferrer");
    }
  }
  if (node instanceof HTMLImageElement) {
    const src = node.getAttribute("src");
    if (src !== null && isBlockedUrl(src)) {
      node.removeAttribute("src");
    }
  }
});

export function sanitizeHtml(html: string): string {
  return String(
    DOMPurify.sanitize(html, {
      ALLOWED_TAGS,
      ALLOWED_ATTR,
      // Defesa em profundidade além da allowlist:
      FORBID_TAGS: ["script", "style", "iframe", "svg", "math", "form"],
      ALLOW_DATA_ATTR: false,
    }),
  );
}
