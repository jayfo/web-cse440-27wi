// Based on example:
// https://github.com/mui/material-ui/tree/master/examples/material-ui-nextjs-ts
// Accessed 2023-08-08.

import * as React from "react";

import RootLayout from "@/components/RootLayout";
import { courseData } from "@/data/CourseData";
import { appStoreInitialData } from "@/stores/AppStoreInitialData";

import { LayoutSidebar } from "./layoutSidebar";

export const metadata = {
  title: `CSE 440 - Introduction to HCI - ${courseData.quarterName}`,
  description: `CSE 440 - Introduction to HCI - ${courseData.quarterName}`,
};

interface LayoutProps extends React.PropsWithChildren<{}> {}

export default function Layout({ children }: LayoutProps) {
  const initialData = appStoreInitialData();

  const layoutSidebar = <LayoutSidebar />;

  return (
    <RootLayout sidebar={layoutSidebar} initialData={initialData}>
      {children}
    </RootLayout>
  );
}
