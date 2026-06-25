import { isBefore, isAfter, isEqual, parseISO } from "date-fns";

import {
  calendarData,
  calendarItems,
  parseCalendarDate,
} from "@/data/CalendarData";
import { AssignmentCalendarItem, CalendarItem } from "@/types/CalendarData";

// Extract all date strings from a calendar item (handles both `date` and `dates`).
function datesOf(item: CalendarItem): string[] {
  if ("date" in item) return [item.date];
  if ("dates" in item) return item.dates;
  return [];
}

const instructionStart = parseISO(calendarData.datesOfInstruction.start);
const instructionEnd = parseISO(calendarData.datesOfInstruction.end);

describe("parseCalendarDate", () => {
  it("parses a yyyy-MM-dd string as local midnight", () => {
    const result = parseCalendarDate("2025-09-24");
    expect(result.getFullYear()).toBe(2025);
    expect(result.getMonth()).toBe(8);
    expect(result.getDate()).toBe(24);
  });

  it("throws for an invalid calendar date", () => {
    expect(() => parseCalendarDate("2025-02-30")).toThrow(
      "Invalid date: 2025-02-30",
    );
  });

  it("throws for a malformed date string", () => {
    expect(() => parseCalendarDate("not-a-date")).toThrow(
      "Invalid date: not-a-date",
    );
  });
});

describe("CalendarData datesOfInstruction", () => {
  it("start date is a valid date", () => {
    expect(() =>
      parseCalendarDate(calendarData.datesOfInstruction.start),
    ).not.toThrow();
  });

  it("end date is a valid date", () => {
    expect(() =>
      parseCalendarDate(calendarData.datesOfInstruction.end),
    ).not.toThrow();
  });

  it("start is before end", () => {
    expect(isBefore(instructionStart, instructionEnd)).toBe(true);
  });
});

describe("CalendarData items", () => {
  it("all dates are valid", () => {
    const invalid: string[] = [];
    for (const item of calendarItems()) {
      for (const d of datesOf(item)) {
        try {
          parseCalendarDate(d);
        } catch {
          invalid.push(`${item.type} "${item.title}": ${d}`);
        }
      }
    }
    expect(invalid).toEqual([]);
  });

  it("all dates fall within the instruction period", () => {
    const outside: string[] = [];
    for (const item of calendarItems()) {
      for (const d of datesOf(item)) {
        const parsed = parseISO(d);
        if (isBefore(parsed, instructionStart) || isAfter(parsed, instructionEnd)) {
          outside.push(`${item.type} "${item.title}": ${d}`);
        }
      }
    }
    expect(outside).toEqual([]);
  });
});

describe("CalendarData lectures", () => {
  it("no two lectures share the same date", () => {
    const seen = new Set<string>();
    const duplicates: string[] = [];
    for (const lecture of calendarData.lectures) {
      for (const d of datesOf(lecture)) {
        if (seen.has(d)) {
          duplicates.push(`"${lecture.title}": ${d}`);
        }
        seen.add(d);
      }
    }
    expect(duplicates).toEqual([]);
  });
});

describe("CalendarData assignments", () => {
  const assignments = Object.values(
    calendarData.assignments,
  ) as AssignmentCalendarItem[];

  it("all assignment titles are unique", () => {
    const titles = assignments.map((a) => a.title);
    const duplicates = titles.filter((t, i) => titles.indexOf(t) !== i);
    expect(duplicates).toEqual([]);
  });

});
