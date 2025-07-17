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
import type { DpiPolicyProfile } from "../dpiPolicyInterfaces";

  
  // Interface for SubscriberData to match the expected format in CreateOrEditSubscriber
  interface ProfilesListProps {
    profiles: DpiPolicyProfile[];
  }
  
  
  const ProfilesList = ({ profiles }: ProfilesListProps) => {  
    const columns: GridColDef<DpiPolicyProfile>[] = [
      {
        field: "id",
        headerName: "Profile ID",
        flex: 1,
      },
      {
        field: "name",
        headerName: "Profile Name",
        flex: 1,
      },
      {
        field: "created_at",
        headerName: "Created At",
        flex: 1,
        renderCell: (params: { row: DpiPolicyProfile }) => {
          console.log("paramss", params);
          return params.row?.created_at;
        },
      },
      {
        field: "updated_at",
        headerName: "Updated At",
        flex: 1,
        renderCell: (params: { row: DpiPolicyProfile }) => {
          return params.row?.updated_at;
        },
      },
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
          overflowX: "auto",
        }}
      >
        <Stack sx={{ flex: 1, padding: "3px 0px" }}>
          <Box
            sx={{
              flex: 1,
            }}
          >
            <CommonDataGridTable
              rows={profiles}
              columns={columns}
              showPagination={false}
            />
          </Box>
        </Stack>
      </Main>
      </>
    );
  };
  
  export default ProfilesList;
  