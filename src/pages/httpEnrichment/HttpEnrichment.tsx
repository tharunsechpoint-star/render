import React, { useEffect, useMemo, useState } from "react";
import { Main } from "../../components/buttons/drawer/InnerDrawer";
import {
  alpha,
  Box,
  CircularProgress,
  Paper,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import SvgComponent from "../../components/SvgComponent";
import type {
  GridColDef,
  GridRenderCellParams,
  GridTreeNodeWithRender,
} from "@mui/x-data-grid";
import type { GetHttpEnrichment } from "./httpEnrichmentInterface";
import CommonDataGridTable from "../../components/CommonDataGridTable";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { CategoryFile } from "../webFiltering/UrlInterface";
import { getFilesByCategory } from "../webFiltering/urlService";
import { getSubscribers } from "./httpEnrichmentService";
import AppDrawer from "../../components/AppDrawer";
import SearchInputs from "../../components/SearchInputs";
import SomethingWentWrong from "../../components/SomethingWentWrong";

const HttpEnrichment = () => {
  const theme = useTheme();
  const [openSubscribers, setOpenSubscribers] = useState(false);
  const [rows, setRows] = useState<GetHttpEnrichment[]>([]);
  const [searchSubscribers, setSearchSubscribers] = useState("");
  const [apiFailed, setApiFailed] = useState<boolean>(false);
  const {
    data,
    isLoading: loadingFiles,
    error: filesError,
    refetch: refetchFiles,
    isSuccess: filesSuccess,
  } = useQuery<
    { data: CategoryFile[]; message: string; totalCount: number },
    Error
  >({
    queryKey: ["categoryFiles"],
    queryFn: () => getFilesByCategory("http_enrichment", 30, 0, ""),
    // select: (response) => {
    //   return response.data
    // },
    // refetchInterval: 10000,
    retry: false,
    enabled: true,
    placeholderData: keepPreviousData,
  });

  // const rows = data?.data || [];

  const {
    data: subscribers,
    isLoading,
    isSuccess: subscribersSuccess,
    refetch: refetchSubscribers,
  } = useQuery({
    queryKey: ["getSubscribers"],
    queryFn: getSubscribers,
    retry: false,
  });

  useEffect(() => {
    if (data && subscribers) {
      const totalRows: GetHttpEnrichment[] = subscribers.data.map((sub) => {
        return {
          id: sub.id,
          name: data.data[0].name,
          msisdn: sub.name,
        };
      });

      setRows(totalRows);
      // const row:GetHttpEnrichment[] = data.data.map((row)=>{
      //   return {
      //     id: row.id,
      //     ipAddress: [],
      //     msisdn:subscribers.data.map(sub=>sub.name),
      //     name:row.name
      //   }
      // })
    }
  }, [data, subscribers]);

  // const filteredSubscribers = useMemo(() => {
  //   if (subscribers) {
  //     return subscribers?.data.filter((sub) =>
  //       sub.toLowerCase().includes(searchSubscribers.toLowerCase())
  //     );
  //   }
  //   return [];
  // }, [searchSubscribers, subscribers]);

  const handleOpenSubscribers = (
    param: GridRenderCellParams<any, any, any, GridTreeNodeWithRender>
  ) => {
    console.log("clicked", param);
    setOpenSubscribers(true);
  };

  const columns: GridColDef[] = [
    {
      field: "name",
      headerName: "URL File Name",
      minWidth: 250,
      flex: 1,
    },
    // {
    //   field: "ipAddress",
    //   headerName: "IP Address Count",
    //   minWidth: 250,
    //   flex: 1,
    //   renderCell: (params) => {
    //     return (
    //       <Typography
    //         component={"p"}
    //         sx={{
    //           width: "100%",
    //           height: "100%",
    //           color: theme.palette.info.main,
    //           display: "flex",
    //           alignItems: "center",
    //           textDecoration: "underline",
    //           cursor: "pointer",
    //         }}
    //         onClick={() => handleOpenSubscribers(params)}
    //       >
    //         {params.value}
    //       </Typography>
    //     );
    //   },
    // },
    {
      field: "msisdn",
      headerName: "Subscriber Name",
      minWidth: 150,
      flex: 1,
    },
  ];
  const handleRefetch = () => {
    refetchFiles();
    refetchSubscribers();
  };
  useEffect(() => {
    if (apiFailed && filesSuccess && subscribersSuccess) {
      setApiFailed(false);
    }
  }, [subscribersSuccess, filesSuccess]);

  return loadingFiles || isLoading ? (
    <Box
      sx={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <CircularProgress />
    </Box>
  ) : apiFailed || !filesSuccess || !subscribersSuccess ? (
    <SomethingWentWrong
      onRetry={handleRefetch}
      isLoading={loadingFiles || isLoading}
    />
  ) : (
    <Main
      open={true}
      sx={{
        display: "flex",
        flexDirection: "column",
        overflowY: "auto",
      }}
    >
      <Paper
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "10px 14px",
          borderRadius: 0,
          boxShadow: theme.customShadows.sm,
        }}
      >
        <Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <Box
              sx={{
                padding: "6px",
                borderRadius: "50%",
                backgroundColor: alpha(theme.palette.primary.main, 0.16),
                color: theme.palette.primary.main,
                display: "flex",
                alignItems: "center",
              }}
            >
              <SvgComponent icon={"folder"} style={{ fill: "currentcolor" }} />
            </Box>
            <Typography
              variant={"h5"}
              sx={{
                fontWeight: 600,
                fontFamily: "Montserrat",
                fontSize: "20px",
                textTransform: "capitalize",
              }}
            >
              HTTP Enrichment
            </Typography>
          </Box>
        </Box>
      </Paper>
      <Stack
        flex={1}
        sx={{
          overflowY: "auto",
          height: "100%",
        }}
      >
        <CommonDataGridTable
          columns={columns}
          rows={rows}
          showPagination={false}
        />
      </Stack>
      <AppDrawer
        drawerOpen={openSubscribers}
        handleDrawerClose={() => setOpenSubscribers(false)}
        headerComponent={
          <Stack gap={1}>
            <Typography
              sx={{
                fontWeight: 500,
                fontSize: "14px",
                color: "text.secondary",
              }}
            >
              Subscriber List
            </Typography>
            <Typography
              sx={{
                fontWeight: 500,
                fontSize: "12px",
                // color: alpha(theme.palette.text.secondary, 0.8),
                color: "text.secondary",
              }}
            >
              {subscribers?.data.length} Subscribers
            </Typography>
          </Stack>
        }
        smallerWidth
        content={
          <Stack sx={{ paddingTop: 1, width: "100%", gap: "8px" }}>
            <SearchInputs
              value={searchSubscribers}
              handleSearch={(e) => {
                setSearchSubscribers(e.target.value);
              }}
              placeholder="Search subscriber"
              colorBlue
              onClear={() => setSearchSubscribers("")}
            />
            <Stack gap={"2px"}>
              {/* {filteredSubscribers?.map((sub) => {
                return (
                  <Paper
                    sx={{
                      padding: "8px 12px",
                      borderRadius: "8px",
                      boxShadow: theme.customShadows.md,
                    }}
                  >
                    {sub}
                  </Paper>
                );
              })} */}
            </Stack>
          </Stack>
        }
      />
    </Main>
  );
};

export default HttpEnrichment;
