import React from "react";
import {
  Box,
  Accordion,
  Typography,
  AccordionDetails,
  AccordionSummary,
  alpha,
  useTheme,
} from "@mui/material";
import ArrowDropDownRoundedIcon from "@mui/icons-material/ArrowDropDownRounded";
import type { ConfigGlobalObjectItem } from "../../utils/types";
import { useLocation, useNavigate } from "react-router-dom";

interface MenuItemProp {
  expanded: string | false;
  title: string;
  Acodianitems?: string[];
  handleChange: any;
  icon: React.ReactNode;
  panel: string;
  icontwo: React.ReactNode;
  isAccordionOpen: Boolean;
  configGlobalItem: ConfigGlobalObjectItem[];
  isOpen: boolean;
  setOpen: (isOpen: boolean) => void;
  expandedSubItems?: { [key: string]: boolean };
  onSubItemExpand?: (title: string) => void;
}

const ConfigItem = ({
  expanded,
  title,
  handleChange,
  icon,
  panel,
  icontwo,
  isAccordionOpen,
  isOpen,
  setOpen,
  configGlobalItem,
  expandedSubItems,
  onSubItemExpand,
}: MenuItemProp) => {
  const pathName = useLocation().pathname;
  const navigate = useNavigate();
  const theme = useTheme();
  const primaryMain = alpha(theme.palette.primary.light, 0.16);
  const primaryDark = alpha(theme.palette.primary.dark, 0.16);
  const backgroundColor = theme.palette.mode === "light" ? "#FFF" : "#000";

  return (
    <>
      <Accordion
        expanded={expanded === panel}
        onChange={handleChange(panel)}
        disableGutters
        square
        elevation={1}
        sx={{
          "&.MuiAccordion-root": {
            borderRadius: "8px",
            mb: "1px",
          },
          "&:before": {
            display: "none",
          },
          backgroundColor: "background.paper",
        }}
      >
        <AccordionSummary
          expandIcon={icon}
          aria-controls="panel1bh-content"
          id="panel1bh-header"
          sx={{
            minHeight: "56px",
            padding: 2,
            border: "1.5px solid transparent",
            ".MuiAccordionSummary-content": { margin: 0 },
            "&:hover": {
              zIndex: 1,
              color: "primary.main",
              borderColor: theme.palette.primary.main,
              // background: "rgb(25, 123, 250,0.1)",
              background: `linear-gradient(90deg, ${primaryMain} 0%, ${primaryDark} 100%), ${backgroundColor}`,
              boxShadow: `0px 20px 24px -4px ${primaryMain}, 0px 8px 8px -4px ${primaryDark}`,
            },
            borderRadius: expanded === panel ? "8px 8px 0px 0px" : "8px",
          }}
          onClick={(e: any) => {
            if (isOpen) {
              e.stopPropagation();
            }
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              color: "text.secondary",
              ":hover": {
                color: "primary.main",
              },
            }}
          >
            {icontwo}
            <Typography
              tabIndex={0}
              sx={{ fontWeight: "500", color: "text.primary" }}
            >
              {title}
            </Typography>
          </Box>
        </AccordionSummary>
        <AccordionDetails
          sx={{
            "& > *": { textAlign: "left" },
            borderRadius: "0px 0px 8px 8px",
            padding: "0px 5px 5px 5px",
            borderTop: isAccordionOpen
              ? "1px solid rgba(0, 0, 0, 0.08)"
              : "none",
          }}
          {...(!expanded ? { inert: true } : {})}
        >
          <Box
            sx={{
              backgroundColor: "background.bgColor",
              paddingTop: "12px",
              paddingBottom: 1,
              display: "flex",
              flexDirection: "column",
              gap: "1px",
            }}
          >
            {configGlobalItem.map((elem, index) => (
              <Box key={index}>
                {elem.subItems ? (
                  <Box>
                    <Typography
                      onClick={() => {
                        onSubItemExpand?.(elem.title);
                      }}
                      sx={{
                        "&:hover": {
                          color: "primary.main",
                          backgroundColor: alpha(
                            theme.palette.primary.light,
                            0.16
                          ),
                        },
                        color: elem.subItems.some(
                          (item) => item.path === pathName
                        )
                          ? "primary.main"
                          : "text.primary",
                        backgroundColor: elem.subItems.some(
                          (item) => item.path === pathName
                        )
                          ? alpha(theme.palette.primary.light, 0.16)
                          : "transparent",
                        padding: "8px 16px",
                        fontWeight: "500",
                        fontSize: "15px",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      {elem.title}
                      <ArrowDropDownRoundedIcon
                        sx={{
                          transform: expandedSubItems?.[elem.title]
                            ? "rotate(180deg)"
                            : "rotate(0deg)",
                          transition: "transform 0.3s",
                        }}
                      />
                    </Typography>
                    <Box
                      sx={{
                        mt:'4px',
                        pl: 2,
                        display: expandedSubItems?.[elem.title]
                          ? "block"
                          : "none",
                        transition: "all 0.3s ease",
                      }}
                    >
                      {elem.subItems.map((subItem, subIndex) => (
                        <Typography
                          key={subIndex}
                          sx={{
                            "&:hover": {
                              color: "primary.main",
                              backgroundColor: alpha(
                                theme.palette.primary.light,
                                0.16
                              ),
                            },
                            color:
                              subItem.path === pathName
                                ? "primary.main"
                                : "text.primary",
                            backgroundColor:
                              subItem.path === pathName
                                ? alpha(theme.palette.primary.light, 0.16)
                                : "transparent",
                            padding: "8px 16px",
                            fontWeight: "500",
                            fontSize: "15px",
                            cursor: "pointer",
                          }}
                          onClick={() => {
                            if (isOpen && subItem.path) {
                              setOpen(false);
                              navigate(subItem.path);
                            }
                          }}
                        >
                          {subItem.title}
                        </Typography>
                      ))}
                    </Box>
                  </Box>
                ) : (
                  <Typography
                    sx={{
                      "&:hover": {
                        color: "primary.main",
                        backgroundColor: alpha(
                          theme.palette.primary.light,
                          0.16
                        ),
                      },
                      color:
                        elem.path === pathName
                          ? "primary.main"
                          : "text.primary",
                      backgroundColor:
                        elem.path === pathName
                          ? alpha(theme.palette.primary.light, 0.16)
                          : "transparent",
                      padding: "8px 16px",
                      fontWeight: "500",
                      fontSize: "15px",
                      cursor: "pointer",
                    }}
                    onClick={() => {
                      if (isOpen) {
                        setOpen(false);
                        if (elem.path) {
                          navigate(elem.path);
                        }
                      }
                    }}
                  >
                    {elem.title}
                  </Typography>
                )}
              </Box>
            ))}
          </Box>
        </AccordionDetails>
      </Accordion>
    </>
  );
};

export default ConfigItem;
