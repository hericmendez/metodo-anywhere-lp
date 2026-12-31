import { describe, expect, it } from "vitest";

import {
  __loadEntriesForTests,
  __parseMetadataForTests,
  blogArticles,
  findArticle,
  findJob,
  jobEntries,
} from "./content-registry";
import { sanitizeHtml } from "./sanitize-html";

const articleHtml = (meta: string, body = "<p>Texto</p>") =>
  `<!--\n${meta}\n-->\n<article>${body}</article>`;

/** Parseia o HTML sanitizado e devolve o documento para asserções efetivas. */
function parseClean(html: string): Document {
  return new DOMParser().parseFromString(html, "text/html");
}

describe("metadados de conteúdo estático", () => {
  it("extrai title/category/date/description do bloco de comentário", () => {
    const meta = __parseMetadataForTests(
      articleHtml(
        "title: Meu título\ncategory: Carreira\ndate: 2027-01-10\ndescription: Resumo.",
      ),
    );
    expect(meta).toEqual({
      title: "Meu título",
      category: "Carreira",
      date: "2027-01-10",
      description: "Resumo.",
    });
  });

  it("aceita arquivo válido (metadados removidos do corpo renderizado)", () => {
    const entries = __loadEntriesForTests(
      {
        "/src/content/blog/com-meta.html": articleHtml(
          "title: Bom\ndescription: Resumo válido.\ncategory: Carreira\ndate: 2027-01-10",
          "<p>Corpo</p>",
        ),
      },
      "blog",
    );
    expect(entries.map((e) => e.slug)).toEqual(["com-meta"]);
    expect(entries[0]?.html).toContain("Corpo");
    expect(entries[0]?.html).not.toContain("title:");
  });

  it("B3: arquivo sem metadados obrigatórios falha explicitamente com caminho e campos", () => {
    expect(() =>
      __loadEntriesForTests(
        {
          "/src/content/blog/sem-meta.html": "<article><p>X</p></article>",
        },
        "blog",
      ),
    ).toThrow(/sem-meta\.html.*campos.*title/s);
  });

  it("B-1: data fora do formato YYYY-MM-DD falha explicitamente", () => {
    expect(() =>
      __loadEntriesForTests(
        {
          "/src/content/blog/data-ruim.html": articleHtml(
            "title: X\ndescription: Resumo.\ncategory: Carreira\ndate: 10/01/2027",
          ),
        },
        "blog",
      ),
    ).toThrow(/data-ruim\.html.*campos.*date/s);
  });

  it("B-1: categoria ausente/vazia falha explicitamente", () => {
    expect(() =>
      __loadEntriesForTests(
        {
          "/src/content/blog/sem-categoria.html": articleHtml(
            "title: X\ndescription: Resumo.\ndate: 2027-01-10",
          ),
        },
        "blog",
      ),
    ).toThrow(/sem-categoria\.html.*campos.*category/s);
  });

  it("B3: vaga sem campos extras obrigatórios falha explicitamente", () => {
    expect(() =>
      __loadEntriesForTests(
        {
          "/src/content/jobs/incompleta.html": articleHtml(
            "title: Vaga\ndescription: Resumo.\ncategory: Atendimento\ndate: 2027-01-10",
          ),
        },
        "jobs",
      ),
    ).toThrow(/incompleta\.html.*company/s);
  });
});

describe("registry real (src/content)", () => {
  it("todos os arquivos versionados de blog passam pela validação obrigatória", () => {
    // Se qualquer .html real estivesse inválido, o import do módulo (que
    // carrega o registry) já teria lançado. Estes slugs são os arquivos em disco.
    expect(blogArticles.map((a) => a.slug).sort()).toEqual([
      "curriculo-para-vaga-remota",
      "entrevista-online",
      "primeiros-passos-home-office",
      "rotina-sem-distracoes",
      "sinais-de-golpe-em-vagas",
    ]);
    for (const article of blogArticles) {
      expect(article.slug).toMatch(/^[a-z0-9-]+$/);
      expect(article.title.length).toBeGreaterThan(0);
      expect(article.category.length).toBeGreaterThan(0);
      expect(article.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(parseClean(article.html).querySelector("script")).toBeNull();
    }
  });

  it("todos os arquivos versionados de vagas passam pela validação obrigatória", () => {
    expect(jobEntries.map((j) => j.slug)).toEqual(["exemplo-atendente-remoto"]);
    for (const job of jobEntries) {
      expect(job.company.length).toBeGreaterThan(0);
      expect(["aberta", "encerrada", "expirada"]).toContain(job.status);
      expect(job.deadline).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("encontra por slug e retorna undefined para inexistente", () => {
    expect(findArticle(blogArticles[0]?.slug)?.slug).toBe(
      blogArticles[0]?.slug,
    );
    expect(findArticle("nao-existe-artigo")).toBeUndefined();
    expect(findJob("nao-existe-vaga")).toBeUndefined();
  });
});

describe("sanitizeHtml (DOMPurify) — regressivos da auditoria A1", () => {
  it("1. script dentro de div é removido, texto legítimo preservado", () => {
    const doc = parseClean(
      sanitizeHtml("<div><script>alert(1)</script><p>ok</p></div>"),
    );
    expect(doc.querySelector("script")).toBeNull();
    expect(doc.body.textContent).toContain("ok");
  });

  it("2. handler inline dentro de div é removido", () => {
    const doc = parseClean(
      sanitizeHtml('<div><p onclick="alert(1)">ok</p></div>'),
    );
    expect(doc.querySelector("p")?.getAttribute("onclick")).toBeNull();
    expect(doc.body.textContent).toContain("ok");
  });

  it("3. link javascript: dentro de div perde o href", () => {
    const doc = parseClean(
      sanitizeHtml('<div><a href="javascript:alert(1)">x</a></div>'),
    );
    expect(doc.querySelector("a")?.getAttribute("href")).toBeNull();
  });

  it("4. tags não permitidas aninhadas são desembrulhadas e limpas em profundidade", () => {
    const doc = parseClean(
      sanitizeHtml(
        '<div><section><custom-el><p onmouseover="alert(1)"><strong>ok</strong></p><script>alert(2)</script></custom-el></section></div>',
      ),
    );
    expect(doc.querySelector("custom-el")).toBeNull();
    expect(doc.querySelector("script")).toBeNull();
    expect(doc.querySelector("p")?.getAttribute("onmouseover")).toBeNull();
    expect(doc.querySelector("strong")?.textContent).toBe("ok");
  });

  it("5. SVG com script é removido por completo", () => {
    const doc = parseClean(
      sanitizeHtml(
        '<svg><script>alert(1)</script><a href="javascript:alert(2)"><text>x</text></a></svg><p>ok</p>',
      ),
    );
    expect(doc.querySelector("svg")).toBeNull();
    expect(doc.querySelector("script")).toBeNull();
    expect(doc.body.textContent).toContain("ok");
  });

  it("6. MathML com conteúdo perigoso é removido", () => {
    const doc = parseClean(
      sanitizeHtml(
        '<math><mtext><script>alert(1)</script></mtext><annotation-xml encoding="text/html"><style>x</style></annotation-xml></math><p>ok</p>',
      ),
    );
    expect(doc.querySelector("math")).toBeNull();
    expect(doc.querySelector("script")).toBeNull();
    expect(doc.querySelector("style")).toBeNull();
  });

  it("7. imagem com onerror perde o handler e src inseguro", () => {
    const doc = parseClean(
      sanitizeHtml('<img src="x" onerror="alert(1)" alt="foto">'),
    );
    const img = doc.querySelector("img");
    expect(img?.getAttribute("onerror")).toBeNull();
    expect(img?.getAttribute("alt")).toBe("foto");
  });

  it("8. javascript: com whitespace/controles e protocol-relative/data: são removidos", () => {
    for (const payload of [
      '<a href="  javascript:alert(1)">x</a>',
      '<a href="java\tscript:alert(1)">x</a>',
      '<a href="jav&#x09;ascript:alert(1)">x</a>',
      '<a href="//evil.example/x">x</a>',
      '<a href="data:text/html,<script>alert(1)</script>">x</a>',
      '<img src="data:image/svg+xml,<svg onload=alert(1)>">',
    ]) {
      const doc = parseClean(sanitizeHtml(payload));
      const el = doc.querySelector("a, img");
      const attr = el?.tagName === "A" ? "href" : "src";
      const value = el?.getAttribute(attr) ?? "";
      expect(value.toLowerCase()).not.toContain("javascript:");
      expect(value.startsWith("//")).toBe(false);
      expect(value.toLowerCase().startsWith("data:")).toBe(false);
    }
  });

  it("9. conteúdo editorial válido é preservado (tags, links https e relativos)", () => {
    const doc = parseClean(
      sanitizeHtml(
        '<article><h2>Título</h2><p>Texto com <strong>ênfase</strong> e <code>código</code>.</p><ul><li><a href="https://exemplo.com/pagina">externo</a></li><li><a href="/blog/outro">relativo</a></li></ul><blockquote><time datetime="2027-01-10">10 de janeiro</time></blockquote></article>',
      ),
    );
    expect(doc.querySelector("h2")?.textContent).toBe("Título");
    expect(doc.querySelector("strong")?.textContent).toBe("ênfase");
    const links = doc.querySelectorAll("a");
    expect(links[0]?.getAttribute("href")).toBe("https://exemplo.com/pagina");
    expect(links[0]?.getAttribute("target")).toBe("_blank");
    expect(links[0]?.getAttribute("rel")).toContain("noopener");
    expect(links[1]?.getAttribute("href")).toBe("/blog/outro");
    expect(doc.querySelector("time")?.getAttribute("datetime")).toBe(
      "2027-01-10",
    );
  });

  it("10. elementos/atributos não permitidos removidos em qualquer profundidade", () => {
    const doc = parseClean(
      sanitizeHtml(
        '<article><iframe src="https://e.com"></iframe><form action="https://e.com"><input name="x"></form><p style="color:red" id="y" class="z">Oi</p><unknown>texto</unknown></article>',
      ),
    );
    expect(doc.querySelector("iframe")).toBeNull();
    expect(doc.querySelector("form")).toBeNull();
    expect(doc.querySelector("input")).toBeNull();
    const p = doc.querySelector("p");
    expect(p?.getAttribute("style")).toBeNull();
    expect(p?.getAttribute("id")).toBeNull();
    expect(p?.getAttribute("class")).toBeNull();
    expect(doc.body.textContent).toContain("texto");
    expect(doc.body.textContent).toContain("Oi");
  });
});
