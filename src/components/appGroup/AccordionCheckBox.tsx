import React from "react";
import {
  ListItem,
  Typography,
  Checkbox,
  Accordion,
  AccordionSummary,
  Box,
  AccordionDetails,
  useTheme,
  alpha,
} from "@mui/material";

interface AccordionCheckBoxProps {
  elem?: any[];
  expandedSocial?: string | boolean;
  icon?: React.ReactNode;
  acooordian2handleChange?: any;
  icon2?: React.ReactNode;
  isCheckeBox?: boolean;
}

const AccordionCheckBox = ({
  elem,
  expandedSocial,
  acooordian2handleChange,
  icon,
  icon2,
  isCheckeBox,
}: AccordionCheckBoxProps) => {
  const theme = useTheme();

  return (
    <>
      {elem?.map((item, index) => {
        // Extract the key and values (e.g., "facebook" : ['amazon_cloud', 'apache', 'akamai_cloud'])
        const key: any = Object.keys(item)[0]; // e.g., 'facebook'
        const values: any = Object.values(item)[0]; // e.g., ['amazon_cloud', 'apache', 'akamai_cloud']

        return (
          <ListItem
            key={index}
            disablePadding
            sx={{
              borderRadius: "8px",
              minHeight: "56px",
              marginBottom: "1px",
              backgroundColor: "background.paper",
              boxShadow: "none",
            }}
          >
            <Accordion
              expanded={expandedSocial === `SocialPanel${index}`}
              onChange={acooordian2handleChange(`SocialPanel${index}`)}
              disableGutters
              square
              elevation={0}
              sx={{
                width: "100%",
                borderRadius: "8px",
                backgroundColor: "background.paper",
                border: "none",
                transition: "all 300ms ease-in",
                boxShadow: theme.customShadows.md,
                "&:before": {
                  display: "none",
                },
              }}
            >
              <AccordionSummary
                expandIcon={icon}
                aria-controls={`panel1bh-content-${index}`}
                id={`panel1bh-header-${index}`}
                sx={{
                  ".MuiAccordionSummary-content": {
                    margin: 0,
                  },
                  minHeight: "56px",
                  borderRadius: "8px",
                }}
              >
                <Box sx={{ borderRadius: "10px", padding: "0px" }}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: ".5rem",
                    }}
                  >
                    {isCheckeBox ? <Checkbox defaultChecked /> : <span></span>}
                    <Typography sx={{ fontSize: "15px", fontWeight: "600" }}>
                      {key} {/* The main category name, e.g., 'facebook' */}
                    </Typography>
                  </Box>
                </Box>
              </AccordionSummary>
              <AccordionDetails
                sx={{ padding: "4px", transition: "all 300ms ease-in" }}
              >
                <Box
                  sx={{
                    padding: "8px 16px",
                    backgroundColor: "background.contentBgColor",
                    transition: "all 300ms ease-in",
                  }}
                >
                  <Typography
                    sx={{
                      letterSpacing: "0.3px",
                      textTransform: "uppercase",
                      fontSize: "13px",
                      fontWeight: "600",
                    }}
                  >
                    Attributes
                  </Typography>
                </Box>

                {values.map((attr: string, i: number) => (
                  <Box
                    key={i}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      height: "40px",
                      gap: ".5rem",
                      padding: "0px 16px",
                      backgroundColor: "background.contentBgColor",
                      flexDirection: isCheckeBox ? "" : "row-reverse",
                      justifyContent: isCheckeBox ? "" : "space-between",
                      "&:hover": {
                        backgroundColor: alpha(
                          theme.palette.primary.main,
                          0.16
                        ),
                        color: "primary.main",
                      },
                    }}
                  >
                    {isCheckeBox ? (
                      <Checkbox defaultChecked />
                    ) : (
                      icon2 || <span></span>
                    )}
                    <Typography sx={{ fontWeight: 500 }}>{attr}</Typography>{" "}
                    {/* Display the attribute */}
                  </Box>
                ))}
              </AccordionDetails>
            </Accordion>
          </ListItem>
        );
      })}
    </>
  );
};

export default AccordionCheckBox;
