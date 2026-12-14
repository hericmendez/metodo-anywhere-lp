import { CalendarClock, RefreshCw } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";

import { useEventsCalendar } from "../hooks/useEventsCalendar";
import {
  formatCivil,
  formatDayMonthPtBr,
  formatLongDatePtBr,
  todayCivil,
} from "../lib/calendar-date";
import { SelectedDayPanel } from "./SelectedDayPanel";

const WEEKDAYS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"] as const;

function supportsHoverPreview(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches
  );
}

/**
 * Agenda interativa dos próximos 30 dias (grade 7 colunas, segunda primeiro).
 * Desktop: grade à esquerda, painel à direita. Mobile: painel abaixo.
 * Hover apenas pré-visualiza no desktop; seleção é independente e também
 * funciona por toque, clique e teclado.
 */
export function EventsCalendar() {
  const calendar = useEventsCalendar();
  const {
    grid,
    visibleEventsByDate,
    state,
    selectedDate,
    previewDate,
    activeDate,
    now,
    selectDay,
    previewDay,
    retry,
  } = calendar;

  const todayIso = formatCivil(todayCivil());
  const activeEvents = visibleEventsByDate.get(activeDate) ?? [];
  const hasAnyEvents = visibleEventsByDate.size > 0;
  const firstDay = calendar.window[0];
  const lastDay = calendar.window[calendar.window.length - 1];
  const rangeLabel =
    firstDay && lastDay
      ? `${formatDayMonthPtBr(firstDay)} a ${formatDayMonthPtBr(lastDay)}`
      : "";

  return (
    <section id="agenda" aria-labelledby="agenda-title" className="bg-linho">
      <Container>
        <div className="flex flex-col gap-10 py-16 sm:py-24">
          <SectionHeading
            eyebrow="Agenda"
            title={<span id="agenda-title">Próximos encontros</span>}
            description="Toque, clique ou use o teclado para selecionar um dia e ver os encontros programados para os próximos 30 dias."
          />

          {state === "loading" && (
            <div
              role="status"
              aria-busy="true"
              className="flex min-h-80 flex-col items-center justify-center gap-4 rounded-[var(--radius-card)] border border-latte/60 bg-areia/40 p-8 text-center"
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

          {state === "success" && (
            <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr] lg:items-start">
              <div className="-mx-3 rounded-[var(--radius-card)] border border-latte/60 bg-linho p-2 sm:mx-0 sm:p-5">
                <p className="px-1 pb-3 font-text text-sm font-medium tracking-wide text-cafe">
                  {rangeLabel}
                </p>

                <div
                  className="grid grid-cols-7 gap-[2px] sm:gap-1"
                  role="group"
                  aria-label="Calendário dos próximos 30 dias"
                >
                  {WEEKDAYS.map((day) => (
                    <span
                      key={day}
                      aria-hidden="true"
                      className="flex h-8 items-center justify-center font-text text-xs font-medium tracking-wide text-cafe uppercase sm:text-sm"
                    >
                      {day}
                    </span>
                  ))}

                  {grid.flat().map((cell, index) => {
                    if (cell.kind === "blank") {
                      return (
                        <span
                          key={`blank-${index}`}
                          aria-hidden="true"
                          className="h-12 sm:h-14"
                        />
                      );
                    }

                    const iso = formatCivil(cell.date);
                    const dayEvents = visibleEventsByDate.get(iso) ?? [];
                    const hasEvents = dayEvents.length > 0;
                    const isToday = iso === todayIso;
                    const isSelected = iso === selectedDate;
                    const isPreviewing =
                      previewDate === iso && iso !== selectedDate;
                    const longLabel = formatLongDatePtBr(cell.date);
                    const accessibleName = [
                      longLabel,
                      isToday ? "hoje" : null,
                      hasEvents
                        ? `${dayEvents.length} ${dayEvents.length === 1 ? "evento" : "eventos"}`
                        : "sem eventos",
                    ]
                      .filter(Boolean)
                      .join(", ");

                    return (
                      <button
                        key={iso}
                        type="button"
                        aria-label={accessibleName}
                        aria-pressed={isSelected}
                        aria-current={isToday ? "date" : undefined}
                        onClick={() => selectDay(iso)}
                        onMouseEnter={() => {
                          if (supportsHoverPreview()) previewDay(iso);
                        }}
                        onMouseLeave={() => {
                          if (supportsHoverPreview()) previewDay(null);
                        }}
                        onFocus={() => previewDay(iso)}
                        onBlur={() => previewDay(null)}
                        className={[
                          "relative flex h-12 flex-col items-center justify-center gap-1 rounded-lg font-text text-base transition-colors sm:h-14 sm:text-lg",
                          isSelected
                            ? "bg-espresso font-semibold text-linho"
                            : "text-espresso hover:bg-areia",
                          isPreviewing
                            ? "bg-areia ring-2 ring-girassol ring-inset"
                            : "",
                          isToday && !isSelected
                            ? "ring-2 ring-girassol ring-inset"
                            : "",
                        ]
                          .join(" ")
                          .trim()}
                      >
                        <span aria-hidden="true">{cell.date.day}</span>
                        {hasEvents && (
                          <span
                            aria-hidden="true"
                            className="flex items-center gap-1"
                          >
                            <span
                              className={`size-1.5 rounded-full ${
                                isSelected ? "bg-girassol" : "bg-cereja"
                              }`}
                            />
                            {dayEvents.length > 1 && (
                              <span
                                className={`text-[10px] leading-none font-semibold ${
                                  isSelected ? "text-linho" : "text-cafe"
                                }`}
                              >
                                {dayEvents.length}
                              </span>
                            )}
                          </span>
                        )}
                        {isToday && (
                          <span
                            aria-hidden="true"
                            className={`text-[10px] leading-none tracking-wide uppercase ${
                              isSelected ? "text-linho/80" : "text-cafe"
                            }`}
                          >
                            hoje
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <p className="flex items-center gap-2 px-1 pt-4 text-sm text-cafe">
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full bg-cereja"
                  />
                  Dia com encontro programado
                </p>
              </div>

              <SelectedDayPanel
                activeDate={activeDate}
                events={activeEvents}
                now={now}
                isPreview={previewDate !== null && previewDate !== selectedDate}
                hasAnyEventsInWindow={hasAnyEvents}
              />
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
