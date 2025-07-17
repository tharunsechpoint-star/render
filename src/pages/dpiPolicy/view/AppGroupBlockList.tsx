import {
  alpha,
  Box,
  colors,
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
import type { AppGroupBlock } from "../dpiPolicyInterfaces";

// Interface for SubscriberData to match the expected format in CreateOrEditSubscriber
interface AppGroupBlockListProps {
  appGroupBlocks: AppGroupBlock[];
}

const AppGroupBlockList = ({ appGroupBlocks }: AppGroupBlockListProps) => {
  const theme = useTheme();
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(12);

  return (
    <Box
      sx={{
        flex: 1,
        height: "100%",
        width: "100%",
        backgroundColor: "background.contentBgColor",
        display: "flex",
        flexDirection: "column",
        overflowX: "auto",
        padding: "8px 8px",
      }}
    >
      <Box
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          paddingBottom: "18px",
          gap: "2px",
          overflowY: "auto",
          backgroundColor: "background.contentBgColor",
        }}
      >
        <Paper
          sx={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            borderRadius: "8px",
            justifyContent: "space-between",
            cursor: "pointer",
            boxShadow: theme.customShadows.md,
          }}
        >
          <Stack
            direction={"row"}
            justifyContent={"space-between"}
            gap={"8px"}
            alignItems={"center"}
            sx={{
              padding: "4px 16px",
            }}
          >
            <SearchInputs
              placeholder="Search App Groups"
              value={searchQuery}
              handleSearch={(e: any) => setSearchQuery(e.target.value)}
              onClear={() => setSearchQuery("")}
            />
          </Stack>
        </Paper>
        <Box
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            height: "100%",
            paddingBottom: "18px",
            overflowY: "auto",
          }}
        >
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gridTemplateRows: "min-content",
              gridColumnGap: "4px",
              gridRowGap: "2px",
            }}
          >
            {appGroupBlocks.map((appGroupBlock: AppGroupBlock, index: any) => {
              return (
                <Paper
                  key={appGroupBlock.id}
                  sx={{
                    width: "100%",
                    display: "flex",
                    borderRadius: "8px",
                    padding: "10px 16px",
                    justifyContent: "space-between",
                    cursor: "pointer",
                    boxShadow: theme.customShadows.md,
                    border: "1px solid transparent",
                    ":hover": {
                      borderColor: theme.palette.primary.main,
                      boxShadow: theme.customShadows.lg,
                      zIndex: 1,
                      "& .appGroupName": {
                        color: colors.green[700],
                      },
                      "& .MuiRadio-root": {
                        color: theme.palette.primary.main, // Change Radio color on hover
                      },
                    },
                  }}
                >
                  <Stack
                    className="appGroupName"
                    flexDirection={"row"}
                    gap={"8px"}
                    alignItems={"center"}
                    sx={{
                      flex: 1,
                      color: "text.secondary",
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: "14px",
                        fontWeight: 600,
                        lineHeight: "20px",
                        textDecoration: "underline",
                      }}
                    >
                      {appGroupBlock?.appGroup?.name}
                    </Typography>
                  </Stack>
                </Paper>
              );
            })}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default AppGroupBlockList;
