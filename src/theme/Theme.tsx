import { CssBaseline } from "@mui/material";
import React from "react";
import ThemeContextProvider from "../context/ThemeContextProvider";

type Props = {
  children: React.ReactNode;
};

const Theme = ({ children }: Props) => {
  return (
    <>
      <ThemeContextProvider>
        <CssBaseline />
        {children}
      </ThemeContextProvider>
    </>
  );
};

export default Theme;
