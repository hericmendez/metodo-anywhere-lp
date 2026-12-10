/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Telefone público do WhatsApp (dígitos com código do país). Ver `.env.example`. */
  readonly VITE_WHATSAPP_PHONE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
