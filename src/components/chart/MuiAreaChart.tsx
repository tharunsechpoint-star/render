import { alpha, tooltipClasses, useTheme } from "@mui/material";
import {
  axisClasses,
  chartsAxisHighlightClasses,
  chartsGridClasses,
  chartsTooltipClasses,
} from "@mui/x-charts";
import {
  LineChart,
  lineElementClasses,
  lineHighlightElementClasses,
} from "@mui/x-charts/LineChart";

const margin = { right: 24 };
const uData = [4000, 3000, 2000, 2780, 1890, 2390, 3490];
const xLabels = [
  "Page A",
  "Page B",
  "Page C",
  "Page D",
  "Page E",
  "Page F",
  "Page G",
];

export default function MuiAreaChart() {
  const theme = useTheme();
  return (
    <LineChart
      height={300}
      series={[{ data: uData, label: "uv", area: true, showMark: true }]}
      xAxis={[{ scaleType: "point", data: xLabels }]}
      yAxis={[{ disableTicks: true, position: "right", disableLine: true }]}
      sx={{
        // [`& .${lineElementClasses.root}`]: {
        //   display: "none",
        // },
        [`& .${axisClasses.line}`]: {
          stroke: theme.palette.info.light,
        },
        [`& .${axisClasses.directionX}`]: {
          stroke: theme.palette.info.light,
          strokeWidth: "0.4px",
        },
        [`& .${chartsAxisHighlightClasses.root}`]: {
          stroke: theme.palette.info.light,
        },
        [`& .${chartsGridClasses.line}`]: {
          strokeDasharray: "5 3",
          strokeWidth: 2,
        },
      }}
      margin={margin}
      colors={[alpha(theme.palette.info.main, 0.16)]}
      grid={{
        horizontal: true,
        // vertical: true,
      }}
    />
  );
}
