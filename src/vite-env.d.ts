/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Link público de convite da comunidade gratuita. Ver `.env.example`. */
  readonly VITE_COMMUNITY_URL?: string;
  /** Telefone público do WhatsApp da Thaíssa (55 + DDD + número). Ver `.env.example`. */
  readonly VITE_CLIENT_WHATSAPP?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
