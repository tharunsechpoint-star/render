import { Box, Paper, useTheme } from "@mui/material";
import SideNav from "../components/sideNav/SideNav";
import { Outlet } from "react-router-dom";
import GlobalLoader from "../components/GlobalLoader";

const MainLayout = () => {
  const theme = useTheme();
  return (
    <>
      <GlobalLoader />
      <Box
        sx={{
          padding: 1,
          backgroundColor: "background.contentBgColor",
          // backgroundColor: alpha(theme.palette.background.contentBgColor,0.8),
          // backgroundColor: "#000",
          width: "100%",
          height: "100vh",
          overflow: "hidden",
          display: "flex",
          gap: 1.2,
          backdropFilter: "blur(8px)",
        }}
      >
        <SideNav />
        <Paper
          id="Content"
          sx={{
            flex: 1,
            position: "relative",
            height: "100%",
            borderRadius: "16px",
            border: "5px solid #fff",
            borderColor: "background.paper",
            // backgroundColor: "background.bgColor",
            backgroundColor: "background.contentBgColor",
            // backgroundColor: alpha(theme.palette.background.bgColor,0.8),
            padding: "0px",
            overflowY: "auto",
            overflowX: "hidden",
            display: "flex",
            boxShadow: theme.customShadows.md,
            flexDirection: "column",
            backdropFilter: "blur(8px)",
          }}
        >
          <Outlet /> {/* Render child routes */}
        </Paper>
      </Box>
    </>
  );
};

export default MainLayout;
