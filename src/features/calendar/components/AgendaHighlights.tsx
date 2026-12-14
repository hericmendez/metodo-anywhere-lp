import { CalendarClock, Clock3, MapPin, RefreshCw } from "lucide-react";

import { Reveal } from "@/components/animations/Reveal";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { PublicEvent } from "../../../../shared/events-contract";

import { useEventsCalendar } from "../hooks/useEventsCalendar";
import { formatLongDatePtBr, parseCivil } from "../lib/calendar-date";

/** Quantidade máxima de cards na seção compacta da landing page. */
const MAX_HIGHLIGHT_CARDS = 3;

/**
 * Seção "Agenda" da landing page (refinamento da demo).
 *
 * Fonte de dados: a MESMA integração real das Fases 3/3.1
 * (Google Sheets → Apps Script → `/api/events`), via `useEventsCalendar`.
 * Nenhum dado mockado entra aqui: em `vite dev` (sem `/api/*`) a seção
 * mostra o estado de erro com retry, como já fazia o calendário.
 *
 * Ordenação: o contrato público (`PublicEvent`) NÃO contém data de
 * inclusão/publicação do evento — apenas a data de realização (`date`) —
 * e o `updatedAt` da resposta é gerado pelo proxy a cada leitura, não é
 * um metadado confiável por evento. Por isso NÃO ordenamos por
 * "recência de inclusão" (seria inventar um critério): exibimos os
 * próximos eventos em ordem cronológica de realização (data + horário),
 * que é o critério que os dados realmente sustentam.
 */
export function AgendaHighlights() {
  const { visibleEventsByDate, state, retry } = useEventsCalendar();

  const upcoming: PublicEvent[] = [...visibleEventsByDate.values()]
    .flat()
    .sort((a, b) =>
      a.date === b.date
        ? a.startTime.localeCompare(b.startTime)
        : a.date.localeCompare(b.date),
    )
    .slice(0, MAX_HIGHLIGHT_CARDS);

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

          {state === "error" && (
            <div
              role="alert"
              className="flex flex-col items-start gap-4 rounded-[var(--radius-card)] border border-latte/60 bg-areia/40 p-8"
            >
              <h3 className="font-title text-3xl font-medium text-espresso">
                Não foi possível atualizar a agenda agora.
              </h3>
              <p className="max-w-xl text-cafe">
                Tente novamente em instantes. O restante da página continua
                disponível normalmente.
              </p>
              <Button onClick={retry}>
                <RefreshCw aria-hidden="true" className="size-4" />
                Tentar novamente
              </Button>
            </div>
          )}

          {state === "success" && upcoming.length === 0 && (
            <p
              role="status"
              className="rounded-[var(--radius-card)] border border-latte/60 bg-areia/40 p-8 text-lg text-cafe"
            >
              Ainda não há encontros publicados para os próximos 30 dias. Volte
              em breve para conferir a programação.
            </p>
          )}

          {state === "success" && upcoming.length > 0 && (
            <ul
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
              aria-label="Próximos eventos"
            >
              {upcoming.map((event) => {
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
                    {event.description !== null &&
                      event.description !== undefined && (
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
