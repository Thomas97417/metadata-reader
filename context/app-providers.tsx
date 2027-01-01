"use client";

import { ReactNode } from "react";
import { ThemeProvider } from "next-themes";
import { WorkspaceProvider } from "@/context/workspace-context";

export const AppProviders = ({ children }: { children: ReactNode }) => {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <WorkspaceProvider>{children}</WorkspaceProvider>
    </ThemeProvider>
  );
};
