import { Check } from "lucide-react";

import type { PartnerWizardApi } from "../hooks/usePartnerWizard";
import {
  partnershipInterestLabels,
  preferredFormatLabels,
} from "../schemas/partner-wizard.schema";
import {
  CheckboxChip,
  ChoiceCard,
  ChoiceGroup,
  TextAreaField,
  TextField,
} from "./fields";

const DAYS = [
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
  "Domingo",
] as const;
const TIME_RANGES = ["Manhã", "Tarde", "Noite"] as const;

export function StepAbout({ wizard }: { wizard: PartnerWizardApi }) {
  const { values, errors, update } = wizard;
  return (
    <div className="flex flex-col gap-6">
      <TextField
        id="fullName"
        label="Nome completo"
        required
        autoComplete="name"
        value={values.fullName}
        error={errors.fullName}
        onChange={(v) => update("fullName", v)}
        hint="O nome pelo qual você se apresenta profissionalmente."
      />
      <TextField
        id="profession"
        label="Profissão / área"
        required
        value={values.profession}
        error={errors.profession}
        onChange={(v) => update("profession", v)}
        hint="Ex.: RH, vendas, design, atendimento, idiomas."
      />
      <TextField
        id="specialty"
        label="Especialidade"
        required
        value={values.specialty}
        error={errors.specialty}
        onChange={(v) => update("specialty", v)}
        hint="Sua principal área de domínio."
      />
    </div>
  );
}

export function StepContact({ wizard }: { wizard: PartnerWizardApi }) {
  const { values, errors, update } = wizard;
  return (
    <div className="flex flex-col gap-6">
      <TextField
        id="whatsapp"
        label="WhatsApp"
        required
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        value={values.whatsapp}
        error={errors.whatsapp}
        onChange={(v) => update("whatsapp", v)}
        hint="Com DDD. Será incluído na mensagem para a Thaíssa."
      />
      <TextField
        id="email"
        label="E-mail"
        required
        type="email"
        inputMode="email"
        autoComplete="email"
        value={values.email}
        error={errors.email}
        onChange={(v) => update("email", v)}
      />
      <TextAreaField
        id="professionalLinks"
        label="Links profissionais (opcional)"
        rows={3}
        value={values.professionalLinks}
        error={errors.professionalLinks}
        onChange={(v) => update("professionalLinks", v)}
        hint="LinkedIn, Instagram (@usuário), site ou portfólio — um por linha, até 5. Você não precisa ter todos."
      />
    </div>
  );
}

export function StepProposal({ wizard }: { wizard: PartnerWizardApi }) {
  const { values, errors, update } = wizard;
  return (
    <div className="flex flex-col gap-6">
      <TextAreaField
        id="proposedTopics"
        label="Temas que você gostaria de ensinar"
        required
        rows={3}
        maxLength={700}
        value={values.proposedTopics}
        error={errors.proposedTopics}
        onChange={(v) => update("proposedTopics", v)}
        hint="Um tema por linha. Ex.: “Currículo para vagas remotas”, “Entrevistas em inglês”."
      />
      <TextAreaField
        id="presentation"
        label="Apresentação profissional"
        required
        rows={6}
        maxLength={1000}
        showCounter
        value={values.presentation}
        error={errors.presentation}
        onChange={(v) => update("presentation", v)}
        hint="Resumo da sua experiência, atuação atual e relação com os temas propostos (mínimo de 50 caracteres)."
      />
      <TextAreaField
        id="relatedExperience"
        label="Experiência relacionada (opcional)"
        rows={3}
        maxLength={1000}
        value={values.relatedExperience ?? ""}
        error={errors.relatedExperience}
        onChange={(v) => update("relatedExperience", v)}
        hint="Projetos, aulas, palestras ou atuação pertinente — se quiser compartilhar."
      />
    </div>
  );
}

export function StepModel({ wizard }: { wizard: PartnerWizardApi }) {
  const { values, errors, update, toggleArrayValue } = wizard;
  return (
    <div className="flex flex-col gap-8">
      <ChoiceGroup
        legend="Como prefere conversar sobre a parceria?"
        error={errors.partnershipInterest}
      >
        <ChoiceCard
          name="partnershipInterest"
          value="free"
          label={partnershipInterestLabels.free}
          description="Encontro semanal de uma hora com a comunidade; divulgação de redes e contatos na última aula do mês, mediante autorização."
          checked={values.partnershipInterest === "free"}
          onChange={() => update("partnershipInterest", "free")}
        />
        <ChoiceCard
          name="partnershipInterest"
          value="paid"
          label={partnershipInterestLabels.paid}
          description="Horário fixo na grade de encontros, com destaque e co-marketing. Escolher esta opção não é um compromisso comercial — é apenas uma preferência para a conversa."
          checked={values.partnershipInterest === "paid"}
          onChange={() => update("partnershipInterest", "paid")}
        />
        <ChoiceCard
          name="partnershipInterest"
          value="undecided"
          label={partnershipInterestLabels.undecided}
          description="Quero entender os formatos antes de demonstrar preferência."
          checked={values.partnershipInterest === "undecided"}
          onChange={() => update("partnershipInterest", "undecided")}
        />
      </ChoiceGroup>

      <TextField
        id="preferredFrequency"
        label="Frequência desejada"
        required
        value={values.preferredFrequency}
        error={errors.preferredFrequency}
        onChange={(v) => update("preferredFrequency", v)}
        hint="Sua preferência declarada (ex.: “1 vez por semana”) — sem compromisso."
      />

      <ChoiceGroup legend="Dias disponíveis" error={errors.availableDays}>
        <div className="flex flex-wrap gap-2">
          {DAYS.map((day) => (
            <CheckboxChip
              key={day}
              label={day}
              checked={values.availableDays.includes(day)}
              onChange={() => toggleArrayValue("availableDays", day)}
            />
          ))}
        </div>
      </ChoiceGroup>

      <ChoiceGroup
        legend="Faixas de horário"
        error={errors.availableTimeRanges}
      >
        <div className="flex flex-wrap gap-2">
          {TIME_RANGES.map((range) => (
            <CheckboxChip
              key={range}
              label={range}
              checked={values.availableTimeRanges.includes(range)}
              onChange={() => toggleArrayValue("availableTimeRanges", range)}
            />
          ))}
        </div>
      </ChoiceGroup>

      <ChoiceGroup legend="Formato preferido" error={errors.preferredFormat}>
        <div className="flex flex-col gap-2 sm:flex-row">
          {(
            [
              ["online", preferredFormatLabels.online],
              ["in-person", preferredFormatLabels["in-person"]],
              ["both", preferredFormatLabels.both],
            ] as const
          ).map(([value, label]) => (
            <ChoiceCard
              key={value}
              name="preferredFormat"
              value={value}
              label={label}
              checked={values.preferredFormat === value}
              onChange={() => update("preferredFormat", value)}
            />
          ))}
        </div>
      </ChoiceGroup>
    </div>
  );
}

interface ReviewSectionProps {
  title: string;
  onEdit: () => void;
  children: React.ReactNode;
}

function ReviewSection({ title, onEdit, children }: ReviewSectionProps) {
  return (
    <section
      aria-label={title}
      className="rounded-lg border border-latte/70 bg-linho p-5"
    >
      <div className="mb-3 flex items-center justify-between gap-4">
        <h3 className="font-title text-2xl font-medium text-espresso">
          {title}
        </h3>
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex min-h-11 items-center rounded-full border border-cafe px-4 font-text font-medium text-espresso transition-colors hover:bg-areia"
        >
          Editar
        </button>
      </div>
      <dl className="flex flex-col gap-2">{children}</dl>
    </section>
  );
}

function ReviewItem({
  term,
  children,
}: {
  term: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
      <dt className="shrink-0 font-text font-medium text-espresso sm:w-44">
        {term}
      </dt>
      <dd className="text-cafe">{children || "—"}</dd>
    </div>
  );
}

export function StepReview({ wizard }: { wizard: PartnerWizardApi }) {
  const { values, errors, update, goToStep } = wizard;
  return (
    <div className="flex flex-col gap-8">
      <p className="text-lg text-cafe">
        Revise suas informações. Ao concluir, você compartilhará estes dados com
        a Thaíssa pelo WhatsApp, para avaliação da proposta — sem aprovação
        automática, contrato ou compromisso.
      </p>

      <ReviewSection title="Sobre você" onEdit={() => goToStep(0)}>
        <ReviewItem term="Nome completo">{values.fullName}</ReviewItem>
        <ReviewItem term="Profissão/área">{values.profession}</ReviewItem>
        <ReviewItem term="Especialidade">{values.specialty}</ReviewItem>
      </ReviewSection>

      <ReviewSection
        title="Contato e presença profissional"
        onEdit={() => goToStep(1)}
      >
        <ReviewItem term="WhatsApp">{values.whatsapp}</ReviewItem>
        <ReviewItem term="E-mail">{values.email}</ReviewItem>
        <ReviewItem term="Links">
          {values.professionalLinks.trim() ? (
            <span className="whitespace-pre-line">
              {values.professionalLinks}
            </span>
          ) : (
            ""
          )}
        </ReviewItem>
      </ReviewSection>

      <ReviewSection title="Proposta de conteúdo" onEdit={() => goToStep(2)}>
        <ReviewItem term="Temas">
          {values.proposedTopics.trim() ? (
            <span className="whitespace-pre-line">{values.proposedTopics}</span>
          ) : (
            ""
          )}
        </ReviewItem>
        <ReviewItem term="Apresentação">{values.presentation}</ReviewItem>
        <ReviewItem term="Experiência relacionada">
          {values.relatedExperience}
        </ReviewItem>
      </ReviewSection>

      <ReviewSection
        title="Modelo e disponibilidade"
        onEdit={() => goToStep(3)}
      >
        <ReviewItem term="Interesse">
          {values.partnershipInterest
            ? partnershipInterestLabels[values.partnershipInterest]
            : ""}
        </ReviewItem>
        <ReviewItem term="Frequência desejada">
          {values.preferredFrequency}
        </ReviewItem>
        <ReviewItem term="Dias disponíveis">
          {values.availableDays.join(", ")}
        </ReviewItem>
        <ReviewItem term="Horários">
          {values.availableTimeRanges.join(", ")}
        </ReviewItem>
        <ReviewItem term="Formato">
          {values.preferredFormat
            ? preferredFormatLabels[values.preferredFormat]
            : ""}
        </ReviewItem>
      </ReviewSection>

      <div className="flex flex-col gap-5 rounded-lg border border-latte/70 bg-areia/40 p-5">
        <h3 className="font-title text-2xl font-medium text-espresso">
          Antes de encaminhar
        </h3>
        <p className="text-cafe">
          Texto provisório, pendente de aprovação final da Thaíssa: suas
          respostas serão incluídas em uma mensagem de WhatsApp destinada à
          Thaíssa. Você revisará o conteúdo no aplicativo antes de enviar — nada
          é transmitido antes dessa confirmação.
        </p>

        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={values.privacyNoticeAccepted}
            onChange={(event) =>
              update("privacyNoticeAccepted", event.target.checked)
            }
            aria-invalid={errors.privacyNoticeAccepted ? true : undefined}
            aria-describedby={
              errors.privacyNoticeAccepted ? "privacy-error" : undefined
            }
            className="mt-1 size-5 shrink-0 accent-espresso"
          />
          <span className="text-cafe">
            <span className="font-medium text-espresso">
              Autorizo compartilhar as informações preenchidas com a Thaíssa
              pelo WhatsApp
            </span>{" "}
            (texto provisório, pendente de aprovação).
          </span>
        </label>
        {errors.privacyNoticeAccepted && (
          <p
            id="privacy-error"
            role="alert"
            className="text-sm font-medium text-cereja"
          >
            {errors.privacyNoticeAccepted}
          </p>
        )}

        <div className="flex flex-col gap-2">
          <p className="font-text font-medium text-espresso">
            Regras de proteção da comunidade (texto provisório):
          </p>
          <ul className="flex list-disc flex-col gap-1 pl-5 text-cafe">
            <li>
              Não abordar membros no privado sem solicitação prévia do próprio
              aluno.
            </li>
            <li>
              Não extrair contatos para listas externas, grupos próprios ou
              disparos.
            </li>
            <li>
              O uso do nome Thaíssa Ribeiro e da marca Método Anywhere depende
              de aprovação prévia.
            </li>
          </ul>
        </div>

        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={values.communityRulesAcknowledged}
            onChange={(event) =>
              update("communityRulesAcknowledged", event.target.checked)
            }
            aria-invalid={errors.communityRulesAcknowledged ? true : undefined}
            aria-describedby={
              errors.communityRulesAcknowledged ? "rules-error" : undefined
            }
            className="mt-1 size-5 shrink-0 accent-espresso"
          />
          <span className="text-cafe">
            <span className="font-medium text-espresso">
              Li e compreendo as regras de proteção da comunidade acima
            </span>{" "}
            (ciência provisória, pendente de redação final aprovada).
          </span>
        </label>
        {errors.communityRulesAcknowledged && (
          <p
            id="rules-error"
            role="alert"
            className="text-sm font-medium text-cereja"
          >
            {errors.communityRulesAcknowledged}
          </p>
        )}

        <p className="flex items-center gap-2 text-sm text-cafe">
          <Check aria-hidden="true" className="size-4 shrink-0 text-girassol" />
          Esta etapa não aprova parcerias nem reserva horários: apenas organiza
          a sua proposta para avaliação da Thaíssa.
        </p>
      </div>
    </div>
  );
}
