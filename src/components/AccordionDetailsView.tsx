import React, { type ReactNode } from "react";
import SvgComponent from "./SvgComponent";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Typography,
} from "@mui/material";
import type { IconName } from "../utils/types";

type Props = {
  expanded?: boolean;
  handleAccordionChange?: (
    event: React.SyntheticEvent,
    isExpanded: boolean
  ) => void;
  content: ReactNode;
  accordionTitle: string;
  iconName?: IconName;
  secondAccordionheight?: boolean;
  summaryAction?: ReactNode;
};

const AccordionDetailsView = ({
  expanded,
  handleAccordionChange,
  content,
  accordionTitle,
  iconName,
  secondAccordionheight = false,
  summaryAction,
}: Props) => {
  // const [isExpnaded,setIsExpanded] = useState<boolean>(false);
  return (
    <Accordion
      expanded={expanded && expanded}
      onChange={handleAccordionChange && handleAccordionChange}
      sx={{
        // border: "4px solid transparent",
        borderColor: "background.paper",
        borderRadius: "8px !important",
        "&.MuiAccordion-root": {
          overflowY: "hidden",
          display: "flex",
          flexDirection: "column",
          borderRadius: "8px",
          mb: "1px",
          "& .MuiCollapse-vertical": {
            ...(expanded && {
              height: "100%",
            }),
            // height: "100%",
            overflowY: "auto",
          },
          "& .MuiAccordion-region": {
            height: "100%",
          },
          "&:before": {
            display: "none",
          },
          "&.Mui-expanded": {
            margin: "0px",
            // flex:1,
            height: "fit-content",
            ...(secondAccordionheight && {
              height: "100%",
              flex: 1,
            }),
            // height: "100%",
          },
        },
      }}
    >
      <AccordionSummary
        expandIcon={
          <SvgComponent
            icon="arrowDropDown"
            style={{
              fill: "currentcolor",
            }}
          />
        }
        sx={{
          ".MuiAccordionSummary-content": {
            "&.Mui-expanded": {
              margin: 0,
            },
          },
          "&.Mui-expanded": {
            minHeight: "48px",
            margin: "0",
          },
        }}
      >
        <Box
          sx={{
            display: "flex",
            gap: "8px",
            color: "text.secondary",
            alignItems: "center",
          }}
        >
          {!summaryAction && iconName && (
            <SvgComponent icon={iconName} style={{ fill: "currentcolor" }} />
          )}
          {summaryAction && summaryAction}
          <Typography
            sx={{
              fontFamily: "Montserrat",
              fontSize: "15px",
              fontWeight: 600,
              color: "text.primary",
              whiteSpace: "normal", // Allow wrapping
              wordBreak: "break-word", // Required for the clamping
              overflow: "hidden", // Hide the overflowing text
            }}
          >
            {accordionTitle}
          </Typography>
        </Box>
      </AccordionSummary>
      <AccordionDetails
        sx={{
          backgroundColor: "background.bgColor",
          padding: "0px 5px 5px 5px",
          // flex:1,
          height: "100%",
          overflowX: "hidden",
        }}
      >
        {content}
      </AccordionDetails>
    </Accordion>
  );
};

export default AccordionDetailsView;
