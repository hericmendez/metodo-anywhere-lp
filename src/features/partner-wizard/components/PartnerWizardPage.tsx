import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  MessageCircle,
} from "lucide-react";
import { Link } from "react-router-dom";

import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { routes } from "@/config/site";

import { usePartnerWizard, WIZARD_STEP_COUNT } from "../hooks/usePartnerWizard";
import {
  StepAbout,
  StepContact,
  StepModel,
  StepProposal,
  StepReview,
} from "./steps";

const STEP_TITLES = [
  "Sobre você",
  "Contato e presença profissional",
  "O que você gostaria de ensinar",
  "Modelo de parceria e disponibilidade",
  "Revisão e encaminhamento",
] as const;

type CopyState =
  { status: "idle" } | { status: "copied" } | { status: "failed" };

function WizardProgress({ step }: { step: number }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="font-text text-sm font-medium tracking-wide text-cafe">
        Etapa {step + 1} de {WIZARD_STEP_COUNT} — {STEP_TITLES[step]}
      </p>
      <ol
        aria-label="Progresso do formulário"
        className="flex flex-wrap items-center gap-2"
      >
        {STEP_TITLES.map((title, index) => {
          const isCurrent = index === step;
          const isDone = index < step;
          return (
            <li key={title} className="flex items-center gap-2">
              <span
                aria-current={isCurrent ? "step" : undefined}
                className={`flex size-8 items-center justify-center rounded-full border font-text text-sm font-semibold ${
                  isCurrent
                    ? "border-espresso bg-espresso text-linho"
                    : isDone
                      ? "border-girassol bg-girassol/25 text-espresso"
                      : "border-latte text-cafe"
                }`}
              >
                {isDone ? (
                  <Check aria-hidden="true" className="size-4" />
                ) : (
                  index + 1
                )}
                <span className="sr-only">
                  {isCurrent ? `etapa atual: ${title}` : title}
                </span>
              </span>
              {index < WIZARD_STEP_COUNT - 1 && (
                <span aria-hidden="true" className="h-px w-4 bg-latte sm:w-8" />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function PartnerWizardPage() {
  const wizard = usePartnerWizard();
  const { step, values, isFinalStep } = wizard;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [copyState, setCopyState] = useState<CopyState>({ status: "idle" });

  // A cada troca de etapa, o foco vai ao título — previsível, sem roubar contexto.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  const resetCopyFeedback = () => setCopyState({ status: "idle" });

  const handleContinue = () => {
    if (isFinalStep) {
      // Validação completa antes de qualquer geração de mensagem/link.
      wizard.validateAll();
      return;
    }
    resetCopyFeedback();
    wizard.goNext();
  };

  const handleCopy = async () => {
    if (wizard.message === null) return;
    try {
      if (!navigator.clipboard?.writeText)
        throw new Error("Clipboard indisponível");
      await navigator.clipboard.writeText(wizard.message);
      setCopyState({ status: "copied" });
    } catch {
      setCopyState({ status: "failed" });
    }
  };

  const consentComplete =
    values.privacyNoticeAccepted && values.communityRulesAcknowledged;
  const canSend = consentComplete && wizard.application !== null;

  return (
    <Container>
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 py-12 sm:py-16">
        <div className="flex flex-col gap-3">
          <Link
            to={routes.home}
            className="inline-flex min-h-11 w-fit items-center gap-2 font-text font-medium text-cafe transition-colors hover:text-espresso"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Voltar para a página inicial
          </Link>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="font-title text-4xl leading-tight font-medium text-espresso outline-none sm:text-5xl"
          >
            Seja parceiro
          </h1>
          <p className="max-w-2xl text-lg text-cafe">
            Conte quem você é e o que gostaria de ensinar à comunidade. Ao
            final, as informações viram uma mensagem organizada para a Thaíssa
            avaliar — você revisa e envia pelo WhatsApp.
          </p>
        </div>

        <WizardProgress step={step} />

        <h2 className="sr-only">{STEP_TITLES[step]}</h2>

        <form
          noValidate
          onSubmit={(event) => event.preventDefault()}
          aria-describedby={undefined}
        >
          <fieldset className="m-0 flex flex-col gap-8 border-0 p-0">
            <legend className="sr-only">{STEP_TITLES[step]}</legend>

            {step === 0 && <StepAbout wizard={wizard} />}
            {step === 1 && <StepContact wizard={wizard} />}
            {step === 2 && <StepProposal wizard={wizard} />}
            {step === 3 && <StepModel wizard={wizard} />}
            {step === 4 && <StepReview wizard={wizard} />}

            <div className="flex flex-col gap-4 border-t border-latte/70 pt-6">
              {!isFinalStep && (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  {step > 0 ? (
                    <Button
                      variant="secondary"
                      onClick={() => {
                        resetCopyFeedback();
                        wizard.goBack();
                      }}
                    >
                      <ArrowLeft aria-hidden="true" className="size-4" />
                      Voltar
                    </Button>
                  ) : (
                    <span />
                  )}
                  <Button type="button" onClick={handleContinue}>
                    Continuar
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </Button>
                </div>
              )}

              {isFinalStep && (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <Button
                      variant="secondary"
                      onClick={() => {
                        resetCopyFeedback();
                        wizard.goBack();
                      }}
                    >
                      <ArrowLeft aria-hidden="true" className="size-4" />
                      Voltar
                    </Button>

                    <div className="flex flex-wrap items-center gap-3">
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={handleCopy}
                        disabled={!canSend}
                        aria-describedby="copy-feedback"
                      >
                        <Copy aria-hidden="true" className="size-4" />
                        Copiar mensagem
                      </Button>

                      {wizard.phoneConfigured && wizard.whatsappUrl !== null ? (
                        <a
                          href={wizard.whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-disabled={!canSend}
                          onClick={(event) => {
                            if (!canSend) {
                              event.preventDefault();
                              wizard.validateAll();
                            }
                          }}
                          className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 font-text text-lg font-medium transition-colors ${
                            canSend
                              ? "bg-espresso text-linho hover:bg-cafe"
                              : "cursor-not-allowed bg-latte text-espresso/60"
                          }`}
                        >
                          <MessageCircle
                            aria-hidden="true"
                            className="size-5"
                          />
                          Enviar pelo WhatsApp
                        </a>
                      ) : (
                        <Button
                          type="button"
                          aria-disabled={!canSend}
                          onClick={() => {
                            if (!canSend) wizard.validateAll();
                          }}
                        >
                          <MessageCircle
                            aria-hidden="true"
                            className="size-5"
                          />
                          Enviar pelo WhatsApp
                        </Button>
                      )}
                    </div>
                  </div>

                  {!wizard.phoneConfigured && (
                    <p className="text-sm text-cafe" role="note">
                      O canal de envio pelo WhatsApp ainda não está disponível
                      nesta fase. Você pode copiar a mensagem acima e
                      compartilhá-la quando o canal for publicado.
                    </p>
                  )}

                  <p
                    id="copy-feedback"
                    aria-live="polite"
                    className="min-h-6 text-sm"
                  >
                    {copyState.status === "copied" && (
                      <span className="font-medium text-espresso">
                        Mensagem copiada. Cole no WhatsApp e envie quando
                        quiser.
                      </span>
                    )}
                    {copyState.status === "failed" && (
                      <span className="font-medium text-cereja">
                        Não foi possível copiar automaticamente. Selecione o
                        texto da revisão e copie manualmente.
                      </span>
                    )}
                  </p>
                </div>
              )}
            </div>
          </fieldset>
        </form>
      </div>
    </Container>
  );
}
