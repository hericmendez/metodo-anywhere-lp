import type { ReactNode } from "react";

interface ContainerProps {
  children: ReactNode;
  className?: string;
}

/** Limita a largura do conteúdo e garante respiro lateral, inclusive no mobile. */
export function Container({ children, className = "" }: ContainerProps) {
  return (
    <div
      className={`mx-auto w-full max-w-6xl px-5 sm:px-8 ${className}`.trim()}
    >
      {children}
    </div>
  );
}
