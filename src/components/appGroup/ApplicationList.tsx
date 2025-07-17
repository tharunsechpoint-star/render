import type { ReactNode } from "react";
import {
  alpha,
  Box,
  IconButton,
  ListItem,
  ListItemIcon,
  ListItemText,
  Typography,
  useTheme,
} from "@mui/material";

interface Applicationlist {
  icon1: ReactNode;
  icon2?: ReactNode;
  elem?: any;
  onClick?: () => void; // Add onClick prop
  isSelected?: boolean;
  totalCount?:number;
  isProtocol?:boolean;
}

const ApplicationList = ({
  icon1,
  icon2,
  elem,
  onClick,
  isSelected,
  totalCount,
  isProtocol,
}: Applicationlist) => {
  const theme = useTheme();
  return (
    <>
      {elem.checkedStatus === "UNCHECKED" && (
        <ListItem
          key={elem.id}
          secondaryAction={icon1}
          disablePadding
          onClick={onClick}
          sx={{
            borderRadius: "8px",
            marginBottom: "1px",
            backgroundColor: isSelected
              ? alpha(theme.palette.primary.main, 0.16)
              : "background.paper",
            border: "1.5px solid",
            borderColor: isSelected ? "primary.main" : "transparent",
            cursor: "pointer",
            minHeight: "56px",
            boxShadow: theme.customShadows.sm,
            padding: "8px 14px",
            zIndex: 0,
            "&:hover": {
              zIndex: 1,
              backgroundColor: "background.paper",
              border: "1.5px solid",
              borderColor: isSelected ? "primary.main" : "transparent",
              boxShadow: theme.customShadows.md,
            },
          }}
        >
          <ListItemIcon sx={{ minWidth: "24px" }}>
            <IconButton edge="start" aria-label="comments">
              {icon2}
            </IconButton>
          </ListItemIcon>
          <ListItemText id={elem}>
            <Box sx={{
              display:'flex',
              alignItems:'center',
              gap:'6px',
              width:'100%',
              justifyContent:'space-between',
            }}>
              <Typography
                sx={{
                  textTransform: "capitalize",
                  fontWeight: "600",
                  fontSize: "14px",
                }}
              >
                {elem.name}
              </Typography>
              <Typography
                sx={{
                  borderRadius: "16px",
                  ml: 1,
                  padding: "2px 8px",
                  color: "text.secondary",
                  fontSize: "12px",
                  fontWeight: "600",
                  marginRight:'30px'
                  // fontFamily: "Space Grotesk",
                  // backgroundColor: value === index ? "background.paper" : "bgColor",
                }}
              >
                {totalCount} {isProtocol ? "Protocols": "Apps"}
              </Typography>
            </Box>
          </ListItemText>
        </ListItem>
      )}
    </>
  );
};

export default ApplicationList;
