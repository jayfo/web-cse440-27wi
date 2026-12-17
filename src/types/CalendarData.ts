/**
 * Type for links.
 */
export type LinkHREF = string;

/**
 * Store calendar dates as YYYY-MM-DD strings (e.g., "2023-09-28").
 */
export type CalendarDate = string;

/**
 * Store calendar weeks as a start date (i.e., Sunday) then all relevant dates (i.e., within the week).
 */
export type CalendarWeek = {
  startDate: CalendarDate;
  dates: CalendarDate[];
};

/**
 * One or more dates associated with a calendar item.
 */
export type BaseCalendarItemDate = {
  date: CalendarDate;
};

export type BaseCalendarItemDates =
  | BaseCalendarItemDate
  | {
      dates: CalendarDate[];
    };

/**
 * One or more guests potentially associated with a calendar item.
 */
export type BaseCalendarItemGuests =
  | {}
  | {
      guest: {
        name: string;
        link?: string;
      };
    }
  | {
      guests: {
        name: string;
        link?: string;
      }[];
    };

/**
 * One or more times and locations potentially associated with a calendar item.
 */
export type TimeAndLocation = {
  time: string;
  location: string;
};

/**
 * Times and locations of course sections, keyed by sectionId (e.g., "A", "B").
 */
export type TimeAndLocationSections = {
  [sectionId: string]: TimeAndLocation;
};

export type BaseCalendarItemTimeAndLocations =
  | {}
  | { timeAndLocation: TimeAndLocation }
  | { timeAndLocationSections: TimeAndLocationSections };

/**
 * Calendar item types.
 */

export type AssignmentCalendarItemSubmission =
  | {}
  | {
      submission: "canvas";
      submitCanvasTime: string;
      submitCanvasLink: string;
    };

export type AssignmentCalendarItem = {
  type: "assignment";
  title: string;
  link?: string;
} & BaseCalendarItemDate &
  AssignmentCalendarItemSubmission;

export type AwayCalendarItem = {
  type: "away";
  title: string;
} & BaseCalendarItemDates;

export type EventCalendarItem = {
  type: "event";
  title: string;
  slides?: LinkHREF;
} & BaseCalendarItemDates &
  BaseCalendarItemTimeAndLocations;

export type HolidayCalendarItem = {
  type: "holiday";
  title: string;
} & BaseCalendarItemDates;

export type LectureCalendarItem = {
  type: "lecture";
  title: string;
  slides?: LinkHREF;
} & BaseCalendarItemDates &
  BaseCalendarItemGuests &
  BaseCalendarItemTimeAndLocations;

export type OfficeHourCalendarItem = {
  type: "officeHour";
  title: string;
} & BaseCalendarItemDates &
  BaseCalendarItemTimeAndLocations;

export type StudioCalendarItem = {
  type: "studio";
  title: string;
  slides?: LinkHREF;
} & BaseCalendarItemDates &
  BaseCalendarItemTimeAndLocations;

export type CalendarItem =
  | AssignmentCalendarItem
  | AwayCalendarItem
  | EventCalendarItem
  | HolidayCalendarItem
  | LectureCalendarItem
  | OfficeHourCalendarItem
  | StudioCalendarItem;

export type CourseCalendarData = {
  datesOfInstruction: {
    start: CalendarDate;
    end: CalendarDate;
  };
  timeAndLocationLecture: TimeAndLocation;
  timeAndLocationSections: TimeAndLocationSections;
  holidays: HolidayCalendarItem[];
  lectures: LectureCalendarItem[];
  studios: StudioCalendarItem[];
  events: EventCalendarItem[];
  aways: AwayCalendarItem[];
  officeHours: OfficeHourCalendarItem[];
  assignments: { [key: string]: AssignmentCalendarItem };
};
