import { CalendarClock, Clock3, MapPin, RefreshCw } from "lucide-react";

import { Reveal } from "@/components/animations/Reveal";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useEventsCalendar } from "../hooks/useEventsCalendar";
import { getDemoFallbackCards, toRealAgendaCards } from "../lib/agenda-cards";
import { formatLongDatePtBr, parseCivil } from "../lib/calendar-date";

/**
 * Seção "Agenda" da landing page.
 *
 * Fonte primária: a integração real das Fases 3/3.1
 * (Google Sheets → Apps Script → `/api/events`), via `useEventsCalendar`.
 * Se a API responder com eventos, eles são exibidos. Se a API falhar/
 * estiver indisponível — ou não houver eventos reais — a seção usa o
 * FALLBACK demonstrativo (mocks já existentes), identificado de forma
 * discreta, para a demo continuar apresentável. Os mocks nunca são
 * apresentados como se viessem do Google Sheets. O serviço real,
 * o contrato e o endpoint permanecem intocados.
 */
export function AgendaHighlights() {
  const { visibleEventsByDate, state, retry } = useEventsCalendar();

  const realCards = toRealAgendaCards([...visibleEventsByDate.values()].flat());
  const usingDemoFallback = state !== "loading" && realCards.length === 0;
  const fallbackCards = usingDemoFallback ? getDemoFallbackCards() : [];
  const cards = realCards.length > 0 ? realCards : fallbackCards;
  const showingDemo = realCards.length === 0 && cards.length > 0;

  return (
    <section id="agenda" aria-labelledby="agenda-title" className="bg-linho">
      <Container>
        <div className="flex flex-col gap-10 py-16 sm:py-24">
          <Reveal>
            <SectionHeading
              eyebrow="Agenda"
              title={<span id="agenda-title">Próximos encontros</span>}
              description="Os próximos encontros da comunidade nos próximos 30 dias. Toque em “Ver todos os eventos” para consultar a programação completa."
            />
          </Reveal>

          {state === "loading" && (
            <div
              role="status"
              aria-busy="true"
              className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-[var(--radius-card)] border border-latte/60 bg-areia/40 p-8 text-center"
            >
              <CalendarClock
                aria-hidden="true"
                className="size-10 animate-pulse text-girassol"
              />
              <p className="text-lg text-cafe">Carregando a agenda…</p>
            </div>
          )}

          {showingDemo && (
            <p
              role="note"
              className="flex flex-wrap items-center gap-3 rounded-lg border border-girassol/60 bg-girassol/10 px-4 py-3 text-sm text-cafe"
            >
              <span>
                {state === "error"
                  ? "A agenda real não respondeu neste ambiente — exibindo eventos demonstrativos (fictícios)."
                  : "Nenhum evento real publicado no momento — exibindo eventos demonstrativos (fictícios)."}
              </span>
              {state === "error" && (
                <button
                  type="button"
                  onClick={retry}
                  className="inline-flex min-h-11 items-center gap-2 font-medium text-espresso underline-offset-4 hover:underline"
                >
                  <RefreshCw aria-hidden="true" className="size-4" />
                  Tentar carregar os eventos reais novamente
                </button>
              )}
            </p>
          )}

          {state !== "loading" && cards.length === 0 && (
            <p
              role="status"
              className="rounded-[var(--radius-card)] border border-latte/60 bg-areia/40 p-8 text-lg text-cafe"
            >
              Ainda não há encontros publicados para os próximos 30 dias. Volte
              em breve para conferir a programação.
            </p>
          )}

          {cards.length > 0 && (
            <ul
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
              aria-label="Próximos eventos"
            >
              {cards.map((event) => {
                const civil = parseCivil(event.date);
                return (
                  <li
                    key={event.id}
                    className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-latte/60 bg-areia/40 p-6"
                  >
                    <h3 className="line-clamp-2 font-title text-2xl leading-snug font-medium text-espresso">
                      {event.title}
                    </h3>
                    <p className="font-text text-sm font-medium tracking-wide text-cafe uppercase">
                      {event.topic}
                    </p>
                    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-cafe">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarClock
                          aria-hidden="true"
                          className="size-4 text-girassol"
                        />
                        {civil ? formatLongDatePtBr(civil) : event.date}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock3
                          aria-hidden="true"
                          className="size-4 text-girassol"
                        />
                        {event.startTime}–{event.endTime}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin
                          aria-hidden="true"
                          className="size-4 text-girassol"
                        />
                        {event.modality === "online" ? "Online" : "Presencial"}
                      </span>
                    </p>
                    {event.description !== null && (
                      <p className="line-clamp-3 text-cafe">
                        {event.description}
                      </p>
                    )}
                    <p className="mt-auto text-sm text-cafe">
                      Com{" "}
                      <span className="font-medium text-espresso">
                        {event.speaker}
                      </span>
                      {event.speakerDescription && (
                        <> · {event.speakerDescription}</>
                      )}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="flex justify-center">
            <Button to="/eventos" variant="secondary" size="lg">
              Ver todos os eventos
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
