import { describe, expect, it } from "vitest";

import type { PublicEvent } from "../../../../shared/events-contract";
import type { CivilNow } from "./calendar-date";
import { getEventStatus, groupEventsByDate, sortEvents } from "./event-status";

function event(overrides: Partial<PublicEvent>): PublicEvent {
  return {
    id: "evt-1",
    date: "2027-01-15",
    startTime: "19:00",
    endTime: "20:00",
    title: "Encontro",
    topic: "Tema",
    speaker: "Thaíssa Ribeiro",
    modality: "online",
    ...overrides,
  };
}

const nowAt = (
  minutes: number,
  date = { year: 2027, month: 1, day: 15 },
): CivilNow => ({
  date,
  minutes,
  seconds: minutes * 60,
});

describe("estado temporal do evento", () => {
  const target = event({});

  it("classifica evento futuro (hoje antes do início e dias seguintes)", () => {
    expect(getEventStatus(target, nowAt(18 * 60 + 59))).toBe("upcoming");
    expect(
      getEventStatus(target, nowAt(10 * 60, { year: 2027, month: 1, day: 14 })),
    ).toBe("upcoming");
  });

  it("classifica evento em andamento entre início (inclusive) e fim (exclusive)", () => {
    expect(getEventStatus(target, nowAt(19 * 60))).toBe("ongoing");
    expect(getEventStatus(target, nowAt(19 * 60 + 59))).toBe("ongoing");
  });

  it("classifica evento encerrado a partir do fim e em dias passados", () => {
    expect(getEventStatus(target, nowAt(20 * 60))).toBe("ended");
    expect(
      getEventStatus(target, nowAt(9 * 60, { year: 2027, month: 1, day: 16 })),
    ).toBe("ended");
  });
});

describe("ordenação e agrupamento", () => {
  it("ordena por data e horário", () => {
    const sorted = sortEvents([
      event({
        id: "b",
        date: "2027-01-15",
        startTime: "21:00",
        endTime: "22:00",
      }),
      event({
        id: "a",
        date: "2027-01-15",
        startTime: "09:00",
        endTime: "10:00",
      }),
      event({
        id: "c",
        date: "2027-01-14",
        startTime: "23:00",
        endTime: "23:30",
      }),
    ]);
    expect(sorted.map((e) => e.id)).toEqual(["c", "a", "b"]);
  });

  it("agrupa por dia preservando a ordem de horários", () => {
    const grouped = groupEventsByDate([
      event({ id: "2", startTime: "20:00", endTime: "21:00" }),
      event({ id: "1", startTime: "19:00", endTime: "20:00" }),
      event({ id: "3", date: "2027-01-16" }),
    ]);
    expect(grouped.get("2027-01-15")?.map((e) => e.id)).toEqual(["1", "2"]);
    expect(grouped.get("2027-01-16")?.map((e) => e.id)).toEqual(["3"]);
  });
});
