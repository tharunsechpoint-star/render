import Box from "@mui/material/Box";
import {
  TablePagination,
  useTheme,
  Typography,
  CircularProgress,
} from "@mui/material";
import { DataGrid, GridOverlay } from "@mui/x-data-grid";
import type { GridColDef } from "@mui/x-data-grid";
import TablePaginationActions from "./TablePaginationActions";

type Props = {
  deviceTableData?: any;
  columns: GridColDef[];
  hideFooter?: boolean;
  handleRowClickCbk?: Function | null;
  handleCellClickCbk?: Function | null;
  loading?: boolean;
  size: number;
  setSize: (size: number) => void;
  page: number;
  onPageChange: (page: number) => void;
  rowCount?: number;
};

export default function CustomersTable({
  deviceTableData,
  columns,
  hideFooter = true,
  handleRowClickCbk = null,
  handleCellClickCbk = null,
  loading,
  setSize,
  size,
  page,
  onPageChange,
  rowCount,
}: Props) {
  const theme = useTheme();

  const handleChangePage = (
    event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    onPageChange(newPage);
  };

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setSize(parseInt(event.target.value, 10));
  };

  const handleRowClick = (params: any) => {
    if (handleRowClickCbk !== null) {
      handleRowClickCbk(params);
    }
  };

  const handleCellClick = (params: any) => {
    if (handleCellClickCbk !== null) {
      handleCellClickCbk(params);
    }
  };

  const gridKey = JSON.stringify(deviceTableData);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        minHeight: "200px",
        maxHeight: "700px",
        width: "100%",
        "& .MuiDataGrid-root": {
          border: "none",
        },
      }}
    >
      <DataGrid
        key={gridKey}
        getRowClassName={() => "row-hover"}
        rows={deviceTableData || []}
        columns={columns}
        getRowId={(row) => row.customer_id}
        hideFooter={hideFooter}
        onRowClick={handleRowClick}
        onCellClick={handleCellClick}
        rowCount={rowCount}
        loading={loading}
        disableColumnFilter={true}
        disableColumnMenu={true}
        disableColumnSorting={true}
        disableColumnResize={true}
        rowSpacingType="margin"
        density="compact"
        autoHeight
        paginationMode="server"
        onPaginationModelChange={(model) => {
          onPageChange(model.page);
          setSize(model.pageSize);
        }}
        pageSizeOptions={[5, 15, 25, 50]}
        paginationModel={{
          page,
          pageSize: size,
        }}
        slots={{
          loadingOverlay: () => (
            <GridOverlay>
              <CircularProgress />
            </GridOverlay>
          ),
          noRowsOverlay: () => {
            return (
              <GridOverlay>
                <Typography
                  variant="h6"
                  align="center"
                  sx={{
                    width: "100%",
                    padding: theme.spacing(2),
                    color: theme.palette.text.secondary,
                  }}
                >
                  No Data
                </Typography>
              </GridOverlay>
            );
          },
          pagination: () => (
            <TablePagination
              component="div"
              count={rowCount || 0}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={size}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[5, 15, 25, 50]}
              labelRowsPerPage="Rows per page:"
              SelectProps={{
                native: true,
              }}
              ActionsComponent={TablePaginationActions}
            />
          ),
        }}
        sx={{
          backgroundColor: theme.palette.background.paper,
          borderTop: `1px solid ${theme.palette.divider}`,
          flex: 1,
          overflowY: "auto",
          "& .MuiDataGrid-main": {
            overflow: "visible",
          },
          "& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within": {
            outline: "none",
          },
          "& .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within": {
            outline: "none",
          },
          "& .row-hover": {
            cursor: "pointer",
            "&:hover": {
              backgroundColor: theme.palette.action.hover,
            },
          },
          "& .MuiDataGrid-columnHeaders": {
            backgroundColor: theme.palette.background.default,
            color: theme.palette.text.primary,
            fontSize: "14px",
            fontWeight: 600,
          },
          "& .MuiDataGrid-cell": {
            borderBottom: `1px solid ${theme.palette.divider}`,
            fontSize: "14px",
          },
          "& .MuiDataGrid-row": {
            backgroundColor: theme.palette.background.paper,
          },
        }}
      />
    </Box>
  );
}
