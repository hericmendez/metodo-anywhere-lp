import { EventsCalendar } from "@/features/calendar/components/EventsCalendar";

import { About } from "./sections/About";
import { Beliefs } from "./sections/Beliefs";
import { Community } from "./sections/Community";
import { FinalCta } from "./sections/FinalCta";
import { Hero } from "./sections/Hero";
import { Method } from "./sections/Method";
import { Safety } from "./sections/Safety";
import { Transparency } from "./sections/Transparency";

/**
 * Landing page institucional (Fase 2).
 * Ordem narrativa: Hero → Sobre → Quebra de crenças → Comunidade →
 * Método → Segurança → Transparência → CTA final.
 * O calendário (Fase 3) compõe esta página; o Wizard (Fase 4) tem rota própria.
 */
export function LandingPage() {
  return (
    <>
      <Hero />
      <About />
      <Beliefs />
      <Community />
      <Method />
      <EventsCalendar />
      <Safety />
      <Transparency />
      <FinalCta />
    </>
  );
}
