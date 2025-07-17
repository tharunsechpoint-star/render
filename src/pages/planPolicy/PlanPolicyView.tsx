
import {
  alpha,
  Box,
  IconButton,
  Paper,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  Fragment,
} from "react";
import type { ChangeEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import type { PlanPolicyList } from "./planPolicyInterface";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { deletePlanPolicy, getAllPlanPolicy } from "./planPolicyService";
import { getFormattedDate } from "../../common/helper/helper";
import { debounce } from "lodash";
import type { GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import SvgComponent from "../../components/SvgComponent";
import AppDrawer from "../../components/AppDrawer";
import CreateOrEditPlanPolicy from "./CreateOrEditPlanPolicy";
import SomethingWentWrong from "../../components/SomethingWentWrong";
import HeaderBtn from "../../components/header/HeaderBtn";
import SearchInputs from "../../components/SearchInputs";
import CommonDataGridTable from "../../components/CommonDataGridTable";
import EmptyPage from "../../components/EmptyPage";
import ConfirmModal from "../../components/ConfirmModal";
import { useCcsConfig } from "../../hooks/useCcsConfig";
import { render } from "@testing-library/react";

const CustomNoRowsOverlay = (
  handleClick: () => void,
  disabled: boolean,
  onSuccess?: (success: boolean) => void
) => {
  const theme = useTheme();
  return (
    <Fragment>
      <EmptyPage
        backgroundIcon={false}
        variant="default"
        title="No Plan Policy are created !!"
        subTitle={"Start creating Plan Policy by adding Plan"}
        btnText="Create Plan Policy"
        onClickHandle={handleClick}
        disabled={disabled}
      />
    </Fragment>
  );
};

const fetchPolicies = async ({
  queryKey,
}: {
  queryKey: [string, number, number, string];
}) => {
  const [, chunkSize, page, searchText] = queryKey;
  const response: any = await getAllPlanPolicy(chunkSize, page, searchText);
  if (!response) throw new Error("Failed to fetch policies");

  return response.result;
};

const usePolicies = (chunkSize: number, page: number, searchText: string) => {
  return useQuery({
    queryKey: ["policies", chunkSize, page, searchText],
    queryFn: fetchPolicies,
    refetchOnWindowFocus: false, // Prevent refetch on window focus
    refetchInterval: 10000,
    placeholderData: keepPreviousData,
  });
};

const PlanPolicyView = () => {
  const location = useLocation();
  const theme = useTheme();
  const navigation = useNavigate();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  // const [planPolicyList, setPlanPolicyList] = useState<PlanPolicyList[]>([]);
  const [openDrawer, setOpenDrawer] = useState<boolean>(false);
  const [chunkSize, setChunkSize] = useState<number>(30);
  const [page, setPage] = useState<number>(0);
  const [loadingPolicies, setLoadingPolicies] = useState<boolean>(false);
  const [searchPolicies, setSearchPolicies] = useState<string>("");
  // const [policyCount, setPolicyCount] = useState<number>(0);
  const [particularPlan, setParticularPlan] = useState<PlanPolicyList | null>(
    null
  );
  const [deBounceText, setDebounceText] = useState<string>("");
  const [confirmDialogOpen, setConfirmDialogOpen] = useState<boolean>(false);
  const [apiFailed, setApiFailed] = useState(false);

  useEffect(() => {
    if (location.pathname === "/plan-policy/create") {
      setOpenDrawer(true);
    }
  }, [location.pathname]);
  const handleCloseDrawer = () => {
    setOpenDrawer(false);
    navigation(-1);
    setParticularPlan(null);
  };

  const {
    data: ccsConfig,
    isLoading: ccsLoading,
    isError: ccsError,
    error,
    refetch: refetchCcs,
  } = useCcsConfig();

  const { data, isLoading, isError, refetch: refetchPolicies } = usePolicies(
    chunkSize,
    page,
    deBounceText
  );
  const planPolicyList: PlanPolicyList[] =
    data?.data.map((item: PlanPolicyList, index: number) => {
      return {
        ...item,
        id: index,
      };
    }) || [];
  const policyCount = data?.length || 0;

  const handleOpenCreate = () => {
    navigation("/plan-policy/create");
  };
  const debouncedHandleSearch = useCallback(
    debounce((value: string) => {
      setDebounceText(value);
    }, 500),
    []
  );

  const handleSucess = async (success: boolean) => {
    if (success) {
      handleCloseDrawer();
      await refetchPolicies();
      setParticularPlan(null);
    }
  };

  const handleSearchPlan = (e: ChangeEvent<HTMLInputElement>) => {
    const text = e.target.value;
    setSearchPolicies(text);
    debouncedHandleSearch(text);
  };
  const handleChangePage = async (event: unknown, newPage: number) => {
    setPage(newPage);
    await refetchPolicies();
  };
  const handleChangeRowsPerPage = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const rowsPerPage = parseInt(event.target.value, chunkSize);
    setChunkSize(rowsPerPage);
    await refetchPolicies();
  };

  const planPolicyColumn: GridColDef[] = [
    {
      field: "name",
      headerName: "Plan Name",
      headerAlign: "center",
      minWidth: 150,
      align: "center",
      // flex: 1,
      // renderCell(params) {
      //   return renderCount(params, 0);
      // },
    },
    {
      field: "qosMode",
      headerName: "QoS Mode",
      headerAlign: "center",
      minWidth: 120,
      flex: 1,
      renderCell(params: GridRenderCellParams) {
        const isLL: boolean = params.value === "ll" || params.value === null;
        return (
          <Box
            sx={{
              width: "100%",
              height: "100%",
              display: "grid",
              placeItems: "center",
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                backgroundColor: isLL
                  ? "rgba(32, 117, 188, 0.16)"
                  : "rgba(255, 165, 0, 0.16)",
                width: "fit-content",
                padding: "8px 24px",
                borderRadius: "22px",
                justifySelf: "center",
                height: "fit-content",
                minWidth: "74px",
                justifyContent: "center",
              }}
            >
              <Typography
                sx={{
                  fontSize: "13px",
                  fontWeight: 500,
                  color: isLL ? "#2075bc" : "#FFA500",
                  textTransform: "uppercase",
                }}
              >
                {params.value === null ? "LL" : params.value}
              </Typography>
            </Box>
          </Box>
        );
      },
    },
    {
      field: "uploadLimit",
      headerName: "Upload Limit",
      headerAlign: "center",
      minWidth: 120,
      flex: 1,
      renderHeader(params) {
        return (
          <Box
            sx={{
              height: "100%",
              display: "flex",
              alignItems: "center",
              gap: "4px",
              justifySelf: "center",
            }}
          >
            <SvgComponent
              icon="straightUpwards"
              style={{ fill: theme.palette.primary.main }}
            />
            <Typography
              sx={{
                fontSize: "13px",
                fontWeight: 500,
              }}
            >
              {params.colDef.headerName}
            </Typography>
          </Box>
        );
      },
      renderCell(params: GridRenderCellParams) {
        return (
          <Box
            sx={{
              height: "100%",
              display: "flex",
              alignItems: "center",
              gap: "4px",
              justifySelf: "center",
            }}
          >
            <Typography
              sx={{
                fontSize: "13px",
                fontWeight: 500,
              }}
            >
              {params.value}{" "}
              <Typography
                component={"span"}
                sx={{
                  fontWeight: 600,
                  fontSize: "13px",
                  fontFamily: "Space Grotesk",
                  textTransform: "capitalize",
                }}
              >
                {params.row.uploadLimitType}
              </Typography>
            </Typography>
          </Box>
        );
      },
    },
    {
      field: "downloadLimit",
      headerName: "Download Limit",
      headerAlign: "center",
      minWidth: 120,
      flex: 1,
      renderHeader(params) {
        return (
          <Box
            sx={{
              height: "100%",
              display: "flex",
              alignItems: "center",
              gap: "4px",
              justifySelf: "center",
            }}
          >
            <SvgComponent
              icon="straightUpwards"
              style={{
                fill: theme.palette.primary.main,
                transform: "rotate(180deg)",
              }}
            />
            <Typography
              sx={{
                fontSize: "13px",
                fontWeight: 500,
              }}
            >
              {params.colDef.headerName}
            </Typography>
          </Box>
        );
      },
      renderCell(params: GridRenderCellParams) {
        return (
          <Box
            sx={{
              height: "100%",
              display: "flex",
              alignItems: "center",
              gap: "4px",
              justifySelf: "center",
            }}
          >
            <Typography
              sx={{
                fontSize: "13px",
                fontWeight: 500,
              }}
            >
              {params.value}{" "}
              <Typography
                component={"span"}
                sx={{
                  fontWeight: 600,
                  fontSize: "13px",
                  fontFamily: "Space Grotesk",
                  textTransform: "capitalize",
                }}
              >
                {params.row.downloadLimitType}
              </Typography>
            </Typography>
          </Box>
        );
      },
    },
    {
      field: "updatedAt",
      headerName: "Uploaded Time",
      headerAlign: "center",
      minWidth: 165,
      flex: 1,
      renderCell(param) {
        return (
          <Box
            sx={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Typography
              sx={{
                fontSize: "14px",
                color: "text.secondary",
                fontWeight: 500,
              }}
            >
              {getFormattedDate(param.value)}
            </Typography>
          </Box>
        );
      },
    },
    {
      field: "action",
      headerName: "Status",
      headerAlign: "center",
      minWidth: 120,
      flex: 1,
      renderCell(params: GridRenderCellParams) {
        const isApplied: boolean = params.row.isApplied;
        return (
          <Box
            sx={{
              width: "100%",
              height: "100%",
              display: "grid",
              placeItems: "center",
            }}
          >
            {isApplied ? (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  width: "fit-content",
                  padding: "8px 21px",
                  borderRadius: "8px",
                  justifySelf: "center",
                  height: "fit-content",
                  backgroundColor: isApplied
                    ? alpha(theme.palette.primary.main, 0.16)
                    : "none",
                }}
              >
                <Typography
                  sx={{
                    fontSize: "13px",
                    fontWeight: 500,
                    color: isApplied ? theme.palette.primary.main : "none",
                    textTransform: "capitalize",
                  }}
                >
                  {isApplied && "Attached"}
                </Typography>
              </Box>
            ) : (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <IconButton
                  sx={{}}
                  disabled={!!ccsConfig?.ccsStatus}
                  onClick={() => handleEdit(params.row)}
                >
                  <SvgComponent icon="edit" style={{ fill: "currentcolor" }} />
                </IconButton>
                <IconButton
                  sx={{}}
                  disabled={!!ccsConfig?.ccsStatus}
                  onClick={() => handleDelete(params.row)}
                >
                  <SvgComponent
                    icon="delete"
                    style={{ fill: "currentcolor" }}
                  />
                </IconButton>
              </Box>
            )}
          </Box>
        );
      },
    },
  ];
  const handleEdit = (row: PlanPolicyList) => {
    setParticularPlan(row);
    navigation("/plan-policy/create");
  };
  const handleDelete = (row: PlanPolicyList) => {
    setParticularPlan(row);
    setConfirmDialogOpen(true);
  };
  const { mutate, isPending } = useMutation({
    mutationKey: ["deletePlanPolicy"],
    mutationFn: (name: string) => deletePlanPolicy(name),
    onSuccess: async (response: any) => {
      showToast(response.message, "success", 3000);
      await refetchPolicies();
      setParticularPlan(null);
      setConfirmDialogOpen(false);
    },
    onError: (error: any) => {
      setConfirmDialogOpen(false);
      showToast(error.response.data.message, "error", 3000);
    },
  });
  const handleConfirmDialog = async () => {
    mutate(particularPlan?.name || "");
  };
  useEffect(() => {
    if (apiFailed && !ccsError && !isError) {
      setApiFailed(false); // ✅ Reset state before retrying
    }
  }, [apiFailed, isError, ccsError]);

  const handleRetry = useCallback(async () => {
    setApiFailed(true); // ✅ Reset state before retrying
    await refetchPolicies();
    await refetchCcs();
  }, [ccsError, isError]);

  return apiFailed || isError || ccsError ? (
    <SomethingWentWrong onRetry={handleRetry} isLoading={isLoading} />
  ) : (
    <Box
      sx={{
        width: "100%",
        height: "100%",
      }}
    >
      <Box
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
        <Paper
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "10px 14px",
            borderRadius: 0,
            boxShadow: theme.customShadows.sm,
          }}
        >
          <Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <Typography
                variant={"h5"}
                sx={{
                  fontWeight: 600,
                  fontFamily: "Montserrat",
                  fontSize: "20px",
                  textTransform: "capitalize",
                }}
              >
                Plan Policy
              </Typography>
            </Box>
          </Box>
          {planPolicyList.length > 0 && (
            <HeaderBtn
              title="Add Plan"
              icon="add_circle"
              handleOnclick={() => {
                navigation("/plan-policy/create");
              }}
              disabled={!!ccsConfig?.ccsStatus}
            />
          )}
        </Paper>
        <Box
          sx={{
            flex: 1,
            width: "100%",
            display: "flex",
            flexDirection: "column",
            overflow: "auto",
          }}
        >
          <Box
            sx={{
              padding: "6px 0px 0px 0px",
              flex: 1,
              overflowY: "auto",
              borderRadius: "0px 8px 8px 8px",
              backgroundColor: "transparent",
              width: "100%",
              height: "100%",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Stack
              sx={{
                flex: 1,
                width: "100%",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                overflowX: "hidden",
                gap: "6px",
              }}
            >
              <Paper
                sx={{
                  width: "100%",
                  padding: "6px 16px",
                  borderRadius: "8px",
                  display: "flex",
                  gap: "8px",
                  alignItems: "center",
                  zIndex: "2",
                  marginX: "6px",
                  boxShadow: theme.customShadows.md,
                }}
              >
                <Box
                  sx={{
                    flex: 1,
                  }}
                >
                  <SearchInputs
                    placeholder="Search"
                    value={searchPolicies}
                    handleSearch={handleSearchPlan}
                    colorBlue
                    onClear={() => {
                      setSearchPolicies("");
                      debouncedHandleSearch("");
                    }}
                  />
                </Box>
              </Paper>
              <Box
                sx={{
                  flex: 1,
                  height: "100%",
                  overflowX: "auto",
                  scrollbarWidth: "none",
                }}
              >
                <CommonDataGridTable<PlanPolicyList>
                  rows={planPolicyList}
                  columns={planPolicyColumn}
                  loading={isLoading}
                  tableRowsPadding={"6px"}
                  slots={{
                    noRowsOverlay: () =>
                      CustomNoRowsOverlay(
                        handleOpenCreate,
                        !!ccsConfig?.ccsStatus,
                        handleSucess
                      ),
                  }}
                  rowHeight={50}
                  tablePaginationProps={{
                    rowsPerPageOptions: [30, 35, 40],
                    count: policyCount,
                    page: page,
                    onPageChange: handleChangePage,
                    rowsPerPage: chunkSize,
                    onRowsPerPageChange: handleChangeRowsPerPage,
                  }}
                />
              </Box>
            </Stack>
            {/* // <UrlFiles onSuccess={onUrlFileSuccess} /> */}
          </Box>
        </Box>
      </Box>
      <AppDrawer
        drawerOpen={openDrawer}
        handleDrawerClose={handleCloseDrawer}
        title={"Create Plan Policy"}
        fullWidth
        content={
          <CreateOrEditPlanPolicy
            onSuccess={handleSucess}
            plan={particularPlan}
          />
        }
      />
      <ConfirmModal
        open={confirmDialogOpen}
        btnTitle={"Delete"}
        btnColor={"error"}
        color={"error"}
        handleModalClose={() => setConfirmDialogOpen(false)}
        handleOperation={handleConfirmDialog}
        outlineColor={"error"}
        headerTitle={"Deleting a Plan Policy"}
        headerSubText={"Are you sure you want to delete this Plan "}
        deleteItemName={particularPlan?.name || ""}
        apiLoading={isPending}
        progressColor={"#fff"}
      />
    </Box>
  );
};

export default PlanPolicyView;
