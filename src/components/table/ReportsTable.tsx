import Box from "@mui/material/Box";
import {
  TablePagination,
  useTheme,
  Typography,
  CircularProgress,
} from "@mui/material";
import { DataGrid,  GridOverlay } from "@mui/x-data-grid";
import type { GridColDef } from "@mui/x-data-grid";
import { useState } from "react";
import TablePaginationActions from "./TablePaginationActions";
import "../../pages/alertsAndNotification/alertsAndNotification.css";

type Props = {
  deviceTableData?: any;
  columns: GridColDef[];
  hideFooter?: boolean;
  handleRowClickCbk?: Function | null;
  handleCellClickCbk?: Function | null;
  loading?: boolean;
  size: number;
  setSize: React.Dispatch<React.SetStateAction<number>>;
};

export default function ReportsTable({
  deviceTableData,
  columns,
  hideFooter = true,
  handleRowClickCbk = null,
  handleCellClickCbk = null,
  loading,
  setSize,
  size,
}: Props) {
  const theme = useTheme();

  const [page, setPage] = useState(0);
  // const [size, setSize] = useState(15);

  const handleChangePage = (
    event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setSize(parseInt(event.target.value, 10));
    setPage(0);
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
    // Add any additional logic here
  };

  const CustomLoadingOverlay = () => (
    <GridOverlay>
      <CircularProgress />
    </GridOverlay>
  );

  const NoRowsOverlay = () => {
    const theme = useTheme();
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
  };

  return (
    <Box
      sx={{
        // height: "395px",
        // height:
        //   deviceTableData.length === 0 || deviceTableData === undefined
        //     ? "150px"
        //     : "fit-content",
        height: "100%",
        width: "100%",
        position: "relative",
        overflow: "auto",
        boxShadow: theme.customShadows.md,
        backgroundColor: "background.default",
      }}
    >
      <DataGrid
        getRowClassName={() => "row-hover"}
        rows={deviceTableData ? deviceTableData : []}
        columns={columns}
        onRowClick={handleRowClick}
        onCellClick={handleCellClick}
        loading={loading}
        // checkboxSelection
        disableRowSelectionOnClick
        disableColumnMenu={true}
        disableColumnSorting={true}
        disableColumnResize={true}
        getRowId={(row) => row.id}
        hideFooter={hideFooter}
        rowSpacingType="margin"
        density="compact"
        onPaginationModelChange={(model) => {
          setPage(model.page);
          setSize && setSize(model.pageSize);
        }}
        pageSizeOptions={[5, 10, 15]}
        paginationModel={{
          page,
          pageSize: size,
        }}
        slots={{
          loadingOverlay: CustomLoadingOverlay,
          noRowsOverlay: NoRowsOverlay,
        }}
        sx={{
          "& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within": {
            outline: "none",
          },
          "&.MuiDataGrid-root": {
            "& .MuiDataGrid-columnHeader": {
              fontSize: "14px",
              fontWeight: "700",
              "& .MuiDataGrid-columnHeaderTitle": {
                fontWeight: "700",
              },
            },
            "& .MuiDataGrid-row": {
              fontSize: "15px",
              fontWeight: "500",
              outline: "none",
            },
          },
          "& .MuiDataGrid-footerContainer": {
            zIndex: 0,
          },
        }}
      />
      {!hideFooter && (
        <TablePagination
          rowsPerPageOptions={[5, 10, 15]}
          component="div"
          colSpan={3}
          count={deviceTableData ? deviceTableData.length : 0}
          rowsPerPage={size}
          page={page}
          SelectProps={{
            inputProps: {
              "aria-label": "rows per page",
            },
            native: true,
          }}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          ActionsComponent={TablePaginationActions}
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "end",
            position: "absolute",
            bottom: 3,
            left: 2,
            zIndex: 2,
            width: "calc(100% - 5px)",
            height: "50px",
            marginX: "auto",
            backgroundColor: "background.paper",
          }}
        />
      )}
    </Box>
  );
}
