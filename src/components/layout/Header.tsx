import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Link, NavLink, useLocation } from "react-router-dom";

import { routes, site } from "@/config/site";

import { BrandMark } from "./BrandMark";
import { Container } from "./Container";

const anchorLinks = [
  { label: "Sobre", href: "#sobre" },
  { label: "Comunidade", href: "#comunidade" },
  { label: "Método", href: "#metodo" },
  { label: "Agenda", href: "#agenda" },
  { label: "Segurança", href: "#seguranca" },
] as const;

const platformLinks = [
  { label: "Blog", to: routes.blog },
  { label: "Vagas", to: routes.jobs },
] as const;

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const isHome = pathname === routes.home;

  // Navbar integrada à Hero (refinamento visual II): transparente enquanto a
  // Hero está visível na home; sólida em espresso nas demais rotas e após
  // sair da região da Hero. O IntersectionObserver observa apenas a seção
  // Hero — nenhum cálculo contínuo de scroll.
  const [pastHero, setPastHero] = useState(false);
  useEffect(() => {
    if (!isHome) return;
    const hero = document.getElementById("hero");
    if (hero === null || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setPastHero(entry ? !entry.isIntersecting : true),
      { rootMargin: "-68px 0px 0px 0px", threshold: 0 },
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, [isHome]);

  const solid = !isHome || pastHero || menuOpen;

  const closeMenu = () => setMenuOpen(false);

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-300 ${
        solid
          ? "border-b border-latte/30 bg-espresso"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <Container>
        <div className="flex items-center justify-between gap-4 py-3">
          <Link
            to={routes.home}
            onClick={closeMenu}
            className="font-title text-2xl leading-none font-medium text-linho"
          >
            <BrandMark name={site.name} />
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
                className="inline-flex min-h-11 items-center px-3 font-text text-base tracking-wide text-linho/85 transition-colors hover:text-linho"
              >
                {link.label}
              </a>
            ))}
            <NavLink
              to={routes.partnerWizard}
              className={({ isActive }: { isActive: boolean }) =>
                `inline-flex min-h-11 items-center px-3 font-text text-base tracking-wide transition-colors ${
                  isActive
                    ? "text-linho underline decoration-girassol decoration-2 underline-offset-8"
                    : "text-linho/85 hover:text-linho"
                }`
              }
            >
              Seja parceiro
            </NavLink>
            {platformLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }: { isActive: boolean }) =>
                  `inline-flex min-h-11 items-center px-3 font-text text-base tracking-wide transition-colors ${
                    isActive
                      ? "text-linho underline decoration-girassol decoration-2 underline-offset-8"
                      : "text-linho/85 hover:text-linho"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Botão do menu mobile */}
          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-linho transition-colors hover:bg-linho/10 lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="menu-mobile"
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? (
              <X aria-hidden="true" className="size-6" strokeWidth={1.5} />
            ) : (
              <Menu aria-hidden="true" className="size-6" strokeWidth={1.5} />
            )}
          </button>
        </div>

        {/* Menu mobile */}
        {menuOpen && (
          <nav
            id="menu-mobile"
            aria-label="Navegação principal"
            className="flex flex-col gap-1 border-t border-latte/30 bg-espresso py-4 lg:hidden"
          >
            {anchorLinks.map((link) => (
              <a
                key={link.href}
                href={isHome ? link.href : `${routes.home}${link.href}`}
                onClick={closeMenu}
                className="inline-flex min-h-11 items-center px-3 font-text text-lg text-linho/85 transition-colors hover:text-linho"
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
            {platformLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={closeMenu}
                className={({ isActive }: { isActive: boolean }) =>
                  `inline-flex min-h-11 items-center px-3 font-text text-lg underline-offset-4 ${
                    isActive
                      ? "text-linho underline decoration-girassol decoration-2"
                      : "text-linho/85"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        )}
      </Container>
    </header>
  );
}
