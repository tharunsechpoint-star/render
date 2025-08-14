// Common Styles

export const headerBoxStyle = (theme: any) => ({
  backgroundColor: "#f8f8f8",
  width: "100%",
  padding: "16px 24px",
  boxShadow: theme.customShadows.md,
  zIndex: 2,
  position: "sticky",
  top: 0,
  display: "flex",
  justifyContent: "space-between",
});

export const buttonStyle = {
  marginRight: "16px",
  fontWeight: "600",
  letterSpacing: "0.4px",
};

export const mapBackgorundStyle = {
  backgroundColor: "#F4EFFF",
  height: "100%",
  width: "100%",
};

export const boxBackgorundStyleWithoutFlex = {
  backgroundColor: "background.paper",
  width: "100%",
  borderRadius: "8px",
  padding: "16px",
  margin: "5px",
};

export const countryLabelStyle = (theme: any) => ({
  width: "fit-content",
  color: theme.palette.text.primary,
  fontSize: "13px",
  fontWeight: "500",
  lineHeight: "20px",
});

export const autocompleteBackgroundStyle = (theme: any) => ({
  backgroundColor: theme.palette.background.paper,
  borderRadius: "8px",
  boxShadow: "0px 1px 2px 0px rgba(16, 24, 40, 0.05)",
});

export const imageStyle = {
  width: 20,
  height: 20,
  marginRight: 10,
};

export const srcDestCntryBackgroundStyle = {
  backgroundColor: "background.paper",
  display: "flex",
  justifyContent: "flex-end",
  width: "100%",
  paddingBottom: "12px",
  gap: "12px",
};

export const donutChartBackgroundStyle = {
  backgroundColor: "background.paper",
  width: "100%",
  borderRadius: "8px",
  padding: "16px 16px",
  display: "flex",
  justifyContent: "space-between",
  flexDirection: "column",
  height: "100%",
};

export const iconStyle = {
  display: "flex",
  border: "1px solid",
  borderColor: "#EAECF0",
  backgroundColor: "background.bgColor",
  padding: "1.5px",
  borderRadius: "4px",
  cursor: "pointer",
};

export const svgStyle = { fill: "currentcolor", height: "20px", width: "20px" };

export const viewMoreButtonStyle  = (theme: any) =>{
  return {
    backgroundColor: theme.palette.primary.main,
    color: "white",
    padding: "4px 12px",
    display: "flex",
    gap: "4px",
    alignItems: "center",
    "&:hover": {
      backgroundColor: theme.palette.primary.dark,
    },
  }
}

export const sevenGridStyle = (isXlUp: any, isBetweenLgAndXl: any, isMdDown: any) =>{
  return {
    width: "100%",
    display: "grid",
    gridTemplateColumns: isXlUp
      ? "repeat(12, 1fr)"
      : isBetweenLgAndXl
      ? "repeat(12, 1fr)"
      : isMdDown
      ? "repeat(1, 1fr)"
      : "repeat(1, 1fr)", // 12-column grid
    gap: "9px",
    gridTemplateRows: "auto",
    padding: "6px",
    gridTemplateAreas: isXlUp
      ? `
                    "chart1 chart1 chart1 chart1 chart1 chart1 chart2 chart2 chart2 chart2 chart2 chart2"
                    "chart3 chart3 chart3 chart3 chart3 chart3 chart4 chart4 chart4 chart4 chart4 chart4"
                    "chart5 chart5 chart5 chart5 chart5 chart5 chart6 chart6 chart6 chart6 chart6 chart6"
                    "chart7 chart7 chart7 chart7 chart7 chart7 chart7 chart7 chart7 chart7 chart7 chart7"
                    `
      : isBetweenLgAndXl
      ? `
                    "chart1 chart1 chart1 chart1 chart1 chart1 chart2 chart2 chart2 chart2 chart2 chart2"
                    "chart3 chart3 chart3 chart3 chart3 chart3 chart4 chart4 chart4 chart4 chart4 chart4"
                    "chart5 chart5 chart5 chart5 chart5 chart5 chart6 chart6 chart6 chart6 chart6 chart6"
                    "chart7 chart7 chart7 chart7 chart7 chart7 chart7 chart7 chart7 chart7 chart7 chart7"
                    `
      : isMdDown
      ? `"chart1"
                    "chart2"
                    "chart3"
                    "chart4"
                    "chart5"
                    "chart6"
                    "chart7"
                    `
      : `"chart1"
                    "chart2"
                    "chart3"
                    "chart4"
                    "chart5"
                    "chart6"
                    "chart7"
                    `,
  }
}