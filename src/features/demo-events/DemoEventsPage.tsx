import { useState } from "react";
import { CalendarClock } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { inputClassName } from "@/features/blog/BlogPages";
import {
  demoEvents,
  demoRegistrations,
  formatDemoDate,
  type DemoEvent,
  type DemoEventOccurrence,
} from "@/mocks/demo-data";

const occurrenceLabel: Record<DemoEventOccurrence, string> = {
  futura: "Em breve",
  agora: "Acontecendo agora",
  encerrada: "Encerrado",
};

/**
 * Experiência demonstrativa de agenda com inscrições.
 * Fica separada do calendário real (Fase 3): aqui tudo é mock local,
 * nenhum e-mail é enviado e nenhuma inscrição é gravada em serviço externo.
 */
export function DemoEventsPage() {
  const [selected, setSelected] = useState<DemoEvent | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [confirmedFor, setConfirmedFor] = useState<string | null>(null);
  const [extraRegistrations, setExtraRegistrations] = useState<
    Record<string, number>
  >({});

  const countFor = (eventId: string) =>
    demoRegistrations.filter((item) => item.eventId === eventId).length +
    (extraRegistrations[eventId] ?? 0);

  return (
    <Container>
      <div className="flex flex-col gap-10 py-12 sm:py-16">
        <SectionHeading
          eyebrow="Agenda · demonstração"
          title={
            <span id="eventos-demo-title">Próximos encontros e inscrições</span>
          }
          description="Prévia de como ficaria a inscrição em eventos: detalhes do encontro, confirmação na hora e contagem de inscritos — tudo com dados fictícios nesta demonstração."
        />
        <p
          role="note"
          className="rounded-lg border border-girassol/60 bg-girassol/10 px-4 py-3 text-sm text-cafe"
        >
          Demonstração: nenhum e-mail será enviado e nenhuma inscrição sai deste
          navegador. O calendário público atual continua na página inicial.
        </p>

        <ul
          className="grid gap-6 md:grid-cols-2"
          aria-label="Eventos de demonstração"
        >
          {demoEvents.map((demoEvent) => (
            <li
              key={demoEvent.id}
              className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-latte/60 bg-areia/40 p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="inline-flex items-center gap-2 font-text text-sm font-medium tracking-wide text-cafe uppercase">
                  <CalendarClock
                    aria-hidden="true"
                    className="size-4 text-girassol"
                  />
                  {formatDemoDate(demoEvent.date)} · {demoEvent.startTime}–
                  {demoEvent.endTime}
                </p>
                <span
                  className={
                    demoEvent.occurrence === "agora"
                      ? "rounded-full bg-espresso px-3 py-1 font-text text-sm font-medium text-linho"
                      : "rounded-full bg-latte/50 px-3 py-1 font-text text-sm font-medium text-espresso"
                  }
                >
                  {occurrenceLabel[demoEvent.occurrence]}
                </span>
              </div>
              <h2 className="font-title text-3xl leading-snug font-medium text-espresso">
                {demoEvent.title}
              </h2>
              <p className="font-text text-cafe">
                Tema: {demoEvent.topic} · {demoEvent.modality} · com{" "}
                {demoEvent.speaker} ({demoEvent.speakerRole})
              </p>
              <p className="text-cafe">{demoEvent.description}</p>
              <p className="text-sm text-cafe">
                {countFor(demoEvent.id)} inscrições (demonstração) · vagas:{" "}
                {demoEvent.capacity}
              </p>
              <div className="mt-auto flex flex-wrap gap-3">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setSelected((current) =>
                      current?.id === demoEvent.id ? null : demoEvent,
                    );
                    setConfirmedFor(null);
                  }}
                  aria-expanded={selected?.id === demoEvent.id}
                >
                  {selected?.id === demoEvent.id
                    ? "Fechar detalhes"
                    : "Ver detalhes e inscrever-se"}
                </Button>
              </div>

              {selected?.id === demoEvent.id && (
                <div className="mt-2 flex flex-col gap-4 border-t border-latte/70 pt-4">
                  {confirmedFor === demoEvent.id ? (
                    <p role="status" className="text-base text-espresso">
                      Inscrição demonstrativa registrada nesta sessão para o
                      evento “{demoEvent.title}”.{" "}
                      <strong>Nenhum e-mail foi enviado</strong> — na plataforma
                      real, a confirmação com o link do encontro chegaria ao seu
                      e-mail.
                    </p>
                  ) : demoEvent.occurrence === "encerrada" ? (
                    <p role="status" className="text-base text-cafe">
                      Este evento já foi encerrado na demonstração; inscrições
                      não estão abertas.
                    </p>
                  ) : (
                    <form
                      className="flex flex-col gap-3"
                      onSubmit={(formEvent) => {
                        formEvent.preventDefault();
                        if (name.trim() === "" || !email.includes("@")) return;
                        setExtraRegistrations((current) => ({
                          ...current,
                          [demoEvent.id]: (current[demoEvent.id] ?? 0) + 1,
                        }));
                        setConfirmedFor(demoEvent.id);
                      }}
                    >
                      <div>
                        <label
                          htmlFor={`nome-${demoEvent.id}`}
                          className="mb-1 block font-text text-sm font-medium text-cafe"
                        >
                          Nome completo
                        </label>
                        <input
                          id={`nome-${demoEvent.id}`}
                          value={name}
                          onChange={(event) => setName(event.target.value)}
                          required
                          autoComplete="name"
                          className={inputClassName}
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`email-${demoEvent.id}`}
                          className="mb-1 block font-text text-sm font-medium text-cafe"
                        >
                          E-mail
                        </label>
                        <input
                          id={`email-${demoEvent.id}`}
                          type="email"
                          value={email}
                          onChange={(event) => setEmail(event.target.value)}
                          required
                          autoComplete="email"
                          className={inputClassName}
                        />
                      </div>
                      <Button type="submit">Inscrever-se (demonstração)</Button>
                    </form>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </Container>
  );
}
