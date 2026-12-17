import { parseCalendarDate } from "@/utils/calendarDate";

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
