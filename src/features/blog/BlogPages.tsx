import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  demoArticleCategories,
  demoArticles,
  formatDemoDate,
} from "@/mocks/demo-data";

export const inputClassName =
  "min-h-11 w-full rounded-lg border border-latte bg-linho px-3 py-2 font-text text-base text-espresso";

function DemoNotice() {
  return (
    <p
      role="note"
      className="rounded-lg border border-girassol/60 bg-girassol/10 px-4 py-3 text-sm text-cafe"
    >
      Demonstração: textos fictícios, criados apenas para visualização. Na
      plataforma real, os artigos virão dos arquivos publicados pela Thaíssa.
    </p>
  );
}

export function BlogListPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("todas");

  const articles = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return demoArticles.filter((article) => {
      if (article.status !== "publicado") return false;
      if (category !== "todas" && article.category !== category) return false;
      if (normalized === "") return true;
      return [article.title, article.summary, article.category]
        .join(" ")
        .toLowerCase()
        .includes(normalized);
    });
  }, [query, category]);

  return (
    <Container>
      <div className="flex flex-col gap-10 py-12 sm:py-16">
        <SectionHeading
          eyebrow="Blog"
          title={<span id="blog-title">Dicas e novidades</span>}
          description="Conteúdos sobre trabalho remoto, carreira e preparação para oportunidades — em breve reaproveitando o que a Thaíssa já publica na comunidade."
        />
        <DemoNotice />

        <form
          className="grid gap-4 sm:grid-cols-[1fr_240px]"
          onSubmit={(event) => event.preventDefault()}
          role="search"
        >
          <div>
            <label
              htmlFor="blog-busca"
              className="mb-1 block font-text text-sm font-medium text-cafe"
            >
              Buscar artigo
            </label>
            <input
              id="blog-busca"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Ex.: currículo, entrevista, golpe…"
              className={inputClassName}
            />
          </div>
          <div>
            <label
              htmlFor="blog-categoria"
              className="mb-1 block font-text text-sm font-medium text-cafe"
            >
              Categoria
            </label>
            <select
              id="blog-categoria"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className={inputClassName}
            >
              <option value="todas">Todas</option>
              {demoArticleCategories.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </form>

        {articles.length === 0 ? (
          <p role="status" className="text-lg text-cafe">
            Nenhum artigo encontrado para essa busca. Tente outro termo ou limpe
            o filtro de categoria.
          </p>
        ) : (
          <ul
            className="grid gap-6 md:grid-cols-2"
            aria-label="Artigos publicados"
          >
            {articles.map((article) => (
              <li
                key={article.id}
                className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-latte/60 bg-areia/40 p-6"
              >
                <p className="font-text text-sm font-medium tracking-wide text-cafe uppercase">
                  {article.category} · {formatDemoDate(article.publishedAt)}
                </p>
                <h2 className="font-title text-3xl leading-snug font-medium text-espresso">
                  <Link
                    to={`/blog/${article.slug}`}
                    className="underline-offset-4 hover:underline"
                  >
                    {article.title}
                  </Link>
                </h2>
                <p className="text-cafe">{article.summary}</p>
                <p className="mt-auto">
                  <Button to={`/blog/${article.slug}`} variant="secondary">
                    Ler artigo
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

export function BlogArticlePage() {
  const { slug } = useParams();
  const article = demoArticles.find(
    (item) => item.slug === slug && item.status === "publicado",
  );

  return (
    <Container>
      <div className="flex max-w-3xl flex-col gap-8 py-12 sm:py-16">
        <p>
          <Link
            to="/blog"
            className="font-text font-medium text-cafe underline-offset-4 hover:underline"
          >
            ← Voltar ao blog
          </Link>
        </p>
        {article === undefined ? (
          <div role="status" className="flex flex-col gap-4">
            <h1 className="font-title text-4xl font-medium text-espresso">
              Artigo não encontrado
            </h1>
            <p className="text-lg text-cafe">
              Este texto não existe na demonstração (ou é um rascunho, visível
              só no painel).
            </p>
          </div>
        ) : (
          <article
            aria-labelledby="artigo-titulo"
            className="flex flex-col gap-6"
          >
            <p className="font-text text-sm font-medium tracking-wide text-cafe uppercase">
              {article.category} · {formatDemoDate(article.publishedAt)} ·{" "}
              {article.views} visualizações (demonstração)
            </p>
            <h1
              id="artigo-titulo"
              className="font-title text-4xl leading-tight font-medium text-espresso sm:text-5xl"
            >
              {article.title}
            </h1>
            <span aria-hidden="true" className="h-px w-16 bg-girassol" />
            <p className="text-xl text-cafe">{article.summary}</p>
            {article.body.map((paragraph) => (
              <p
                key={paragraph}
                className="text-lg leading-relaxed text-espresso/90"
              >
                {paragraph}
              </p>
            ))}
          </article>
        )}
        <DemoNotice />
      </div>
    </Container>
  );
}
