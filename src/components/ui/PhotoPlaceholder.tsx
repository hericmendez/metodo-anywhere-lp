import { ImageIcon } from "lucide-react";

interface PhotoPlaceholderProps {
  /** Descrição interna do espaço reservado (não é texto público de marketing). */
  label: string;
  /** Proporção do enquadramento previsto para a fotografia oficial. */
  aspect?: "portrait" | "landscape";
  /** Formato editorial: retrato em arco (janela) ou retangular suave. */
  shape?: "arch" | "soft";
  className?: string;
}

/**
 * Espaço reservado deliberado para fotografia oficial ainda não fornecida.
 * Quando o arquivo real estiver disponível, substitua este componente por
 * uma imagem otimizada mantendo a mesma proporção — nenhuma pessoa genérica
 * deve ser usada como representação da Thaíssa.
 */
export function PhotoPlaceholder({
  label,
  aspect = "portrait",
  shape = "arch",
  className = "",
}: PhotoPlaceholderProps) {
  const aspectClass = aspect === "portrait" ? "aspect-[4/5]" : "aspect-[4/3]";
  const shapeClass =
    shape === "arch"
      ? "rounded-t-[999px] rounded-b-[var(--radius-card)]"
      : "rounded-[var(--radius-card)]";

  return (
    <figure
      role="img"
      aria-label={`Espaço reservado para fotografia oficial: ${label}`}
      className={`relative flex ${aspectClass} w-full items-end justify-center overflow-hidden border border-latte/70 bg-areia ${shapeClass} ${className}`.trim()}
    >
      {/* Arco interno delicado, ecoando o elemento gráfico da marca */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-3 border border-girassol/50 ${shape === "arch" ? "rounded-t-[999px] rounded-b-[calc(var(--radius-card)-4px)]" : "rounded-[calc(var(--radius-card)-4px)]"}`}
      />
      <span className="relative flex flex-col items-center gap-2 px-6 pb-8 text-center">
        <ImageIcon
          aria-hidden="true"
          className="size-7 text-cafe"
          strokeWidth={1.5}
        />
        <span className="font-text text-sm font-medium tracking-wide text-cafe">
          {label}
        </span>
        <span className="text-xs tracking-wide text-cafe/80">
          Fotografia oficial será inserida quando o material for fornecido
        </span>
      </span>
    </figure>
  );
}
