import {
    alpha,
    Box,
    IconButton,
    Paper,
    Stack,
    Tooltip,
    Typography,
  } from "@mui/material";
  import type { Subscriber } from "../../subscriber/subscriberInterfaces";
  import { useState, useEffect } from "react";
  import type { ChangeEvent } from "react";
  import type { GridColDef } from "@mui/x-data-grid";
  
  import SearchInputs from "../../../components/SearchInputs";
  import CommonDataGridTable from "../../../components/CommonDataGridTable";
  import { Main } from "../../../components/buttons/drawer/InnerDrawer";
  import { useTheme } from "@mui/material";
import type { DpiPolicySubscriber } from "../dpiPolicyInterfaces";

  
  // Interface for SubscriberData to match the expected format in CreateOrEditSubscriber
  interface SubscribersListProps {
    subscribers: DpiPolicySubscriber[];
  }
  
  
  const SubscribersList = ({ subscribers }: SubscribersListProps) => {
    const theme = useTheme();
    const [searchQuery, setSearchQuery] = useState("");
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(12);
  

    // // Function to transform Subscriber to SubscriberData format
    // const transformToSubscriberData = (subscriber: Subscriber): SubscriberData => {
    //   return {
    //     name: subscriber.name,
    //     country: subscriber.country,
    //     subscriberId: subscriber.subscriberId,
    //     subscriberIps: subscriber.subscriberIps.map(ip => ({
    //       ipType: ip.ipType,
    //       ipaddress: ip.ipaddress // Convert single string to array of strings
    //     }))
    //   };
    // };
  

  
    const columns: GridColDef<Subscriber>[] = [
      {
        field: "subscriberId",
        headerName: "Subscriber ID",
        flex: 1,
        headerClassName: 'first-column-header',
        cellClassName: 'first-column-cell',
        // Add custom styling through headerAlign and align props
        headerAlign: 'left',
        align: 'left',
      },
      {
        field: "name",
        headerName: "Subscriber Name",
        flex: 1,
      },
      {
        field: "ipv4",
        headerName: "IPv4",
        flex: 1,
        renderCell: (params: { row: Subscriber }) => {
          console.log("paramss", params);
          return params.row?.subscriberIps?.filter((ip) => ip.ipType === "ipv4")
            .length || 0;
        },
      },
      {
        field: "ipv6",
        headerName: "IPv6",
        flex: 1,
        renderCell: (params: { row: Subscriber }) => {
          return params.row?.subscriberIps?.filter((ip) => ip.ipType === "ipv6")
            .length || 0;
        },
      },
    //   {
    //     field: "location",
    //     headerName: "Location",
    //     flex: 1,
    //     renderCell: (params: { row: Subscriber }) => params.row.country,
    //   },
    ];
  
    return (
      <>
        <Main
        open={true}
        sx={{
          flex: 1,
          height: "100%",
          width: "100%",
          backgroundColor: "background.contentBgColor",
          display: "flex",
          flexDirection: "column",
        //   border: `5px solid ${theme.palette.background.paper}`,
          overflowX: "auto",
        }}
      >
        <Stack sx={{ flex: 1 }}>
          <Box sx={{ padding: "3px 6px" }}>
          <Paper
            sx={{
              padding: "6px 16px",
              borderRadius: "8px",
              display: "flex",
              gap: "8px",
              alignItems: "center",
              zIndex: "2",
              boxShadow: theme.customShadows.sm,
            }}
            elevation={0}
          >
            <Box sx={{ flex: 1 }}>
              <SearchInputs
                placeholder="Search..."
                value={searchQuery}
                handleSearch={(e: ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                colorBlue
                onClear={() => setSearchQuery("")}
              />
            </Box>
            {/* <HeaderBtn
              title="Delete"
              icon="delete"
              color={"primary"}
              disabled={selectedRows.length === 0}
              handleOnclick={handleOpenDeleteModal}
            /> */}
          </Paper>
          </Box>
          <Box
            sx={{
              flex: 1,
              '& .first-column-header': {
                paddingLeft: '16px',
              },
              '& .first-column-cell': {
                paddingLeft: '16px',
              },
            }}
          >
            <CommonDataGridTable
              rows={subscribers}
              columns={columns}
              tablePaginationProps={{
                page,
                count: subscribers.length,
                onPageChange: (event, newPage) => setPage(newPage),
                rowsPerPage: rowsPerPage,
                onRowsPerPageChange: (event) =>
                  setRowsPerPage(parseInt(event.target.value, 10)),
              }}
              
            //   rowSelectionModel={selectedRows}
            //   slots={{
            //     noRowsOverlay: () => (
            //       <EmptyPage
            //         variant="other"
            //         title="No Subscribers Found"
            //         subTitle="Add subscribers to see them here"
            //         buttonComponent={
            //           <HeaderBtn
            //             title="ADD SUBSCRIBER"
            //             icon="add"
            //             handleOnclick={handleAddSubscriber}
            //           />
            //         }
            //       />
            //     ),
            //   }}
            />
          </Box>
        </Stack>
      </Main>
      </>
    );
  };
  
  export default SubscribersList;
  