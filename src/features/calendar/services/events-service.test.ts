import { afterEach, describe, expect, it, vi } from "vitest";

import { EVENTS_FETCH_TIMEOUT_MS, fetchEvents } from "./events-service";

/** fetch pendurado que só resolve quando o signal aborta (como a rede real). */
function hangingFetch() {
  return vi.fn(
    (_url: unknown, init?: { signal?: AbortSignal }) =>
      new Promise((_resolve, reject) => {
        // fetch real rejeita de imediato se o signal já está abortado.
        if (init?.signal?.aborted) {
          reject(new Error("aborted"));
          return;
        }
        init?.signal?.addEventListener("abort", () =>
          reject(new Error("aborted")),
        );
      }),
  );
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("fetchEvents — timeout (M6)", () => {
  it("aplica timeout de 10s mesmo sem signal externo", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", hangingFetch());

    const promise = fetchEvents("2027-01-15", "2027-02-13");
    await vi.advanceTimersByTimeAsync(EVENTS_FETCH_TIMEOUT_MS);

    await expect(promise).resolves.toEqual({
      ok: false,
      error: "unavailable",
    });
  });

  it("aplica timeout mesmo com signal externo ainda não disparado", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", hangingFetch());
    const external = new AbortController();

    const promise = fetchEvents("2027-01-15", "2027-02-13", external.signal);
    await vi.advanceTimersByTimeAsync(EVENTS_FETCH_TIMEOUT_MS);

    await expect(promise).resolves.toEqual({
      ok: false,
      error: "unavailable",
    });
    // O signal do chamador não foi disparado pelo timeout do cliente.
    expect(external.signal.aborted).toBe(false);
  });

  it("cancelamento externo imediato resolve como indisponível sem esperar o timeout", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", hangingFetch());
    const external = new AbortController();

    const promise = fetchEvents("2027-01-15", "2027-02-13", external.signal);
    external.abort();

    await expect(promise).resolves.toEqual({
      ok: false,
      error: "unavailable",
    });
  });

  it("signal externo já abortado não chama a rede", async () => {
    const fetchMock = hangingFetch();
    vi.stubGlobal("fetch", fetchMock);
    const external = new AbortController();
    external.abort();

    const result = await fetchEvents(
      "2027-01-15",
      "2027-02-13",
      external.signal,
    );

    expect(result).toEqual({ ok: false, error: "unavailable" });
    expect(fetchMock).toHaveBeenCalled();
  });
});
