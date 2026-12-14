import { describe, expect, it } from "vitest";

import {
  addDays,
  buildGrid,
  compareCivil,
  daysFromCivil,
  diffDays,
  formatCivil,
  generateWindow,
  parseCivil,
  todayCivil,
  weekdayMondayFirst,
  type CivilDate,
} from "./calendar-date";

const civil = (year: number, month: number, day: number): CivilDate => ({
  year,
  month,
  day,
});

describe("datas civis", () => {
  it("começa a semana na segunda-feira", () => {
    // 2027-01-04 é uma segunda-feira; 2027-01-03 é domingo.
    expect(weekdayMondayFirst(civil(2027, 1, 4))).toBe(0);
    expect(weekdayMondayFirst(civil(2027, 1, 3))).toBe(6);
    expect(weekdayMondayFirst(civil(1970, 1, 1))).toBe(3); // quinta-feira
  });

  it("gera exatamente 30 dias ativos inclusivos", () => {
    const window = generateWindow(civil(2027, 1, 15), 30);
    expect(window).toHaveLength(30);
    expect(formatCivil(window[0] as CivilDate)).toBe("2027-01-15");
    expect(formatCivil(window[29] as CivilDate)).toBe("2027-02-13");
    expect(diffDays(window[0] as CivilDate, window[29] as CivilDate)).toBe(29);
  });

  it("atravessa a virada de mês e de ano", () => {
    expect(formatCivil(addDays(civil(2027, 1, 31), 1))).toBe("2027-02-01");
    expect(formatCivil(addDays(civil(2026, 12, 31), 1))).toBe("2027-01-01");
    const window = generateWindow(civil(2026, 12, 20), 30);
    expect(formatCivil(window[29] as CivilDate)).toBe("2027-01-18");
  });

  it("trata fevereiro bissexto e não bissexto", () => {
    expect(formatCivil(addDays(civil(2028, 2, 28), 1))).toBe("2028-02-29");
    expect(formatCivil(addDays(civil(2028, 2, 29), 1))).toBe("2028-03-01");
    expect(formatCivil(addDays(civil(2027, 2, 28), 1))).toBe("2027-03-01");
    expect(parseCivil("2027-02-29")).toBeNull();
    expect(parseCivil("2028-02-29")).not.toBeNull();
    expect(parseCivil("2027-02-30")).toBeNull();
  });

  it("compara datas civis sem depender de fuso", () => {
    expect(compareCivil(civil(2027, 1, 1), civil(2027, 1, 2))).toBeLessThan(0);
    expect(compareCivil(civil(2027, 1, 2), civil(2027, 1, 2))).toBe(0);
    expect(
      daysFromCivil(civil(1970, 1, 2)) - daysFromCivil(civil(1970, 1, 1)),
    ).toBe(1);
  });

  it("obtém 'hoje' em America/Sao_Paulo independente do fuso do dispositivo", () => {
    // 2027-01-15T01:30Z ainda é 2027-01-14 22:30 em São Paulo (UTC-3).
    expect(todayCivil(new Date("2027-01-15T01:30:00.000Z"))).toEqual(
      civil(2027, 1, 14),
    );
    // 2027-01-15T03:30Z já é 2027-01-15 00:30 em São Paulo.
    expect(todayCivil(new Date("2027-01-15T03:30:00.000Z"))).toEqual(
      civil(2027, 1, 15),
    );
    // Meio-dia UTC é o mesmo dia civil em São Paulo.
    expect(todayCivil(new Date("2027-06-10T12:00:00.000Z"))).toEqual(
      civil(2027, 6, 10),
    );
  });
});

describe("grade visual", () => {
  function activeCount(rows: ReturnType<typeof buildGrid>): number {
    return rows.flat().filter((cell) => cell.kind === "day").length;
  }

  it("alinhamento com mês começando no domingo ocupa 6 linhas na pior janela", () => {
    // Janela começando em domingo (2027-01-03): 6 brancos + 30 dias = 36 → 6 linhas.
    const rows = buildGrid(generateWindow(civil(2027, 1, 3), 30));
    expect(rows.length).toBeLessThanOrEqual(6);
    expect(activeCount(rows)).toBe(30);
    expect(rows[0]?.[0]?.kind).toBe("blank");
    expect(rows[0]?.[6]?.kind).toBe("day");
  });

  it("janela começando na segunda-feira não tem brancos iniciais", () => {
    const rows = buildGrid(generateWindow(civil(2027, 1, 4), 30));
    expect(rows[0]?.[0]?.kind).toBe("day");
    expect(activeCount(rows)).toBe(30);
    expect(rows.length).toBeLessThanOrEqual(6);
  });

  it("toda linha tem exatamente 7 colunas", () => {
    const rows = buildGrid(generateWindow(civil(2027, 2, 10), 30));
    for (const row of rows) expect(row).toHaveLength(7);
  });
});
