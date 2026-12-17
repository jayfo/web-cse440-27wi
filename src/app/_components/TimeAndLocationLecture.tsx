import * as React from "react";

import { calendarData } from "@/data/CalendarData";

export const TimeAndLocationLecture = (): React.ReactNode => {
  return (
    <>
      Tuesdays &amp; Thursdays, {calendarData.timeAndLocationLecture.time},{" "}
      {calendarData.timeAndLocationLecture.location}
    </>
  );
};
