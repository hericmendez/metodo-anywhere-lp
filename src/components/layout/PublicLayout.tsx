import { Outlet } from "react-router-dom";

import { Footer } from "./Footer";
import { Header } from "./Header";

/**
 * Layout público (landing, blog, vagas, wizard…): navbar horizontal + footer.
 * A rota administrativa `/demo-admin` NÃO usa este layout (ver AppRoutes):
 * ela tem sidebar própria e não exibe header/footer públicos.
 */
export function PublicLayout() {
  return (
    <div className="flex min-h-svh flex-col bg-linho text-espresso">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-espresso focus:px-5 focus:py-3 focus:text-linho"
      >
        Ir para o conteúdo
      </a>
      <Header />
      <main id="conteudo" className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
