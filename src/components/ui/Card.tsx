import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
}

/** Superfície simples sobre fundo claro, com borda fina em Latte. */
export function Card({ children, className = "" }: CardProps) {
  return (
    <div
      className={`rounded-[var(--radius-card)] border border-latte/60 bg-linho p-6 shadow-[0_1px_0_rgba(42,28,21,0.04)] ${className}`.trim()}
    >
      {children}
    </div>
  );
}
