import type { ReactNode } from "react";
import {
  ListItem,
  ListItemIcon,
  ListItemText,
  Typography,
  useTheme,
} from "@mui/material";

interface Applicationlist {
  icon1?: ReactNode;
  icon2?: ReactNode;
  elem?: any;
}

const ViewAppList = ({ icon1, icon2, elem }: Applicationlist) => {
  const theme = useTheme();
  return (
    <>
      <ListItem
        key={elem.id}
        secondaryAction={icon1}
        disablePadding
        sx={{
          borderRadius: "8px",
          marginBottom: "1px",
          // backgroundColor: "background.paper",
          bgcolor: "background.paper",
          // cursor: "pointer",
          minHeight: "56px",
          boxShadow: theme.customShadows.sm,
          padding: "14px",
          zIndex: 0,
          "&:hover": {
            zIndex: 1,
            backgroundColor: "transparent",
            boxShadow: theme.customShadows.md,
          },
        }}
      >
        <ListItemIcon sx={{ minWidth: 0 }}>{icon2} </ListItemIcon>
        <ListItemText id={elem}>
          <Typography sx={{ fontWeight: "600", fontSize: "14px" }}>
            {elem}
          </Typography>
        </ListItemText>
      </ListItem>
      {/* )} */}
    </>
  );
};

export default ViewAppList;
