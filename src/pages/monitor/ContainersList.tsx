import React, { useEffect, useMemo, useState } from "react";
import {
  alpha,
  Box,
  IconButton,
  Paper,
  Stack,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import SvgComponent from "../../components/SvgComponent";
import CommonDataGridTable from "../../components/CommonDataGridTable";
import type {
  GridColDef,
  GridRenderCellParams,
  GridTreeNodeWithRender,
} from "@mui/x-data-grid";
import type { IconName } from "../../utils/types";
import { getFormattedDate } from "../../common/helper/helper";
import SearchInputs from "../../components/SearchInputs";
import HeaderBtn from "../../components/header/HeaderBtn";
import ViewWeekOutlinedIcon from "@mui/icons-material/ViewWeekOutlined";
import { useNavigate } from "react-router-dom";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getContainerrList } from "./moniterService";

type Props = {};

const ContainerList = (props: Props) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [rowSelectionModel, setRowSelectionModel] = useState<number[]>([]);
  const [searchValue, setSearchValue] = useState<string>("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const {
    data: containerList,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["containerList"],
    queryFn: () => getContainerrList(),
    placeholderData: keepPreviousData,
    retry: false,
  });

  const RenderCell = (
    params: GridRenderCellParams<any, any, any, GridTreeNodeWithRender>
  ) => {
    return (
      <Box
        sx={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
        }}
      >
        <Typography
          sx={{
            color: "info.light",
            textOverflow: "ellipsis",
            overflow: "hidden",
            whiteSpace: "pre",
            maxWidth: "100%",
            fontSize: "14px",
            fontWeight: 500,
            "&:hover": {
              cursor: "pointer",
              textDecoration: "underline",
            },
          }}
        >
          {params.value || "-"}
        </Typography>
      </Box>
    );
  };

  const actionIconSize = "16px";

  const ContainerStatsIcon = (
    toolTipTitle: string,
    icon: IconName,
    handleOnClick: () => void
  ) => {
    return (
      <Tooltip title={toolTipTitle} arrow enterDelay={600}>
        <Box
          onClick={handleOnClick}
          sx={{
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            color: theme.palette.info.light,
            "&:hover": {
              color: theme.palette.info.main,
            },
          }}
        >
          <SvgComponent
            icon={icon}
            style={{
              width: actionIconSize,
              height: actionIconSize,
              fill: "currentColor",
            }}
          />
        </Box>
      </Tooltip>
    );
  };

  const handleRemaiing = (
    row: GridRenderCellParams<any, any, any, GridTreeNodeWithRender>
  ) => {
    showToast("Comming soon", "info");
  };

  const handleContainerStats = (
    row: GridRenderCellParams<any, any, any, GridTreeNodeWithRender>
  ) => {
    navigate(`/monitor/containers/${row.id}/stats`);
  };
  const columns: GridColDef[] = [
    {
      field: "name",
      headerName: "Name",
      flex: 1,
      renderCell: RenderCell,
    },
    {
      field: "state",
      headerName: "State",
      flex: 1,
      renderCell: (params) => {
        return (
          <Box
            sx={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
            }}
          >
            <Box
              sx={{
                padding: "4px",
                borderRadius: "10px",
                backgroundColor: "success.light",
                overflow: "hidden",
              }}
            >
              <Typography
                variant="h1"
                sx={{
                  fontSize: "14px",
                  fontWeight: 600,
                  textOverflow: "ellipsis",
                  overflow: "hidden",
                  whiteSpace: "pre",
                  color: "#fff",
                }}
              >
                {params.value}
              </Typography>
            </Box>
          </Box>
        );
      },
    },
    {
      field: "quick-actions",
      headerName: "Quick Actions",
      flex: 1,
      renderCell: (params) => {
        return (
          <Box
            sx={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              // justifyContent: "space-evenly",
              gap: "4px",
            }}
          >
            {ContainerStatsIcon("Logs", "descriptionOutline", () =>
              handleRemaiing(params.row)
            )}
            {ContainerStatsIcon("inspect", "infoOutline", () =>
              handleRemaiing(params.row)
            )}
            {ContainerStatsIcon("Stats", "signalCellular", () =>
              handleContainerStats(params.row)
            )}
            {ContainerStatsIcon("Exec Console", "terminal", () =>
              handleRemaiing(params.row)
            )}
            {ContainerStatsIcon("Attach Console", "attachFiles", () =>
              handleRemaiing(params.row)
            )}
          </Box>
        );
      },
    },
    {
      field: "stack",
      headerName: "Stack",
      flex: 1,
    },
    {
      field: "image",
      headerName: "Image",
      flex: 2,
      renderCell: RenderCell,
    },
    {
      field: "created",
      headerName: "Created",
      flex: 1,
      valueFormatter: (value) => getFormattedDate(value),
    },
    {
      field: "ipAddress",
      headerName: "IP Address",
      flex: 1,
    },
    {
      field: "publishedPorts",
      headerName: "Published Ports",
      flex: 1,
      renderCell: RenderCell,
    },
    {
      field: "ownership",
      headerName: "Ownership",
      flex: 1,
    },
  ];

  const filteredRows = useMemo(() => {
    return (
      containerList?.result?.filter((row) => {
        return row.name.toLowerCase().includes(searchValue.toLowerCase());
      }) || []
    );
  }, [containerList, searchValue]);

  return (
    <Stack
      flex={1}
      sx={{
        padding: 2,
        overflow: "auto",
      }}
      gap={2}
    >
      <Stack direction={"row"} alignItems={"center"} gap={1}>
        <Typography variant="h5" sx={{ fontWeight: 500 }}>
          Containers List
        </Typography>
        <Tooltip title="Refresh" enterDelay={1000}>
          <IconButton onClick={() => refetch()}>
            <SvgComponent
              icon="cached"
              style={{ fill: theme.palette.text.secondary }}
            />
          </IconButton>
        </Tooltip>
      </Stack>
      <Paper
        sx={{
          padding: 1,
          borderRadius: 2,
          border: `2px solid ${theme.palette.divider}`,
          boxShadow: theme.customShadows.md,
          height: "auto",
          display: "flex",
          flexDirection: "column",
          gap: 1,
          overflow: "auto",
        }}
      >
        <Stack
          direction={"row"}
          alignItems={"center"}
          justifyContent={"space-between"}
          sx={{
            padding: "12px",
            flexWrap: "wrap",
            overflowX: "auto",
            height: "auto",
            gap: 2,
          }}
        >
          <Stack direction={"row"} alignItems={"center"} gap={1}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                borderRadius: "50%",
                padding: "10px",
                backgroundColor: alpha(theme.palette.primary.light, 0.16),
              }}
            >
              <SvgComponent
                icon="container"
                style={{
                  fill: theme.palette.primary.main,
                  width: "20px",
                  height: "20px",
                }}
              />
            </Box>
            <Typography variant="h1" sx={{ fontSize: "18px", fontWeight: 500 }}>
              Containers
            </Typography>
          </Stack>
          <Stack
            flex={1}
            direction={"row"}
            alignItems={"center"}
            gap={2}
            sx={{
              flexWrap: "wrap",
            }}
          >
            <Box
              sx={{
                flex: 1,
              }}
            >
              <SearchInputs
                placeholder="Search Container"
                handleSearch={(e) => setSearchValue(e.target.value)}
                value={searchValue}
                onClear={() => setSearchValue("")}
                colorBlue={true}
              />
            </Box>
            <Stack
              direction={"row"}
              alignItems={"center"}
              sx={
                {
                  // borderRadius: "8px",
                  // border: `2px solid ${theme.palette.divider}`,
                  // paddingX: "8px",
                }
              }
            >
              <HeaderBtn
                buttonProps={{ size: "small", variant: "outlined" }}
                title="start"
                icon="playArrow"
                handleOnclick={() => {}}
                disabled={rowSelectionModel?.length === 0}
                sx={{
                  borderRight: "none",
                  borderRadius: "8px 0px 0px 8px",
                }}
              />
              <HeaderBtn
                buttonProps={{ size: "small", variant: "outlined" }}
                title="stop"
                icon="stop"
                handleOnclick={() => {}}
                disabled={rowSelectionModel?.length === 0}
                sx={{ borderRadius: "0px", borderRight: "none" }}
              />
              <HeaderBtn
                buttonProps={{ size: "small", variant: "outlined" }}
                title="kill"
                icon="penSize"
                handleOnclick={() => {}}
                disabled={rowSelectionModel?.length === 0}
                sx={{ borderRadius: "0px", borderRight: "none" }}
              />
              <HeaderBtn
                buttonProps={{ size: "small", variant: "outlined" }}
                title="Restart"
                icon="cached"
                handleOnclick={() => {}}
                disabled={rowSelectionModel?.length === 0}
                sx={{ borderRadius: "0px", borderRight: "none" }}
              />
              <HeaderBtn
                buttonProps={{ size: "small", variant: "outlined" }}
                title="Pause"
                icon="pause"
                handleOnclick={() => {}}
                disabled={rowSelectionModel?.length === 0}
                sx={{ borderRadius: "0px", borderRight: "none" }}
              />
              <HeaderBtn
                buttonProps={{ size: "small", variant: "outlined" }}
                title="Resume"
                icon="playArrow"
                handleOnclick={() => {}}
                disabled={rowSelectionModel?.length === 0}
                sx={{
                  borderRadius: "0px",
                  borderRight: "none",
                }}
              />
              <HeaderBtn
                buttonProps={{ size: "small", variant: "outlined" }}
                title="Delete"
                color="error"
                icon="delete"
                handleOnclick={() => {}}
                disabled={rowSelectionModel?.length === 0}
                sx={{
                  borderRadius: "0px 8px 8px 0px",
                }}
              />
            </Stack>
            <Stack direction={"row"} alignItems={"center"} gap={1}>
              <HeaderBtn
                title="Add Container"
                icon="add"
                handleOnclick={() => {}}
              />
              {/* <IconButton>
                <ViewWeekOutlinedIcon />
              </IconButton>
              <IconButton>
                <SvgComponent
                  icon="more_vert"
                  style={{ fill: "currentcolor" }}
                />
              </IconButton> */}
            </Stack>
          </Stack>
        </Stack>
        <Box
          sx={{
            flex: 1,
            height: "auto",
            overflowY: "auto",
          }}
        >
          <CommonDataGridTable
            columns={columns}
            rows={filteredRows.slice(
              page * rowsPerPage,
              (page + 1) * rowsPerPage
            )}
            disableColumnSorting={false}
            disableColumnMenu={false}
            checkboxSelection
            rowSelectionModel={rowSelectionModel}
            onRowSelectionModelChange={(value) =>
              setRowSelectionModel(value as number[])
            }
            loading={isLoading}
            border={true}
            headerBackgroundColor="#f2f4f7"
            tablePaginationProps={{
              count: containerList?.result?.length || 0,
              page: page,
              rowsPerPageOptions: [10, 25, 50, 100],
              rowsPerPage: rowsPerPage,
              onPageChange: (event, newPage) => {
                setPage(newPage);
              },
              onRowsPerPageChange: (event) => {
                setRowsPerPage(parseInt(event.target.value, 10));
              },
            }}
          />
        </Box>
      </Paper>
    </Stack>
  );
};

export default ContainerList;
