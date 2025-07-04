import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  useTheme,
} from "@mui/material";
import type { AccordionProps, SxProps } from "@mui/material";
import type { ReactNode } from "react";

interface Props extends Omit<AccordionProps, "children"> {
  accordionSummary: ReactNode;
  accordionDetails: ReactNode;
  accordionSx?: SxProps; // Custom sx for Accordion
  summarySx?: SxProps; // Custom sx for AccordionSummary
  detailsSx?: SxProps; // Custom sx for AccordionDetails
}

const CustomAccordion = ({
  accordionSummary,
  accordionDetails,
  accordionSx,
  summarySx,
  detailsSx,
  ...Props
}: Props) => {
  const theme = useTheme();
  return (
    <Accordion
      sx={{
        boxShadow: theme.customShadows.sm,
        "&.MuiAccordion-root": {
          margin: "0px",
        },
        ...accordionSx,
      }}
      {...Props}
    >
      <AccordionSummary
        sx={{
          padding: "0px",
          boxShadow:theme.customShadows.sm,
          "& .MuiAccordionSummary-root": {},
          "& .MuiAccordionSummary-content": {
            margin: "16px",
          },
          ".MuiAccordionSummary-content": {
            "&.Mui-expanded": {
              margin: "16px",
            },
          },
          ...summarySx,
        }}
      >
        {accordionSummary}
      </AccordionSummary>
      <AccordionDetails
        sx={{
          padding: "0px",
          backgroundColor: "background.bgColor",
          ...detailsSx,
        }}
      >
        {accordionDetails}
      </AccordionDetails>
    </Accordion>
  );
};

export default CustomAccordion;
