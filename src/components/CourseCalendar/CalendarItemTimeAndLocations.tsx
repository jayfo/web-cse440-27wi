import * as React from "react";

import { CalendarItem, TimeAndLocation } from "@/types/CalendarData";
import { Box } from "@mui/material";

export const CalendarItemTimeAndLocations: React.FunctionComponent<{
  calendarItem: CalendarItem;
}> = ({ calendarItem }) => {
  const entries: { sectionId?: string; timeAndLocation: TimeAndLocation }[] =
    (() => {
      if ("timeAndLocation" in calendarItem) {
        return [{ timeAndLocation: calendarItem.timeAndLocation }];
      } else if ("timeAndLocationSections" in calendarItem) {
        return Object.entries(calendarItem.timeAndLocationSections).map(
          ([sectionId, timeAndLocation]) => ({ sectionId, timeAndLocation }),
        );
      } else {
        return [];
      }
    })();

  return entries.map(
    ({ sectionId, timeAndLocation }, index): React.ReactElement => (
      <Box key={index} sx={{ fontSize: "0.875rem" }}>
        {sectionId && <Box>Section {sectionId}</Box>}
        <Box>{timeAndLocation.time}</Box>
        <Box>{timeAndLocation.location}</Box>
      </Box>
    ),
  );
};
