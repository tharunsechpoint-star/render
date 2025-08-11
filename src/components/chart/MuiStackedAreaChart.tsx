import { alpha, useTheme } from "@mui/material";
import { axisClasses, chartsAxisHighlightClasses, chartsGridClasses } from "@mui/x-charts";
import { LineChart, lineElementClasses } from "@mui/x-charts/LineChart";
import type { LineChartProps } from "@mui/x-charts/LineChart";
const margin = { right: 24 };
const uData = [4000, 3000, 2000, 2780, 1890, 2390, 3490];
const pData = [2400, 1398, 9800, 3908, 4800, 3800, 4300];
const amtData = [2400, 2210, 0, 2000, 2181, 2500, 2100];
const xLabels = [
  "Page A",
  "Page B",
  "Page C",
  "Page D",
  "Page E",
  "Page F",
  "Page G",
];

interface Props extends Omit<LineChartProps, "series"> {}

export default function MuiStackedAreaChart({ ...props }: Props) {
  const theme = useTheme();
  return (
    <LineChart
      height={300}
      series={[
        {
          data: uData,
          label: "uv",
          area: true,
          stack: "total",
          showMark: true,
        },
        {
          data: pData,
          label: "pv",
          area: true,
          stack: "total",
          showMark: true,
        },
        {
          data: amtData,
          label: "amt",
          area: true,
          stack: "total",
          showMark: true,
        },
      ]}
      xAxis={[{ scaleType: "point", data: xLabels }]}
      yAxis={[
        { width: 50, disableTicks: true, position: "right", disableLine: true },
      ]}
      sx={{
        [`& .${lineElementClasses.root}`]: {
          //   display: "none",
          opacity: 0.6,
        },
        [`& .${axisClasses.line}`]: {
          stroke: theme.palette.info.light,
        },
        [`& .${chartsAxisHighlightClasses.root}`]: {
          stroke: theme.palette.info.light,
        },
        [`& .${axisClasses.directionX}`]: {
          stroke: theme.palette.info.light,
          strokeWidth: "0.4px",
        },
        [`& .${chartsGridClasses.line}`]: {
          strokeDasharray: "5 3",
          strokeWidth: 2,
        },
      }}
      grid={{
        horizontal: true,
      }}
      margin={margin}
      {...props}
    />
  );
}
