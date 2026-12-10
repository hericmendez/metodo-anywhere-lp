import { NavLink } from "react-router-dom";

import { routes, site } from "@/config/site";

import { Container } from "./Container";

const linkClasses = ({ isActive }: { isActive: boolean }) =>
  `inline-flex min-h-11 items-center px-3 font-text text-base tracking-wide transition-colors ${
    isActive
      ? "text-espresso underline decoration-girassol decoration-2 underline-offset-8"
      : "text-cafe hover:text-espresso"
  }`;

export function Header() {
  return (
    <header className="border-b border-latte/50 bg-linho">
      <Container>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
          <NavLink
            to={routes.home}
            className="font-title text-2xl leading-none font-medium text-espresso"
          >
            {site.name}
          </NavLink>
          <nav
            aria-label="Navegação principal"
            className="flex items-center gap-1"
          >
            <NavLink to={routes.home} end className={linkClasses}>
              Início
            </NavLink>
            <NavLink to={routes.partnerWizard} className={linkClasses}>
              Seja parceiro
            </NavLink>
          </nav>
        </div>
      </Container>
    </header>
  );
}
