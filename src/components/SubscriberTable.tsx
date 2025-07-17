import { useState, useEffect } from "react";
import CommonDataGridTable from "./CommonDataGridTable";
import type { GridColDef } from "@mui/x-data-grid";
import { Alert } from "@mui/material";
import EmptyPage from "./EmptyPage";
import type { Subscriber } from "../pages/subscriberRateLimit/subscriberRateLimitInterface";

interface SubscriberTableProps {
  Id: number;
  searchQuery?: string;
  setOpenCreateModal: (open: boolean) => void;
  onEditClick?: (planId: number) => void;
  subscribers: Subscriber[];
  totalCount: number;
  loading?: boolean;
  error?: Error | null;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

interface SubscriberRow extends Subscriber {
  name?: string;
}

const SubscriberTable = ({
  Id,
  setOpenCreateModal,
  onEditClick,
  subscribers = [],
  totalCount = 0,
  loading = false,
  error = null,
  page = 0,
  pageSize = 10,
  onPageChange,
  onPageSizeChange,
}: SubscriberTableProps) => {
  // Remove local pagination state - use props directly
  const handlePageChange = (
    event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    onPageChange(newPage);
  };

  const handlePageSizeChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const newPageSize = parseInt(event.target.value, 10);
    onPageSizeChange(newPageSize);
  };

  const columns: GridColDef<SubscriberRow>[] = [
    {
      field: "id",
      headerName: "Subscriber ID",
      flex: 1,
      minWidth: 200,
    },
    {
      field: "subscriberId",
      headerName: "Subscriber Name",
      flex: 1,
      minWidth: 200,
    },
  ];

  if (error) {
    return (
      <Alert severity="error">
        {error.message || "Failed to load subscribers"}
      </Alert>
    );
  }

  // Create pagination props for CommonDataGridTable
  const tablePaginationProps = {
    count: totalCount,
    page: page,
    rowsPerPage: pageSize,
    onPageChange: handlePageChange,
    onRowsPerPageChange: handlePageSizeChange,
    rowsPerPageOptions: [10, 25, 50],
  };

  return (
    <CommonDataGridTable<SubscriberRow>
      columns={columns}
      rows={subscribers}
      loading={loading}
      tablePaginationProps={tablePaginationProps}
      showPagination={true}
      disableRowSelectionOnClick
      slots={{
        noRowsOverlay: () => (
          <EmptyPage
            title="No Subscribers Added Yet!!!"
            subTitle="You haven't assigned any subscribers to this plan policy yet. Add subscribers from the list to begin applying this profile's rules."
            btnText="Choose Subscribers"
            backgroundIcon={false}
            onClickHandle={() => onEditClick?.(Id) || setOpenCreateModal(true)}
          />
        ),
      }}
    />
  );
};

export default SubscriberTable;
