import {
  Box,
  Stack,
  TablePagination,
  Typography,
  useTheme,
} from "@mui/material";
import type { TablePaginationProps } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import type {
  DataGridProps,
  GridColDef,
  GridRowSpacingParams,
} from "@mui/x-data-grid";
import TablePaginationActions from "./table/TablePaginationActions";
import { useEffect } from "react";

// Define generic type parameter T without constraints
interface Props<T> extends Omit<DataGridProps, "columns" | "rows"> {
  columns: GridColDef[];
  rows: T[] | undefined;
  loading?: boolean;
  tablePaginationProps?: TablePaginationProps;
  showPagination?: boolean;
  shadowHover?: boolean;
  tableRowsPadding?: string;
  isOnlyShuntingPolicy?: boolean;
  border?: boolean;
  headerBackgroundColor?: string;
}

// Use type parameter without constraints
function CommonDataGridTable<T>({
  columns,
  rows,
  loading,
  tablePaginationProps,
  showPagination = true,
  shadowHover = true,
  tableRowsPadding,
  isOnlyShuntingPolicy = false,
  border = false,
  headerBackgroundColor = "",
  ...rest
}: Props<T>) {
  const theme = useTheme();
  const defaultPaginationProps: Pick<
    TablePaginationProps,
    "count" | "page" | "rowsPerPage" | "onPageChange" | "onRowsPerPageChange"
  > = {
    count: 0,
    page: 0,
    rowsPerPage: 30,
    onPageChange: () => {},
    onRowsPerPageChange: () => {},
  };
  return (
    <Box
      sx={{
        flex: 1,
        width: "100%",
        height: "100%",
        borderRadius: "0px 0px 8px 8px",
        display: "flex",
        flexDirection: "column",
        overflow: "auto",
      }}
    >
      <Stack
        sx={{
          flex: 1,
          overflowY: "auto",
        }}
      >
        <Box
          sx={{
            flex: isOnlyShuntingPolicy ? "auto" : 1,
            width: "100%",
            height: isOnlyShuntingPolicy ? "fit-content" : "100%",
            borderRadius: "0px 0px 8px 8px",
            display: "flex",
            flexDirection: "column",
            padding: "3px 6px",
            overflow: "auto",
            ...(tableRowsPadding && {
              paddingX: tableRowsPadding,
            }),
          }}
        >
          <DataGrid
            columns={columns}
            rows={rows}
            disableRowSelectionOnClick
            getRowId={(row) => row.id}
            checkboxSelection={false}
            loading={loading}
            columnHeaderHeight={42}
            // rowHeight={46}
            // rowSpacingType="margin"
            hideFooter={true}
            disableColumnMenu={true}
            disableColumnSorting={true}
            disableColumnResize={true}
            getRowClassName={() => "row-hover"}
            getRowSpacing={(params: GridRowSpacingParams) => ({
              top: 0,
              bottom: shadowHover ? 2 : 1,
            })}
            sx={{
              ...(!border && {
                outline: "none",
                border: "none",
              }),
              "& .MuiDataGrid-columnHeader": {
                // padding: "0px 12px",
                ...(headerBackgroundColor && {
                  backgroundColor: headerBackgroundColor,
                }),
              },
              "& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within": {
                outline: "none",
                border: "none",
              },
              "& .MuiDataGrid-cell:focus-within": {
                border: "none",
              },
              "& .MuiDataGrid-row": {
                boxShadow: theme.customShadows.sm,
                backgroundColor: "background.paper",
                borderRadius: "8px",
                overflow: "hidden",
                transition: "all 250ms ease",
                zIndex: 0,
                minHeight: "fit-content",
              },
              ...(shadowHover && {
                "& .MuiDataGrid-row:hover": {
                  transform: "scale(1.009)",
                  boxShadow: theme.customShadows.md,
                  backgroundColor: theme.palette.background.paper,
                  zIndex: 1,
                },
              }),
            }}
            {...rest}
          />
        </Box>
        {isOnlyShuntingPolicy && (
          <Box
            sx={{
              width: "100%",
              p: "8px 16px",
              margin: "24px 0",
              borderRadius: "4px",
              zIndex: 10,
              position: "relative",
            }}
          >
            <Typography
              variant="body1"
              sx={{
                fontWeight: 400,
                fontFamily: "Inter",
                fontSize: "14px",
                fontStyle: "italic",
                textAlign: "center",
              }}
            >
              Note: The default Shunting Policy is preloaded in the list. You
              can edit it by clicking the Edit button or create a new policy
              using the Create button.
            </Typography>
          </Box>
        )}
      </Stack>
      {showPagination && (
        <Box
          sx={{
            width: "100%",
            backgroundColor: "background.paper",
            p: "1px",
          }}
        >
          <TablePagination
            rowsPerPageOptions={[30, 50, 100]}
            component="div"
            SelectProps={{
              inputProps: { "aria-label": "rows per page" },
              native: true,
            }}
            ActionsComponent={TablePaginationActions}
            sx={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "end",
            }}
            {...defaultPaginationProps}
            {...tablePaginationProps}
          />
        </Box>
      )}
    </Box>
  );
}

export default CommonDataGridTable;
