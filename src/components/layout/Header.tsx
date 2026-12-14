import { useState } from "react";
import { Languages, Menu, X } from "lucide-react";
import { Link, NavLink, useLocation } from "react-router-dom";

import { routes, site } from "@/config/site";
import { useLanguagePreferenceOptional } from "@/i18n/language-context";

import { Container } from "./Container";

const anchorLinks = [
  { label: "Sobre", href: "#sobre" },
  { label: "Comunidade", href: "#comunidade" },
  { label: "Método", href: "#metodo" },
  { label: "Agenda", href: "#agenda" },
  { label: "Segurança", href: "#seguranca" },
] as const;

const demoLinks = [
  { label: "Blog", to: routes.blog },
  { label: "Vagas", to: routes.jobs },
  { label: "Eventos (demo)", to: routes.demoEvents },
  { label: "Entrar na demonstração", to: routes.demoAdmin },
] as const;

const languageLabels = {
  masculina: "Masculina",
  feminina: "Feminina",
  neutra: "Neutra",
} as const;

export function Header() {
  const language = useLanguagePreferenceOptional();
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const isHome = pathname === routes.home;

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="border-b border-latte/50 bg-linho">
      <Container>
        <div className="flex items-center justify-between gap-4 py-3">
          <Link
            to={routes.home}
            onClick={closeMenu}
            className="font-title text-2xl leading-none font-medium text-espresso"
          >
            {site.name}
          </Link>

          {/* Navegação desktop */}
          <nav
            aria-label="Navegação principal"
            className="hidden items-center gap-1 lg:flex"
          >
            {anchorLinks.map((link) => (
              <a
                key={link.href}
                href={isHome ? link.href : `${routes.home}${link.href}`}
                className="inline-flex min-h-11 items-center px-3 font-text text-base tracking-wide text-cafe transition-colors hover:text-espresso"
              >
                {link.label}
              </a>
            ))}
            <NavLink
              to={routes.partnerWizard}
              className={({ isActive }: { isActive: boolean }) =>
                `inline-flex min-h-11 items-center px-3 font-text text-base tracking-wide transition-colors ${
                  isActive
                    ? "text-espresso underline decoration-girassol decoration-2 underline-offset-8"
                    : "text-cafe hover:text-espresso"
                }`
              }
            >
              Seja parceiro
            </NavLink>
            {demoLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }: { isActive: boolean }) =>
                  `inline-flex min-h-11 items-center px-3 font-text text-base tracking-wide transition-colors ${
                    isActive
                      ? "text-espresso underline decoration-girassol decoration-2 underline-offset-8"
                      : "text-cafe hover:text-espresso"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <button
              type="button"
              onClick={() => language?.openChooser()}
              className="inline-flex min-h-11 items-center gap-2 px-3 font-text text-base tracking-wide text-cafe transition-colors hover:text-espresso"
              aria-label="Alterar versão de linguagem"
            >
              <Languages aria-hidden="true" className="size-5" />
              Linguagem:{" "}
              {language?.preference
                ? languageLabels[language.preference]
                : "escolher"}
            </button>
          </nav>

          {/* Botão do menu mobile */}
          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-espresso transition-colors hover:bg-areia lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="menu-mobile"
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? (
              <X aria-hidden="true" className="size-6" />
            ) : (
              <Menu aria-hidden="true" className="size-6" />
            )}
          </button>
        </div>

        {/* Menu mobile */}
        {menuOpen && (
          <nav
            id="menu-mobile"
            aria-label="Navegação principal"
            className="flex flex-col gap-1 border-t border-latte/50 py-4 lg:hidden"
          >
            {anchorLinks.map((link) => (
              <a
                key={link.href}
                href={isHome ? link.href : `${routes.home}${link.href}`}
                onClick={closeMenu}
                className="inline-flex min-h-11 items-center px-3 font-text text-lg text-espresso transition-colors hover:bg-areia"
              >
                {link.label}
              </a>
            ))}
            <NavLink
              to={routes.partnerWizard}
              onClick={closeMenu}
              className="inline-flex min-h-11 items-center px-3 font-text text-lg text-espresso transition-colors hover:bg-areia"
            >
              Seja parceiro
            </NavLink>
            {demoLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={closeMenu}
                className={({ isActive }: { isActive: boolean }) =>
                  `inline-flex min-h-11 items-center px-3 font-text text-lg underline-offset-4 ${
                    isActive
                      ? "text-espresso underline decoration-girassol decoration-2"
                      : "text-espresso"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <button
              type="button"
              onClick={() => {
                language?.openChooser();
                closeMenu();
              }}
              className="inline-flex min-h-11 items-center gap-2 px-3 text-left font-text text-lg text-espresso"
            >
              <Languages aria-hidden="true" className="size-5" />
              Linguagem:{" "}
              {language?.preference
                ? languageLabels[language.preference]
                : "escolher"}
            </button>
          </nav>
        )}
      </Container>
    </header>
  );
}
