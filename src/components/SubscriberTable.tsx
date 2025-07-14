// SubscriberTable.tsx
import { useState } from 'react';
import CommonDataGridTable from './CommonDataGridTable';
import type { GridColDef, GridPaginationModel } from '@mui/x-data-grid';
import { Alert } from '@mui/material';
import EmptyPage from './EmptyPage';
import type { Subscriber } from '../pages/subscriberRateLimit/subscriberRateLimitInterface';

interface SubscriberTableProps {
Id  : number;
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
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
    page,
    pageSize,
  });

  const handlePaginationModelChange = (newPaginationModel: GridPaginationModel) => {
    setPaginationModel(newPaginationModel);
    if (newPaginationModel.page !== page) {
      onPageChange(newPaginationModel.page);
    }
    if (newPaginationModel.pageSize !== pageSize) {
      onPageSizeChange(newPaginationModel.pageSize);
      onPageChange(0); // Reset to first page when changing page size
    }
  };

  const columns: GridColDef<SubscriberRow>[] = [
    {
      field: 'id',
      headerName: 'Subscriber ID',
      flex: 1,
      minWidth: 200,
    },
    {
      field: 'subscriberId',
      headerName: 'Subscriber Name',
      flex: 1,
      minWidth: 200,
    },
  ];

  if (error) {
    return <Alert severity="error">{error.message || 'Failed to load subscribers'}</Alert>;
  }

  return (
    <CommonDataGridTable<SubscriberRow>
      columns={columns}
      rows={subscribers}
      loading={loading}
      paginationModel={paginationModel}
      onPaginationModelChange={handlePaginationModelChange}
      rowCount={totalCount}
      pageSizeOptions={[10, 25, 50]}
      paginationMode="server"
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