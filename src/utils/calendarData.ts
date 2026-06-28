import {
  AssignmentCalendarItem,
  AwayCalendarItem,
  CalendarDate,
  CalendarItem,
  CalendarWeek,
  CourseCalendarData,
  EventCalendarItem,
  HolidayCalendarItem,
  LectureCalendarItem,
  OfficeHourCalendarItem,
  StudioCalendarItem,
} from "@/types/CalendarData";
import { parseCalendarDate } from "@/utils/calendarDate";
import {
  clamp as clampDate,
  eachDayOfInterval,
  eachWeekOfInterval,
  endOfWeek,
  format as datefnsFormat,
} from "date-fns";

// --- Calendar Item Filters ---

export function filterAssignmentCalendarItems(
  calendarItems: CalendarItem[],
): AssignmentCalendarItem[] {
  return calendarItems.filter(
    (item: CalendarItem): boolean => item.type === "assignment",
  ) as AssignmentCalendarItem[];
}

export function filterAwayCalendarItems(
  calendarItems: CalendarItem[],
): AwayCalendarItem[] {
  return calendarItems.filter(
    (item: CalendarItem): boolean => item.type === "away",
  ) as AwayCalendarItem[];
}

export function filterEventCalendarItems(
  calendarItems: CalendarItem[],
): EventCalendarItem[] {
  return calendarItems.filter(
    (item: CalendarItem): boolean => item.type === "event",
  ) as EventCalendarItem[];
}

export function filterHolidayCalendarItems(
  calendarItems: CalendarItem[],
): HolidayCalendarItem[] {
  return calendarItems.filter(
    (item: CalendarItem): boolean => item.type === "holiday",
  ) as HolidayCalendarItem[];
}

export function filterLectureCalendarItems(
  calendarItems: CalendarItem[],
): LectureCalendarItem[] {
  return calendarItems.filter(
    (item: CalendarItem): boolean => item.type === "lecture",
  ) as LectureCalendarItem[];
}

export function filterOfficeHourCalendarItems(
  calendarItems: CalendarItem[],
): OfficeHourCalendarItem[] {
  return calendarItems.filter(
    (item: CalendarItem): boolean => item.type === "officeHour",
  ) as OfficeHourCalendarItem[];
}

export function filterStudioCalendarItems(
  calendarItems: CalendarItem[],
): StudioCalendarItem[] {
  return calendarItems.filter(
    (item: CalendarItem): boolean => item.type === "studio",
  ) as StudioCalendarItem[];
}

// --- Calendar Data Queries ---

export function calendarDates(calendarData: CourseCalendarData): CalendarDate[] {
  return eachDayOfInterval({
    start: parseCalendarDate(calendarData.datesOfInstruction.start),
    end: parseCalendarDate(calendarData.datesOfInstruction.end),
  }).map((dateCurrent: Date): CalendarDate => {
    return datefnsFormat(dateCurrent, "yyyy-MM-dd");
  });
}

export function calendarWeeks(calendarData: CourseCalendarData): CalendarWeek[] {
  return eachWeekOfInterval({
    start: parseCalendarDate(calendarData.datesOfInstruction.start),
    end: parseCalendarDate(calendarData.datesOfInstruction.end),
  }).map((weekCurrent: Date): CalendarWeek => {
    return {
      startDate: datefnsFormat(weekCurrent, "yyyy-MM-dd"),
      dates: eachDayOfInterval({
        start: clampDate(weekCurrent, {
          start: parseCalendarDate(calendarData.datesOfInstruction.start),
          end: parseCalendarDate(calendarData.datesOfInstruction.end),
        }),
        end: clampDate(endOfWeek(weekCurrent), {
          start: parseCalendarDate(calendarData.datesOfInstruction.start),
          end: parseCalendarDate(calendarData.datesOfInstruction.end),
        }),
      }).map((dateCurrent): CalendarDate => {
        return datefnsFormat(dateCurrent, "yyyy-MM-dd");
      }),
    };
  });
}

export function calendarItems(calendarData: CourseCalendarData): CalendarItem[] {
  return [
    ...Object.values(calendarData.assignments),
    ...calendarData.aways,
    ...calendarData.events,
    ...calendarData.holidays,
    ...calendarData.lectures,
    ...calendarData.officeHours,
    ...calendarData.studios,
  ];
}

export function calendarItemsForDate(
  calendarData: CourseCalendarData,
  calendarDate: CalendarDate,
): CalendarItem[] {
  return calendarItems(calendarData).filter(
    (calendarItemCurrent: CalendarItem): boolean => {
      if ("date" in calendarItemCurrent) {
        return calendarDate === calendarItemCurrent.date;
      } else {
        return calendarItemCurrent.dates.includes(calendarDate);
      }
    },
  );
}
