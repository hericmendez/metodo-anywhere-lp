import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useEventsCalendar } from "./useEventsCalendar";

const loadEventsMock = vi.hoisted(() => vi.fn());

vi.mock("../services/events-service", () => ({
  loadEvents: (...args: unknown[]) => loadEventsMock(...args),
}));

beforeEach(() => {
  vi.useFakeTimers();
  // 2027-01-15T15:00:00Z = 12:00 em America/Sao_Paulo.
  vi.setSystemTime(new Date("2027-01-15T15:00:00.000Z"));
  loadEventsMock.mockReset();
  loadEventsMock.mockImplementation(() => ({
    ok: true,
    data: { events: [], timeZone: "America/Sao_Paulo" },
  }));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("useEventsCalendar — virada do dia civil (M3)", () => {
  it("mantém a janela enquanto o dia civil não muda (sem recarregar)", async () => {
    renderHook(() => useEventsCalendar());
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(loadEventsMock).toHaveBeenCalledTimes(1);
    expect(loadEventsMock.mock.calls[0]?.[0]).toBe("2027-01-15");

    // Vários minutos passam no mesmo dia civil: nenhuma nova carga.
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5 * 60_000);
    });
    expect(loadEventsMock).toHaveBeenCalledTimes(1);
  });

  it("recalcula a janela e carrega de novo quando o tick detecta a virada do dia", async () => {
    const { result } = renderHook(() => useEventsCalendar());
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(result.current.window[0]).toMatchObject({
      year: 2027,
      month: 1,
      day: 15,
    });

    // Avança para o dia seguinte (12:00 SP) e dispara o tick de 60s.
    vi.setSystemTime(new Date("2027-01-16T15:00:00.000Z"));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(60_000);
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(result.current.window[0]).toMatchObject({
      year: 2027,
      month: 1,
      day: 16,
    });
    expect(loadEventsMock).toHaveBeenCalledTimes(2);
    expect(loadEventsMock.mock.calls[1]?.[0]).toBe("2027-01-16");
  });

  it("detecta a virada do dia no retorno à aba (visibilitychange) sem duplicar cargas", async () => {
    renderHook(() => useEventsCalendar());
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(loadEventsMock).toHaveBeenCalledTimes(1);

    vi.setSystemTime(new Date("2027-01-16T15:00:00.000Z"));
    await act(async () => {
      document.dispatchEvent(new Event("visibilitychange"));
      document.dispatchEvent(new Event("visibilitychange"));
      await vi.advanceTimersByTimeAsync(60_000);
    });

    expect(loadEventsMock).toHaveBeenCalledTimes(2);
    expect(loadEventsMock.mock.calls[1]?.[0]).toBe("2027-01-16");
  });
});
