import {
  Tabs,
  Tab,
  Box,
  Typography,
  useTheme,
  alpha,
  useMediaQuery,
  Tooltip,
} from "@mui/material";

interface IAccordianTab {
  value: number;
  handleTabChange: any;
  tabs: any[];
  color?: string;
  variant?: "scrollable" | "fullWidth" | "standard" | undefined;
}

const AccordianTab = ({
  value,
  handleTabChange,
  tabs,
  color,
  variant = "scrollable",
}: IAccordianTab) => {
  const theme = useTheme();
  const belowLg = useMediaQuery(theme.breakpoints.down("xl"));
  return (
    <Tabs
      value={value}
      onChange={handleTabChange}
      variant={variant}
      scrollButtons={false}
      sx={{
        overflowX: "auto",
        "& .css-g5huny-MuiTabs-indicator": {
          backgroundColor: color,
        },
      }}
    >
      {tabs.map((elem, index) => {
        // Render either a Tooltip or the Tab directly based on disabled state
        const tabElem = (
          <Tab
            key={index}
            disabled={elem.disabled}
            sx={{
              backgroundColor:
                value === index
                  ? "background.paper"
                  : alpha(theme.palette.background.paper, 0.4),
              margin: "0px 10px 2px 0px",
              borderRadius: "6px 16px 0px 0px",
              boxShadow:
                value === index ? theme.customShadows.md : theme.customShadows.sm,
              opacity: elem.disabled ? 0.5 : 1,
              position: "relative",
              "&::after": elem.disabled ? {
                content: "''",
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: "rgba(0, 0, 0, 0.05)",
                borderRadius: "6px 16px 0px 0px",
              } : {},
              "&.Mui-disabled": {
                color: "text.disabled",
              }
            }}
              label={
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    textTransform: "none",
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: belowLg ? "14px" : "16px",
                      fontWeight: 600,
                      fontFamily: "Montserrat",
                      color: elem.disabled 
                        ? "text.disabled" 
                        : (value === index ? color : "text.secondary"),
                    }}
                  >
                    {elem.label}
                  </Typography>
                  {Number(elem.selectCount) > 0 && (
                    <Typography
                      sx={{
                        borderRadius: "16px",
                        ml: 1,
                        padding: "2px 8px",
                        color: "#fff",
                        fontSize: "12px",
                        fontWeight: "600",
                        fontFamily: "Space Grotesk",
                        backgroundColor: elem.disabled 
                          ? "#9e9e9e" 
                          : (value === index ? color : "#757575"),
                      }}
                    >
                      {elem.selectCount}
                    </Typography>
                  )}
                </Box>
              }
            />
        );
        
        return elem.disabled ? (
          <Tooltip 
            key={index}
            title="No Blockings required — Shunting Profile bypasses all enforcement."
            placement="top"
          >
            <span>{tabElem}</span>
          </Tooltip>
        ) : tabElem;
      })
    }
    </Tabs>
  );
};

export default AccordianTab;
