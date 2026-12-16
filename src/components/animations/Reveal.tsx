import type { ReactNode } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";

import { MOTION_EASE } from "./motion";

/**
 * Reveal editorial (Framer Motion 13) — convenções da LP da Grazi:
 * entrada única ao entrar na viewport, fade + deslocamento vertical
 * discreto, easing [0.22, 1, 0.36, 1]. Usar SOMENTE no conteúdo editorial
 * da Landing Page (nunca em feeds, listagens ou no painel administrativo).
 *
 * Com `prefers-reduced-motion`, o conteúdo monta já visível, sem
 * deslocamento, delays ou atrasos de animação.
 */

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Atraso em segundos (ex.: 0.08 para o elemento seguinte ao título). */
  delay?: number;
  /** Deslocamento vertical inicial em px (padrão 24). */
  y?: number;
  /** Fração visível para disparar (0.15–0.35, conforme o tamanho). */
  amount?: number;
}

export function Reveal({
  children,
  className,
  delay = 0,
  y = 24,
  amount = 0.25,
}: RevealProps) {
  const reduceMotion = useReducedMotion();

  const variants: Variants = {
    hidden: reduceMotion ? { opacity: 1 } : { opacity: 0, y },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reduceMotion ? 0 : 0.7,
        delay: reduceMotion ? 0 : delay,
        ease: MOTION_EASE,
      },
    },
  };

  return (
    <motion.div
      className={className}
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount }}
    >
      {children}
    </motion.div>
  );
}
