import * as React from "react";

import { TBD } from "@/components/TBD";
import { formatCalendarDate } from "@/utils/calendarDate";
import { AssignmentCalendarItem } from "@/types/CalendarData";
import { OuterComponent } from "@/types/OuterComponent";
import Box from "@mui/material/Box";

export const ASSIGNMENT_DATE_FORMAT = "EEEE, MMMM d";

interface AssignmentDueDateProps {
  assignmentKey: AssignmentCalendarItem | undefined;
  outerComponent?: OuterComponent;
}

/**
 * Render the date of an assignment.
 */
export const AssignmentDueDate: React.FunctionComponent<
  AssignmentDueDateProps
> = ({
  assignmentKey,
  // Default to no explicit outerComponent.
  outerComponent = undefined,
}) => {
  // Without an assignment, indicate the due date is TBD.
  if (assignmentKey === undefined) {
    return <TBD outerComponent={outerComponent}>TBD</TBD>;
  }

  const resultComponent: React.ReactElement = (() => {
    return (
      <React.Fragment>
        {formatCalendarDate(assignmentKey.date, ASSIGNMENT_DATE_FORMAT)}
      </React.Fragment>
    );
  })();

  if (outerComponent) {
    return <Box component={outerComponent}>{resultComponent}</Box>;
  } else {
    return resultComponent;
  }
};

export default AssignmentDueDate;
