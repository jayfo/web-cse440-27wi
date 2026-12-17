import { SiteLinks } from "@/data/SiteLinks";
import {
  CourseCalendarData,
  TimeAndLocation,
  TimeAndLocationSections,
} from "@/types/CalendarData";
import { verifyCalendarDate } from "@/utils/calendarDate";

const TIME_AND_LOCATION_LECTURE: TimeAndLocation = {
  time: "10:00 to 11:20",
  location: "CSE2 G10",
};

const TIME_AND_LOCATION_SECTIONS: TimeAndLocationSections = {
  A: {
    time: "11:30 to 12:20",
    location: "ECE 031",
  },
  B: {
    time: "1:30 to 2:20",
    location: "MGH 242",
  },
};

const TIME_AND_LOCATION_EXAM_QA: TimeAndLocation = {
  time: "4:00 to 5:00",
  location: "CSE 503 and Zoom",
};

const TIME_AND_LOCATION_POSTER_SESSION: TimeAndLocation = {
  time: TIME_AND_LOCATION_LECTURE.time,
  location: "CSE Atrium",
};

// const TIME_AND_LOCATION_OFFICE_HOUR_KAT: TimeAndLocation = {
//   time: "3:00 to 4:00",
//   location: "CSE2 151",
// };

// const TIME_AND_LOCATION_OFFICE_HOUR_MIRIAM: TimeAndLocation = {
//   time: "12:00 to 1:00",
//   location: "CSE 5th Floor Breakout",
// };

export const calendarData: CourseCalendarData = {
  datesOfInstruction: {
    start: verifyCalendarDate("2027-01-04", "Mon"),
    end: verifyCalendarDate("2027-03-12", "Fri"),
  },

  timeAndLocationLecture: TIME_AND_LOCATION_LECTURE,
  timeAndLocationSections: TIME_AND_LOCATION_SECTIONS,

  holidays: [
    {
      type: "holiday",
      title: "Martin Luther King Jr. Day",
      date: verifyCalendarDate("2027-01-18", "Mon"),
    },
    {
      type: "holiday",
      title: "Presidents Day",
      date: verifyCalendarDate("2027-02-15", "Mon"),
    },
  ],

  lectures: [
    {
      type: "lecture",
      date: verifyCalendarDate("2027-01-05", "Tue"),
      timeAndLocation: TIME_AND_LOCATION_LECTURE,
      // title: "Introduction and Overview",
      title: "Lecture: TBD",
    },
    //
    // Studio Lecture
    //
    {
      type: "lecture",
      date: verifyCalendarDate("2027-01-07", "Thu"),
      timeAndLocation: TIME_AND_LOCATION_LECTURE,
      // title: "Design Diamond",
      title: "Lecture: TBD",
    },
    {
      type: "lecture",
      date: verifyCalendarDate("2027-01-12", "Tue"),
      timeAndLocation: TIME_AND_LOCATION_LECTURE,
      // title: "Introduction to Critique",
      title: "Lecture: TBD",
    },
    {
      type: "lecture",
      date: verifyCalendarDate("2027-01-14", "Thu"),
      timeAndLocation: TIME_AND_LOCATION_LECTURE,
      title: "Lecture: TBD",
    },
    {
      type: "lecture",
      date: verifyCalendarDate("2027-01-19", "Tue"),
      timeAndLocation: TIME_AND_LOCATION_LECTURE,
      // title: "Design Research",
      title: "Lecture: TBD",
    },
    {
      type: "lecture",
      date: verifyCalendarDate("2027-01-21", "Thu"),
      timeAndLocation: TIME_AND_LOCATION_LECTURE,
      // title: "Design of Everyday Things",
      title: "Lecture: TBD",
    },
    {
      type: "lecture",
      date: verifyCalendarDate("2027-01-26", "Tue"),
      timeAndLocation: TIME_AND_LOCATION_LECTURE,
      // title: "Design of Everyday Things",
      title: "Lecture: TBD",
    },
    {
      type: "lecture",
      date: verifyCalendarDate("2027-01-28", "Thu"),
      timeAndLocation: TIME_AND_LOCATION_LECTURE,
      // title: "Task Analysis",
      title: "Lecture: TBD",
    },
    //
    // Studio Lecture
    //
    {
      type: "lecture",
      date: verifyCalendarDate("2027-02-02", "Tue"),
      timeAndLocation: TIME_AND_LOCATION_LECTURE,
      title: "Lecture: TBD",
    },
    {
      type: "lecture",
      date: verifyCalendarDate("2027-02-04", "Thu"),
      timeAndLocation: TIME_AND_LOCATION_LECTURE,
      // title: "Storyboarding and Paper Prototyping",
      title: "Lecture: TBD",
    },
    {
      type: "lecture",
      date: verifyCalendarDate("2027-02-09", "Tue"),
      timeAndLocation: TIME_AND_LOCATION_LECTURE,
      // title: "Design Meetings",
      title: "Lecture: TBD",
    },
    {
      type: "lecture",
      date: verifyCalendarDate("2027-02-11", "Thu"),
      timeAndLocation: TIME_AND_LOCATION_LECTURE,
      // title: "Design Meetings",
      title: "Lecture: TBD",
    },
    {
      type: "lecture",
      date: verifyCalendarDate("2027-02-16", "Tue"),
      timeAndLocation: TIME_AND_LOCATION_LECTURE,
      // title: "Models and Human Performance",
      title: "Lecture: TBD",
    },
    {
      type: "lecture",
      date: verifyCalendarDate("2027-02-18", "Thu"),
      timeAndLocation: TIME_AND_LOCATION_LECTURE,
      // title: "Inspection and Usability Testing",
      title: "Lecture: TBD",
    },
    {
      type: "lecture",
      date: verifyCalendarDate("2027-02-25", "Thu"),
      timeAndLocation: TIME_AND_LOCATION_LECTURE,
      // title: "Patterns and Interface Implementation",
      title: "Lecture: TBD",
    },
    {
      type: "lecture",
      date: verifyCalendarDate("2027-03-02", "Tue"),
      timeAndLocation: TIME_AND_LOCATION_LECTURE,
      title: "Lecture: TBD",
    },
    {
      type: "lecture",
      date: verifyCalendarDate("2027-03-04", "Thu"),
      timeAndLocation: TIME_AND_LOCATION_LECTURE,
      // title: "Designing for Diverse Needs",
      title: "Lecture: TBD",
    },
    {
      type: "lecture",
      date: verifyCalendarDate("2027-03-09", "Tue"),
      timeAndLocation: TIME_AND_LOCATION_LECTURE,
      // title: "History",
      title: "Lecture: TBD",
    },
  ],

  studios: [
    {
      type: "studio",
      dates: [
        verifyCalendarDate("2027-01-08", "Fri"),
        verifyCalendarDate("2027-01-15", "Fri"),
        verifyCalendarDate("2027-01-22", "Fri"),
        verifyCalendarDate("2027-01-29", "Fri"),
        verifyCalendarDate("2027-02-05", "Fri"),
        verifyCalendarDate("2027-02-19", "Fri"),
        verifyCalendarDate("2027-02-26", "Fri"),
        verifyCalendarDate("2027-03-05", "Fri"),
      ],
      timeAndLocationSections: TIME_AND_LOCATION_SECTIONS,
      // title: "Studio",
      title: "Section",
    },
    {
      type: "studio",
      // title: "Design Meetings",
      title: "Section",
      date: verifyCalendarDate("2027-02-12", "Fri"),
      timeAndLocationSections: TIME_AND_LOCATION_SECTIONS,
    },
  ],

  events: [
    {
      type: "event",
      title: "Exam Q&A",
      date: verifyCalendarDate("2027-02-22", "Mon"),
      timeAndLocation: TIME_AND_LOCATION_EXAM_QA,
    },
    {
      type: "event",
      title: "Exam",
      date: verifyCalendarDate("2027-02-23", "Tue"),
      timeAndLocation: TIME_AND_LOCATION_LECTURE,
    },
    {
      type: "event",
      title: "Poster Session",
      date: verifyCalendarDate("2027-03-11", "Thu"),
      timeAndLocation: TIME_AND_LOCATION_POSTER_SESSION,
    },
  ],

  aways: [
    {
      type: "away",
      title: "James Away",
      dates: [],
    },
    {
      type: "away",
      title: "Kat Away",
      dates: [],
    },
    {
      type: "away",
      title: "Miriam Away",
      dates: [],
    },
  ],

  officeHours: [
    // {
    //   type: "officeHour",
    //   title: "Office Hour: Kat",
    //   timeAndLocation: TIME_AND_LOCATION_OFFICE_HOUR_KAT,
    //   dates: [
    //     verifyCalendarDate("2027-01-13", "Wed"),
    //     verifyCalendarDate("2027-01-20", "Wed"),
    //     verifyCalendarDate("2027-01-27", "Wed"),
    //     verifyCalendarDate("2027-02-03", "Wed"),
    //     verifyCalendarDate("2027-02-10", "Wed"),
    //     verifyCalendarDate("2027-02-17", "Wed"),
    //     verifyCalendarDate("2027-02-24", "Wed"),
    //     // verifyCalendarDate("2027-03-03", "Wed"), // Exam Grading
    //     verifyCalendarDate("2027-03-10", "Wed"),
    //   ],
    // },
    // {
    //   type: "officeHour",
    //   title: "Office Hour: Miriam",
    //   timeAndLocation: TIME_AND_LOCATION_OFFICE_HOUR_MIRIAM,
    //   dates: [
    //     verifyCalendarDate("2027-01-14", "Thu"),
    //     verifyCalendarDate("2027-01-21", "Thu"),
    //     verifyCalendarDate("2027-01-28", "Thu"),
    //     verifyCalendarDate("2027-02-04", "Thu"),
    //     verifyCalendarDate("2027-02-11", "Thu"),
    //     verifyCalendarDate("2027-02-18", "Thu"),
    //     verifyCalendarDate("2027-02-25", "Thu"),
    //     verifyCalendarDate("2027-03-04", "Thu"),
    //     verifyCalendarDate("2027-03-11", "Thu"),
    //   ],
    // },
  ],

  assignments: {
    // //
    // // Assignment 0
    // //
    // assignment_0: {
    // type: "assignment",
    // title: "Assignment 0: Introduction Slide",
    // link: SiteLinks.assignment_0_top.href,
    // date: verifyCalendarDate("2027-01-13", "Wed"),
    // submission: "canvas",
    // submitCanvasTime: "8:00pm",
    // },

    // //
    // // Milestone 1
    // //
    // assignment_1_1: {
    // type: "assignment",
    // title: "Assignment 1.1: Individual Brainstorm",
    // link: SiteLinks.assignment_1_1_top.href,
    // date: verifyCalendarDate("2027-01-05", "Tue"),
    // submission: "canvas",
    // submitCanvasTime: "10:00pm",
    // },
    // assignment_1_2: {
    // type: "assignment",
    // title: "Assignment 1.2: Group Proposals",
    // link: SiteLinks.assignment_1_2_top.href,
    // date: verifyCalendarDate("2027-01-11", "Mon"),
    // submission: "canvas",
    // submitCanvasTime: "3:00pm",
    // },
    // assignment_1_3: {
    // type: "assignment",
    // title: "Assignment 1.3: Final Proposal",
    // link: SiteLinks.assignment_1_3_top.href,
    // date: verifyCalendarDate("2027-01-14", "Thu"),
    // submission: "canvas",
    // submitCanvasTime: "3:00pm",
    // },
    // assignment_1_4: {
    // type: "assignment",
    // title: "Assignment 1.4: Design Ideation",
    // link: SiteLinks.assignment_1_4_top.href,
    // date: verifyCalendarDate("2027-01-15", "Fri"),
    // submission: "canvas",
    // submitCanvasTime: "8:00pm",
    // },
    // milestone_1_report: {
    // type: "assignment",
    // title: "Milestone 1: Report",
    // link: SiteLinks.milestone_1_report_top.href,
    // date: verifyCalendarDate("2027-01-19", "Tue"),
    // submission: "canvas",
    // submitCanvasTime: "3:00pm",
    // },
    // milestone_1_contribution_statement: {
    // type: "assignment",
    // title: "Milestone 1: Contribution Statement",
    // link: SiteLinks.milestone_1_report_top.href,
    // date: verifyCalendarDate("2027-01-20", "Wed"),
    // submission: "canvas",
    // submitCanvasTime: "8:00pm",
    // },

    // //
    // // Milestone 2
    // //
    // assignment_2_1: {
    // type: "assignment",
    // title: "Assignment 2.1: Design Research Plan",
    // link: SiteLinks.assignment_2_1_top.href,
    // date: verifyCalendarDate("2027-01-21", "Thu"),
    // submission: "canvas",
    // submitCanvasTime: "3:00pm",
    // },
    // assignment_2_2: {
    // type: "assignment",
    // title: "Assignment 2.2: Design Research Check-In",
    // link: SiteLinks.assignment_2_2_top.href,
    // date: verifyCalendarDate("2027-01-28", "Thu"),
    // submission: "canvas",
    // submitCanvasTime: "3:00pm",
    // },
    // milestone_2_report: {
    // type: "assignment",
    // title: "Milestone 2: Report",
    // link: SiteLinks.milestone_2_report_top.href,
    // date: verifyCalendarDate("2027-02-01", "Mon"),
    // submission: "canvas",
    // submitCanvasTime: "3:00pm",
    // },
    // milestone_2_contribution_statement: {
    // type: "assignment",
    // title: "Milestone 2: Contribution Statement",
    // link: SiteLinks.milestone_1_report_top.href,
    // date: verifyCalendarDate("2027-02-03", "Wed"),
    // submission: "canvas",
    // submitCanvasTime: "8:00pm",
    // },

    // //
    // // Milestone 3
    // //
    // assignment_3_1: {
    // type: "assignment",
    // title: "Assignment 3.1: Task Review",
    // link: SiteLinks.assignment_3_1_top.href,
    // date: verifyCalendarDate("2027-02-04", "Thu"),
    // submission: "canvas",
    // submitCanvasTime: "3:00pm",
    // },
    // assignment_3_2: {
    // type: "assignment",
    // title: "Assignment 3.2: Design Review",
    // link: SiteLinks.assignment_3_2_top.href,
    // date: verifyCalendarDate("2027-02-08", "Mon"),
    // submission: "canvas",
    // submitCanvasTime: "3:00pm",
    // },
    // assignment_3_3: {
    // type: "assignment",
    // title: "Assignment 3.3: Design Meeting Reflection",
    // link: SiteLinks.assignment_3_3_top.href,
    // date: verifyCalendarDate("2027-02-13", "Sat"),
    // submission: "canvas",
    // submitCanvasTime: "3:00pm",
    // },
    // assignment_3_4: {
    // type: "assignment",
    // title: "Assignment 3.4: Scenarios and Storyboards",
    // link: SiteLinks.assignment_3_4_top.href,
    // date: verifyCalendarDate("2027-02-16", "Tue"),
    // submission: "canvas",
    // submitCanvasTime: "3:00pm",
    // },
    // milestone_3_report: {
    // type: "assignment",
    // title: "Milestone 3: Report",
    // link: SiteLinks.milestone_3_report_top.href,
    // date: verifyCalendarDate("2027-02-19", "Fri"),
    // submission: "canvas",
    // submitCanvasTime: "3:00pm",
    // },
    // milestone_3_contribution_statement: {
    // type: "assignment",
    // title: "Milestone 3: Contribution Statement",
    // link: SiteLinks.milestone_1_report_top.href,
    // date: verifyCalendarDate("2027-02-21", "Sun"),
    // submission: "canvas",
    // submitCanvasTime: "8:00pm",
    // },

    // //
    // // Milestone 4
    // //
    // assignment_4_1: {
    // type: "assignment",
    // title: "Assignment 4.1: Paper Prototype",
    // link: SiteLinks.assignment_4_1_top.href,
    // date: verifyCalendarDate("2027-02-23", "Tue"),
    // submission: "canvas",
    // submitCanvasTime: "3:00pm",
    // },
    // assignment_4_2: {
    // type: "assignment",
    // title: "Assignment 4.2: Heuristic Evaluation",
    // link: SiteLinks.assignment_4_2_top.href,
    // date: verifyCalendarDate("2027-02-25", "Thu"),
    // submission: "canvas",
    // submitCanvasTime: "3:00pm",
    // },
    // assignment_4_3: {
    // type: "assignment",
    // title: "Assignment 4.3: Usability Testing",
    // link: SiteLinks.assignment_4_3_top.href,
    // date: verifyCalendarDate("2027-03-08", "Mon"),
    // submission: "canvas",
    // submitCanvasTime: "3:00pm",
    // },
    // milestone_4_report: {
    // type: "assignment",
    // title: "Milestone 4: Report",
    // link: SiteLinks.milestone_4_report_top.href,
    // date: verifyCalendarDate("2027-03-10", "Wed"),
    // submission: "canvas",
    // submitCanvasTime: "8:00pm",
    // },
    // milestone_4_contribution_statement: {
    // type: "assignment",
    // title: "Milestone 4: Contribution Statement",
    // link: SiteLinks.milestone_1_report_top.href,
    // date: verifyCalendarDate("2027-03-12", "Fri"),
    // submission: "canvas",
    // submitCanvasTime: "8:00pm",
    // },

    // //
    // // Milestone 5
    // //
    // assignment_5_digital_mockup: {
    // type: "assignment",
    // title: "Assignment 5: Digital Mockup",
    // link: SiteLinks.assignment_5_digital_mockup_top.href,
    // date: verifyCalendarDate("2027-03-08", "Mon"),
    // submission: "canvas",
    // submitCanvasTime: "3:00pm",
    // },
    // assignment_5_poster_initial: {
    // type: "assignment",
    // title: "Assignment 5: Initial Poster",
    // link: SiteLinks.assignment_5_poster_top.href,
    // date: verifyCalendarDate("2027-03-08", "Mon"),
    // submission: "canvas",
    // submitCanvasTime: "3:00pm",
    // },
    // assignment_5_poster_final: {
    // type: "assignment",
    // title: "Assignment 5: Final Poster",
    // link: SiteLinks.assignment_5_poster_top.href,
    // date: verifyCalendarDate("2027-03-10", "Wed"),
    // submission: "canvas",
    // submitCanvasTime: "3:00pm",
    // },
    // assignment_5_web_post_initial: {
    // type: "assignment",
    // title: "Assignment 5: Initial Web Post",
    // link: SiteLinks.assignment_5_web_post_top.href,
    // date: verifyCalendarDate("2027-03-10", "Wed"),
    // submission: "canvas",
    // submitCanvasTime: "3:00pm",
    // },
    // assignment_5_web_post_final: {
    // type: "assignment",
    // title: "Assignment 5: Final Web Post",
    // link: SiteLinks.assignment_5_web_post_top.href,
    // date: verifyCalendarDate("2027-03-12", "Fri"),
    // submission: "canvas",
    // submitCanvasTime: "8:00pm",
    // },
    // milestone_5_contribution_statement: {
    // type: "assignment",
    // title: "Milestone 5: Contribution Statement",
    // link: SiteLinks.milestone_1_report_top.href,
    // date: verifyCalendarDate("2027-03-12", "Fri"),
    // submission: "canvas",
    // submitCanvasTime: "8:00pm",
    // },
  },
};
