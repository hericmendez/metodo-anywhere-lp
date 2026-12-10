import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";

type ButtonVariant = "primary" | "secondary" | "ghost";
type ButtonSize = "md" | "lg";

interface BaseButtonProps {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

interface NativeButtonProps
  extends
    BaseButtonProps,
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> {
  /** Quando definido, renderiza um link do roteador em vez de `<button>`. */
  to?: undefined;
}

interface LinkButtonProps extends BaseButtonProps {
  to: string;
}

export type ButtonProps = NativeButtonProps | LinkButtonProps;

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-espresso text-linho hover:bg-cafe disabled:bg-latte disabled:cursor-not-allowed",
  secondary:
    "bg-transparent text-espresso border border-cafe hover:bg-areia disabled:border-latte disabled:text-cafe disabled:cursor-not-allowed",
  ghost: "bg-transparent text-cafe hover:bg-areia hover:text-espresso",
};

const sizeClasses: Record<ButtonSize, string> = {
  md: "min-h-11 px-5 text-base",
  lg: "min-h-12 px-7 text-lg",
};

const baseClasses =
  "inline-flex items-center justify-center gap-2 rounded-full font-text font-medium tracking-wide transition-colors duration-200";

export function Button(props: ButtonProps) {
  const { children, variant = "primary", size = "md", className = "" } = props;
  const classes =
    `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`.trim();

  if ("to" in props && props.to !== undefined) {
    return (
      <Link to={props.to} className={classes}>
        {children}
      </Link>
    );
  }

  const { to: _to, ...nativeProps } = props as NativeButtonProps;
  return (
    <button
      type={nativeProps.type ?? "button"}
      {...nativeProps}
      className={classes}
    >
      {children}
    </button>
  );
}
