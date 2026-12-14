import { MessageCircle } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { site } from "@/config/site";

interface CommunityCtaProps {
  size?: "md" | "lg";
  variant?: "primary" | "gold" | "secondary";
  noteId?: string;
}

/**
 * CTA principal para a comunidade gratuita.
 *
 * O link oficial do convite ainda não foi confirmado (`site.communityUrl`),
 * portanto o botão é renderizado desabilitado, com explicação discreta —
 * nunca para um endereço fictício. Assim que o link for confirmado em
 * `src/config/site.ts`, o CTA passa a ser um link externo real.
 */
export function CommunityCta({
  size = "lg",
  variant = "primary",
  noteId,
}: CommunityCtaProps) {
  const communityUrl = site.communityUrl;

  if (communityUrl !== null && communityUrl.trim() !== "") {
    return (
      <Button
        href={communityUrl}
        size={size}
        variant={variant}
        aria-describedby={noteId}
      >
        <MessageCircle aria-hidden="true" className="size-5" />
        Entrar gratuitamente na comunidade
      </Button>
    );
  }

  return (
    <span className="inline-flex flex-col gap-2">
      <Button
        type="button"
        size={size}
        variant={variant}
        disabled
        aria-describedby={noteId}
      >
        <MessageCircle aria-hidden="true" className="size-5" />
        Entrar gratuitamente na comunidade
      </Button>
      <span
        id={noteId}
        className={`text-sm ${variant === "gold" ? "text-linho/85" : "text-cafe"}`}
      >
        O link oficial da comunidade será publicado aqui assim que for
        confirmado.
      </span>
    </span>
  );
}
