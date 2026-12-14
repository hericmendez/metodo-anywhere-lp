import type { ReactNode } from "react";

interface FieldShellProps {
  id: string;
  label: string;
  hint?: string | undefined;
  error?: string | undefined;
  required?: boolean | undefined;
  children: ReactNode;
}

const inputClasses =
  "w-full min-h-12 rounded-lg border border-latte bg-linho px-4 py-3 font-text text-base text-espresso placeholder:text-cafe/60";

export function FieldShell({
  id,
  label,
  hint,
  error,
  required,
  children,
}: FieldShellProps) {
  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        className="font-text text-base font-medium text-espresso"
      >
        {label}
        {required && (
          <>
            {" "}
            <span aria-hidden="true" className="text-cereja">
              *
            </span>
            <span className="sr-only">(obrigatório)</span>
          </>
        )}
      </label>
      {children}
      {hint && error === undefined && (
        <p id={`${id}-hint`} className="text-sm text-cafe">
          {hint}
        </p>
      )}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-sm font-medium text-cereja"
        >
          {error}
        </p>
      )}
    </div>
  );
}

interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | undefined;
  hint?: string;
  required?: boolean;
  type?: string;
  autoComplete?: string;
  inputMode?: "text" | "email" | "tel" | "url";
  maxLength?: number;
}

export function TextField(props: TextFieldProps) {
  const describedBy = [
    props.hint && props.error === undefined ? `${props.id}-hint` : null,
    props.error ? `${props.id}-error` : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <FieldShell
      id={props.id}
      label={props.label}
      hint={props.hint}
      error={props.error}
      required={props.required}
    >
      <input
        id={props.id}
        type={props.type ?? "text"}
        value={props.value}
        onChange={(event) => props.onChange(event.target.value)}
        aria-invalid={props.error ? true : undefined}
        aria-describedby={describedBy || undefined}
        autoComplete={props.autoComplete}
        inputMode={props.inputMode}
        maxLength={props.maxLength}
        className={`${inputClasses} ${props.error ? "border-cereja" : "border-latte"}`}
      />
    </FieldShell>
  );
}

interface TextAreaFieldProps extends Omit<
  TextFieldProps,
  "type" | "inputMode" | "autoComplete"
> {
  rows?: number;
  showCounter?: boolean;
}

export function TextAreaField(props: TextAreaFieldProps) {
  const describedBy = [
    props.hint && props.error === undefined ? `${props.id}-hint` : null,
    props.error ? `${props.id}-error` : null,
    props.showCounter ? `${props.id}-counter` : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <FieldShell
      id={props.id}
      label={props.label}
      hint={props.hint}
      error={props.error}
      required={props.required}
    >
      <textarea
        id={props.id}
        value={props.value}
        rows={props.rows ?? 4}
        onChange={(event) => props.onChange(event.target.value)}
        aria-invalid={props.error ? true : undefined}
        aria-describedby={describedBy || undefined}
        maxLength={props.maxLength}
        className={`${inputClasses} resize-y ${props.error ? "border-cereja" : "border-latte"}`}
      />
      {props.showCounter && props.maxLength !== undefined && (
        <p id={`${props.id}-counter`} className="self-end text-xs text-cafe">
          {props.value.length}/{props.maxLength}
        </p>
      )}
    </FieldShell>
  );
}

interface ChoiceGroupProps {
  legend: string;
  error?: string | undefined;
  children: ReactNode;
}

export function ChoiceGroup({ legend, error, children }: ChoiceGroupProps) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="font-text text-base font-medium text-espresso">
        {legend}{" "}
        <span aria-hidden="true" className="text-cereja">
          *
        </span>
        <span className="sr-only">(obrigatório)</span>
      </legend>
      <div className="flex flex-col gap-2">{children}</div>
      {error && (
        <p role="alert" className="text-sm font-medium text-cereja">
          {error}
        </p>
      )}
    </fieldset>
  );
}

interface ChoiceCardProps {
  name: string;
  value: string;
  label: string;
  description?: string;
  checked: boolean;
  onChange: () => void;
}

export function ChoiceCard({
  name,
  value,
  label,
  description,
  checked,
  onChange,
}: ChoiceCardProps) {
  return (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors ${
        checked
          ? "border-girassol bg-areia/60"
          : "border-latte bg-linho hover:bg-areia/40"
      }`}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        className="mt-1 size-5 shrink-0 accent-espresso"
      />
      <span className="flex flex-col gap-1">
        <span className="font-text text-base font-medium text-espresso">
          {label}
        </span>
        {description && (
          <span className="text-sm text-cafe">{description}</span>
        )}
      </span>
    </label>
  );
}

interface CheckboxChipProps {
  label: string;
  checked: boolean;
  onChange: () => void;
}

export function CheckboxChip({ label, checked, onChange }: CheckboxChipProps) {
  return (
    <label
      className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 font-text text-base transition-colors ${
        checked
          ? "border-espresso bg-espresso text-linho"
          : "border-latte bg-linho text-espresso hover:bg-areia/50"
      }`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="size-5 shrink-0 accent-espresso"
      />
      {label}
    </label>
  );
}
