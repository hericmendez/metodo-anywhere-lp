import {
  ArrowUpRight,
  CalendarX2,
  Clock3,
  MapPin,
  Monitor,
  Radio,
} from "lucide-react";

import type { PublicEvent } from "../../../../shared/events-contract";
import {
  formatLongDatePtBr,
  parseCivil,
  type CivilNow,
} from "../lib/calendar-date";
import { getEventStatus } from "../lib/event-status";

interface SelectedDayPanelProps {
  activeDate: string;
  events: PublicEvent[];
  now: CivilNow;
  isPreview: boolean;
  hasAnyEventsInWindow: boolean;
}

function EventItem({ event, now }: { event: PublicEvent; now: CivilNow }) {
  const status = getEventStatus(event, now);
  const actionUrl = event.participationUrl ?? event.registrationUrl ?? null;
  const actionLabel =
    event.participationUrl !== null && event.participationUrl !== undefined
      ? "Acessar encontro"
      : "Inscrever-se";

  return (
    <article className="flex flex-col gap-2 border-t border-latte/70 py-4 first:border-t-0 first:pt-0">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-cafe">
        <span className="inline-flex items-center gap-1.5 font-medium text-espresso">
          <Clock3 aria-hidden="true" className="size-4 text-girassol" />
          {event.startTime}–{event.endTime}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <MapPin aria-hidden="true" className="size-4 text-girassol" />
          {event.modality === "online" ? "Online" : "Presencial"}
        </span>
        {status === "ongoing" && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-girassol/20 px-2.5 py-0.5 font-medium text-espresso">
            <Radio aria-hidden="true" className="size-3.5" />
            Acontecendo agora
          </span>
        )}
      </div>

      <h3 className="font-title text-2xl leading-snug font-medium text-espresso">
        {event.title}
      </h3>
      <p className="font-text text-sm font-medium tracking-wide text-cafe uppercase">
        {event.topic}
      </p>
      {event.description && <p className="text-cafe">{event.description}</p>}
      <p className="text-sm text-cafe">
        <span className="font-medium text-espresso">{event.speaker}</span>
        {event.speakerDescription && <> · {event.speakerDescription}</>}
      </p>

      {actionUrl !== null && (
        <a
          href={actionUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-espresso px-5 font-text font-medium text-linho transition-colors hover:bg-cafe"
        >
          {actionLabel}
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </a>
      )}
    </article>
  );
}

export function SelectedDayPanel({
  activeDate,
  events,
  now,
  isPreview,
  hasAnyEventsInWindow,
}: SelectedDayPanelProps) {
  const date = parseCivil(activeDate);

  return (
    <section
      aria-label="Detalhes do dia selecionado"
      aria-live="polite"
      className="flex flex-col gap-1 rounded-[var(--radius-card)] border border-latte/60 bg-linho p-6"
    >
      <p className="font-text text-xs font-medium tracking-[0.25em] text-cafe uppercase">
        {isPreview ? "Pré-visualizando" : "Dia selecionado"}
      </p>
      <h3 className="font-title text-3xl leading-tight font-medium text-espresso">
        {date ? formatLongDatePtBr(date) : activeDate}
      </h3>

      <div className="mt-4">
        {events.length > 0 ? (
          <div className="flex flex-col">
            {events.map((event) => (
              <EventItem key={event.id} event={event} now={now} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-start gap-3 py-2">
            <CalendarX2
              aria-hidden="true"
              className="size-8 text-girassol"
              strokeWidth={1.5}
            />
            <p className="text-lg text-cafe">
              {hasAnyEventsInWindow
                ? "Não há encontros programados para este dia."
                : "Ainda não há encontros publicados para os próximos 30 dias. Volte em breve para conferir a programação."}
            </p>
            <p className="inline-flex items-center gap-2 text-sm text-cafe">
              <Monitor aria-hidden="true" className="size-4" />
              Toque ou clique em outro dia para ver a programação.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
