import { type HTMLAttributes } from "react";
import { Drawer as MuiDrawer } from "@mui/material";
import { type Theme } from "@mui/material/styles";
import { styled } from "@mui/material/styles";

const drawerWidth = 320;

interface MainProps extends HTMLAttributes<HTMLElement> {
  open: boolean;
  theme?: Theme; // Assuming your theme is provided via context or props
}

export const Main = styled("main", {
  shouldForwardProp: (prop) => prop !== "open",
})<MainProps>(({ theme, open }) => ({
  flexGrow: 1,
  transition: theme.transitions.create("margin", {
    easing: theme.transitions.easing.easeIn,
    duration: theme.transitions.duration.shorter,
  }),
  marginLeft: `-${drawerWidth}px`,
  width: "100%",
  overflowX: "auto",
  ...(open && {
    transition: theme.transitions.create("margin", {
      easing: theme.transitions.easing.easeOut,
      duration: theme.transitions.duration.shorter,
    }),
    marginLeft: 0,
  }),
}));

export const Drawer = styled(MuiDrawer)({
  position: "relative",
  width: 320,
  "& .MuiDrawer-paper": {
    width: 320,
    position: "absolute", //imp
    transition: "none !important",
  },
});
