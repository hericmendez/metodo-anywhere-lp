interface BrandMarkProps {
  /** Nome textual exibido ao lado do placeholder. */
  name: string;
  className?: string;
}

/**
 * Placeholder TEMPORÁRIO do símbolo da marca (Refinamento Visual III).
 *
 * A cliente ainda não forneceu os arquivos oficiais do logotipo
 * (girassol em linha dourada + assinatura — Manual §§04–05). Até lá, o
 * emoji 🌻 ocupa o lugar do símbolo — exceção deliberada e limitada a
 * este componente, nos pontos de identificação (header, footer e painel).
 *
 * Quando os assets oficiais chegarem, basta trocar o `<span>` do emoji
 * pelo arquivo oficial mantendo nome, alinhamento e respiro atuais.
 * Não usar este placeholder como elemento decorativo em outras superfícies.
 */
export function BrandMark({ name, className = "" }: BrandMarkProps) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`.trim()}>
      <span aria-hidden="true" className="text-[1.15em] leading-none">
        🌻
      </span>
      <span>{name}</span>
    </span>
  );
}
