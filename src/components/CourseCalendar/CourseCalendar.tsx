"use client";

import * as React from "react";

import { calendarData } from "@/data/CalendarData";
import { CalendarGridWeek } from "@/components/CourseCalendar/CalendarGridWeek";
import { calendarWeeks } from "@/utils/calendarData";
import { Grid } from "@mui/material";

export const CALENDAR_DATE_FORMAT = "EEE MMM d";

export const CourseCalendar: React.FunctionComponent = () => {
  return (
    <Grid container>
      {calendarWeeks(calendarData).map((calendarWeekCurrent, calendarWeekIndex: number) => {
        return (
          <React.Fragment key={calendarWeekIndex}>
            <CalendarGridWeek
              labelWeek={(() => {
                return `Week ${calendarWeekIndex + 1}`;
              })()}
              calendarWeek={calendarWeekCurrent}
            />
          </React.Fragment>
        );
      })}
    </Grid>
  );
};
