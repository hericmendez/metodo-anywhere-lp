import { useCallback, useState } from "react";

/**
 * Autenticação MOCKADA da demo administrativa — sem backend e sem qualquer
 * valor de segurança. Existe apenas para demonstrar o fluxo de telas
 * (login → painel → logout) na apresentação à cliente.
 *
 * - As credenciais de demonstração são verificadas localmente no código.
 * - A senha NUNCA é persistida: no `localStorage` fica somente o indicador
 *   fictício de sessão abaixo (sem dados pessoais, sem token com valor).
 * - Não apresentar esta solução como autenticação real.
 */

export const DEMO_ADMIN_CREDENTIALS = {
  username: "admin",
  password: "admin",
} as const;

/** Indicador fictício de sessão (valor sem significado de segurança). */
const SESSION_STORAGE_KEY = "metodo-anywhere:demo-admin-session";
const SESSION_VALUE = "demo-session";

function readSessionFlag(): boolean {
  try {
    return window.localStorage.getItem(SESSION_STORAGE_KEY) === SESSION_VALUE;
  } catch {
    return false;
  }
}

function writeSessionFlag(): void {
  try {
    window.localStorage.setItem(SESSION_STORAGE_KEY, SESSION_VALUE);
  } catch {
    // localStorage indisponível: a sessão vale apenas em memória.
  }
}

function clearSessionFlag(): void {
  try {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Nada a limpar se o armazenamento estiver indisponível.
  }
}

/** Confere as credenciais de demonstração (comparação local, sem rede). */
export function checkDemoAdminCredentials(
  username: string,
  password: string,
): boolean {
  return (
    username.trim() === DEMO_ADMIN_CREDENTIALS.username &&
    password === DEMO_ADMIN_CREDENTIALS.password
  );
}

export interface DemoAdminSession {
  isAuthenticated: boolean;
  login: (username: string, password: string) => boolean;
  logout: () => void;
}

/** Estado de sessão mockada do painel (persistido só como indicador). */
export function useDemoAdminSession(): DemoAdminSession {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    readSessionFlag(),
  );

  const login = useCallback((username: string, password: string): boolean => {
    if (!checkDemoAdminCredentials(username, password)) return false;
    writeSessionFlag();
    setIsAuthenticated(true);
    return true;
  }, []);

  const logout = useCallback(() => {
    clearSessionFlag();
    setIsAuthenticated(false);
  }, []);

  return { isAuthenticated, login, logout };
}
