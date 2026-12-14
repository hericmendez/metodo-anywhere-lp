import type { ReactNode } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";

import { MOTION_EASE } from "./motion";

/**
 * Stagger editorial (Framer Motion 13): revela os filhos em sequência
 * discreta (staggerChildren 0.13s) quando o grupo entra na viewport.
 * Uso restrito ao conteúdo editorial da Landing Page.
 *
 * Com movimento reduzido: sem stagger, sem deslocamento e sem atrasos —
 * os itens montam visíveis imediatamente.
 */

interface StaggerProps {
  children: ReactNode;
  className?: string;
  /** Atraso do primeiro filho, em segundos (padrão 0; máx. recomendado 0.45). */
  delayChildren?: number;
  amount?: number;
}

export function Stagger({
  children,
  className,
  delayChildren = 0,
  amount = 0.2,
}: StaggerProps) {
  const reduceMotion = useReducedMotion();

  const container: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reduceMotion ? 0 : 0.13,
        delayChildren: reduceMotion ? 0 : delayChildren,
      },
    },
  };

  return (
    <motion.div
      className={className}
      variants={container}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount }}
    >
      {children}
    </motion.div>
  );
}

interface StaggerItemProps {
  children: ReactNode;
  className?: string;
  /** Renderiza `<li>` quando o pai é uma lista (padrão: `<div>`). */
  as?: "div" | "li";
}

export function StaggerItem({
  children,
  className,
  as = "div",
}: StaggerItemProps) {
  const reduceMotion = useReducedMotion();

  const item: Variants = {
    hidden: reduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reduceMotion ? 0 : 0.55,
        ease: MOTION_EASE,
      },
    },
  };

  if (as === "li") {
    return (
      <motion.li className={className} variants={item}>
        {children}
      </motion.li>
    );
  }

  return (
    <motion.div className={className} variants={item}>
      {children}
    </motion.div>
  );
}
