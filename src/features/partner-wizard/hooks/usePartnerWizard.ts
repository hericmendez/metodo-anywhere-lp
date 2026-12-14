import { useCallback, useMemo, useState } from "react";
import { z } from "zod";

import { buildWhatsAppUrl, whatsappPhone } from "@/config/env";

import { buildPartnerMessage } from "../lib/whatsapp-message";
import {
  partnerApplicationSchema,
  stepSchemas,
  type PartnerFormValues,
} from "../schemas/partner-wizard.schema";

export const WIZARD_STEP_COUNT = 5;

export const initialValues: PartnerFormValues = {
  fullName: "",
  profession: "",
  specialty: "",
  whatsapp: "",
  email: "",
  professionalLinks: "",
  presentation: "",
  proposedTopics: "",
  relatedExperience: "",
  partnershipInterest: undefined,
  preferredFrequency: "",
  availableDays: [],
  availableTimeRanges: [],
  preferredFormat: undefined,
  communityRulesAcknowledged: false,
  privacyNoticeAccepted: false,
};

export type WizardErrors = Partial<Record<keyof PartnerFormValues, string>>;

function mapIssues(error: z.ZodError): WizardErrors {
  const errors: WizardErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field === "string" && !(field in errors)) {
      errors[field as keyof PartnerFormValues] = issue.message;
    }
  }
  return errors;
}

export function usePartnerWizard() {
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<PartnerFormValues>(initialValues);
  const [errors, setErrors] = useState<WizardErrors>({});

  const update = useCallback(
    <K extends keyof PartnerFormValues>(
      field: K,
      value: PartnerFormValues[K],
    ) => {
      setValues((current) => ({ ...current, [field]: value }));
      setErrors((current) => {
        if (!(field in current)) return current;
        const next = { ...current };
        delete next[field];
        return next;
      });
    },
    [],
  );

  const toggleArrayValue = useCallback(
    (field: "availableDays" | "availableTimeRanges", item: string) => {
      setValues((current) => {
        const list = current[field] as string[];
        const next = list.includes(item)
          ? list.filter((entry) => entry !== item)
          : [...list, item];
        return { ...current, [field]: next };
      });
      setErrors((current) => {
        if (!(field in current)) return current;
        const next = { ...current };
        delete next[field];
        return next;
      });
    },
    [],
  );

  const validateCurrentStep = useCallback((): boolean => {
    if (step >= WIZARD_STEP_COUNT - 1) return true; // revisão valida no envio
    const schema = stepSchemas[step];
    if (!schema) return true;
    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      setErrors(mapIssues(parsed.error));
      return false;
    }
    setErrors({});
    return true;
  }, [step, values]);

  /** Validação do schema completo (etapa final); popula erros e retorna validade. */
  const validateAll = useCallback((): boolean => {
    const parsed = partnerApplicationSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(mapIssues(parsed.error));
      return false;
    }
    setErrors({});
    return true;
  }, [values]);

  const goNext = useCallback(() => {
    if (!validateCurrentStep()) return;
    setStep((current) => Math.min(current + 1, WIZARD_STEP_COUNT - 1));
    setErrors({});
  }, [validateCurrentStep]);

  const goBack = useCallback(() => {
    setStep((current) => Math.max(current - 1, 0));
    setErrors({});
  }, []);

  const goToStep = useCallback((target: number) => {
    setStep(Math.max(0, Math.min(target, WIZARD_STEP_COUNT - 1)));
    setErrors({});
  }, []);

  /** Schema completo — usado na revisão para habilitar a conclusão. */
  const fullValidation = useMemo(() => {
    const parsed = partnerApplicationSchema.safeParse(values);
    return parsed;
  }, [values]);

  const consented =
    values.privacyNoticeAccepted === true &&
    values.communityRulesAcknowledged === true;

  const application = fullValidation.success ? fullValidation.data : null;

  const message = useMemo(() => {
    if (!consented || application === null) return null;
    return buildPartnerMessage(application);
  }, [consented, application]);

  const whatsappUrl = useMemo(() => {
    if (message === null) return null;
    return buildWhatsAppUrl(message);
  }, [message]);

  const phoneConfigured = whatsappPhone.status === "configured";

  return {
    step,
    values,
    errors,
    update,
    toggleArrayValue,
    validateAll,
    goNext,
    goBack,
    goToStep,
    application,
    message,
    whatsappUrl,
    phoneConfigured,
    isFinalStep: step === WIZARD_STEP_COUNT - 1,
  };
}

export type PartnerWizardApi = ReturnType<typeof usePartnerWizard>;
