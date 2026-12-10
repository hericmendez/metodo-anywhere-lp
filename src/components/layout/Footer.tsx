import { site } from "@/config/site";

import { Container } from "./Container";

export function Footer() {
  const currentYear = new Intl.DateTimeFormat("pt-BR", {
    year: "numeric",
    timeZone: site.businessTimeZone,
  }).format(new Date());

  return (
    <footer className="bg-espresso text-linho">
      <Container>
        <div className="flex flex-col gap-4 py-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-title text-2xl font-medium">{site.name}</p>
            <p className="mt-1 max-w-md text-linho/80">{site.tagline}</p>
          </div>
          <p className="text-sm tracking-wide text-linho/70">
            © {currentYear} {site.founder} · {site.founderRole}
          </p>
        </div>
      </Container>
    </footer>
  );
}
