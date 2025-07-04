import { Box, IconButton, Paper, Stack } from "@mui/material";
import React, { useState } from "react";
import { Typography } from "@mui/material";
import type { GridColDef } from "@mui/x-data-grid";
import CommonDataGridTable from "../../components/CommonDataGridTable";
import EmptyPage from "../../components/EmptyPage";
import { useTheme } from "@mui/material";
import SearchInputs from "../../components/SearchInputs";
import SvgComponent from "../../components/SvgComponent";
import HeaderBtn from "../../components/header/HeaderBtn";
import AppDrawer from "../../components/AppDrawer";
import CreateOrEditSubcriberAppGroupRateLimit from "./CreateOrEditSubcriberAppGroupRateLimit";

const SubscriberAppGroupRateLimit = () => {
  const theme = useTheme();
  const [
    subscriberAppGroupRateLimit,
    setSubscriberAppGroupRateLimit,
  ] = useState([
    // {
    //   id: 1,
    //   name: "860456789012345",
    //   AppGroupsCount: "1",
    //   ratePlan: "Basic Plan",
    //   updatedAt: "2025-06-16 12:14:51",
    // },
    // {
    //   id: 2,
    //   name: "860456789012345",
    //   AppGroupsCount: "2",
    //   ratePlan: "Premium Plan",
    //   updatedAt: "2025-06-16 12:14:51",
    // },
    // {
    //   id: 3,
    //   name: "860456789012185",
    //   AppGroupsCount: "2",
    //   ratePlan: "Basic Plan",
    //   updatedAt: "2025-06-16 12:14:51",
    // },
    // {
    //   id: 4,
    //   name: "860456789012145",
    //   AppGroupsCount: "2",
    //   ratePlan: "Premium Plan",
    //   updatedAt: "2025-06-16 12:14:51",
    // },
  ]);
  const [loading, setLoading] = useState(false);
  const [searchSubscriber, setSearchSubscriber] = useState("");
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [totalSubscriberCount, setTotalSubscriberCount] = useState<number>(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(30);
  const [openCreateModal, setOpenCreateModal] = useState(false);

  const handleSelectionChange = (newSelectionModel: string[]) => {
    setSelectedRows(newSelectionModel);
  };

  const handlePageChange = (
    event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    setPage(newPage);
  };

  const handleRowsPerPageChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0); // Reset to first page when rows per page changes
  };

  const columns: GridColDef[] = [
    {
      field: "name",
      headerName: "Subscriber ID",
      width: 150,
      flex: 1,
    },
    {
      field: "AppGroupsCount",
      headerName: "App Groups Count",
      width: 150,
      flex: 1,
    },
    {
      field: "ratePlan",
      headerName: "Rate Plan",
      width: 150,
      flex: 1,
    },
    {
      field: "updatedAt",
      headerName: "Modified At",
      width: 150,
      flex: 1,
    },
    {
      field: "action",
      headerName: "",
      width: 110,
      // flex: 1,
      renderCell: (params) => {
        return (
          <Box
            sx={{
              width: "100%",
              height: "100%",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Stack direction={"row"} spacing={1}>
              <IconButton>
                <SvgComponent
                  icon="visibility"
                  style={{ fill: "currentcolor" }}
                />
              </IconButton>
              <IconButton>
                <SvgComponent icon="edit" style={{ fill: "currentcolor" }} />
              </IconButton>
            </Stack>
          </Box>
        );
      },
    },
  ];
  return (
    <Stack
      sx={{
        flex: 1,
        gap: "4px",
      }}
    >
      <Paper
        sx={{
          padding: 2,
          borderRadius: "8px 8px 0px 0px",
          boxShadow: theme.customShadows.md,
        }}
      >
        <Typography
          variant="h1"
          sx={{
            fontWeight: "600",
            fontSize: "20px",
            lineHeight: "30px",
          }}
        >
          Subscriber App Group Rate Limit
        </Typography>
      </Paper>
      <Stack sx={{ flex: 1 }}>
        <Box sx={{ paddingX: 1 }}>
          <Paper
            sx={{
              padding: "6px 16px",
              borderRadius: "8px",
              boxShadow: theme.customShadows.md,
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            <SearchInputs
              placeholder="Search by subnet , ID"
              value={searchSubscriber}
              handleSearch={(e) => setSearchSubscriber(e.target.value)}
              colorBlue={true}
              onClear={() => setSearchSubscriber("")}
            />
            <Box>
              <HeaderBtn
                title="Delete"
                icon="delete"
                color={"error"}
                handleOnclick={() => {}}
              />
            </Box>
          </Paper>
        </Box>
        <Stack sx={{ flex: 1 }}>
          <CommonDataGridTable
            columns={columns}
            rows={subscriberAppGroupRateLimit}
            loading={loading}
            checkboxSelection
            getRowId={(row) => row.id}
            rowSelectionModel={selectedRows}
            onRowSelectionModelChange={(newSelectionModel) => {
              handleSelectionChange(newSelectionModel as string[]);
            }}
            tablePaginationProps={{
              page,
              count: subscriberAppGroupRateLimit.length, // Use the total count from API
              onPageChange: handlePageChange,
              rowsPerPage: rowsPerPage,
              onRowsPerPageChange: handleRowsPerPageChange,
            }}
            slots={{
              noRowsOverlay: () => {
                return (
                  <EmptyPage
                    title="No App Group Rate Limits Assigned!!!"
                    subTitle={
                      "Select subscribers and assign app groups with rate plans to control bandwidth usage."
                    }
                    btnText="Assign Now"
                    backgroundIcon={false}
                    onClickHandle={() => {
                      setOpenCreateModal(true);
                    }}
                  />
                );
              },
            }}
          />
        </Stack>
      </Stack>
      <AppDrawer
        biggerWidth
        drawerOpen={openCreateModal}
        title="Assign App Group Rate Limit"
        handleDrawerClose={() => setOpenCreateModal(false)}
        content={<CreateOrEditSubcriberAppGroupRateLimit />}
      />
    </Stack>
  );
};

export default SubscriberAppGroupRateLimit;
