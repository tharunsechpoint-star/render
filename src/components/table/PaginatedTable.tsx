import Box from "@mui/material/Box";
import type { GridColDef, GridColumnGroupingModel } from "@mui/x-data-grid";
import { DataGrid, GridOverlay } from "@mui/x-data-grid";
import { useTheme, Typography } from "@mui/material";
import { v4 as uuidv4 } from "uuid";

type Props = {
  deviceTableData?: any;
  columns: GridColDef[];
  hideFooter?: boolean;
  loading?: boolean;
  size: number;
  setSize: (newSize: number) => void;
  page: number;
  setPage: (newPage: number) => void;
  totalCount: number;
  columnGroupingModel?: GridColumnGroupingModel;
  noDataHeight?: string;
};

export default function PaginatedTable({
  deviceTableData = [],
  columns,
  hideFooter = true,
  loading = false,
  size,
  setSize,
  page,
  setPage,
  totalCount,
  columnGroupingModel,
}: Props) {
  const theme = useTheme();

  // Add unique IDs to rows that are missing the "id" field
  const rowsWithIds = deviceTableData.map((row: any) => ({
    ...row,
    id: row.id || uuidv4(), // Use existing ID or generate a new one
  }));

  const NoRowsOverlay = () => (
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

  return (
    <Box
      sx={{
        height: rowsWithIds.length === 0 ? "200px" : "fit-content",
        width: "100%",
        position: "relative",
        overflow: "auto",
        boxShadow: theme.shadows[1],
        backgroundColor: theme.palette.background.default,
      }}
    >
      <DataGrid
        rows={rowsWithIds}
        columns={columns}
        loading={loading}
        // getRowId={(row) => row.id} // Ensure every row has a unique ID
        hideFooter={hideFooter}
        pageSizeOptions={[5, 10, 50, 100]}
        paginationModel={{
          page,
          pageSize: size,
        }}
        disableRowSelectionOnClick
        columnGroupingModel={columnGroupingModel}
        paginationMode="server"
        rowCount={totalCount}
        onPaginationModelChange={(model) => {
          setPage(model.page); // Call parent's page change handler
          setSize(model.pageSize); // Call parent's size change handler
        }}
        // Disable click functionalities
        onRowClick={() => {}}
        onCellClick={() => {}}
        sx={{
          "& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within": {
            outline: "none",
          },
          // "& .MuiDataGrid-scrollbar": {
          //   '&[aria-hidden="true"]': {
          //     display: 'none',
          //   },
          // },
        }}
        slots={{
          noRowsOverlay: NoRowsOverlay,
        }}
        // slotProps={{
        //   basePopper: {
        //     sx: {
        //       '&[aria-hidden="true"]': {
        //         display: 'none',
        //       },
        //     },
        //   },
        // }}
      />
    </Box>
  );
}
