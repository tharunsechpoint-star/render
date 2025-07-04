import {
  alpha,
  Box,
  CircularProgress,
  FormHelperText,
  IconButton,
  InputBase,
  Paper,
  Skeleton,
  Stack,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import type { Theme } from "@mui/material";
import React, { useEffect, useState } from "react";
import SvgComponent from "../../components/SvgComponent";
import type { BannerInputType, bannerListType } from "./bannerInterface";
import CustomOutlinedInput from "../../components/OutlinedInput";
import { useMutation } from "@tanstack/react-query";
import { createBanner, deleteBanner } from "./bannerService";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import { getFormattedDate } from "../../common/helper/helper";
import { set } from "lodash";
import ConfirmModal from "../../components/ConfirmModal";

type Props = {
  banner: bannerListType;
  banners: bannerListType[];
  index: number;
  setBanners: React.Dispatch<React.SetStateAction<bannerListType[]>>;
  bannerErrors: BannerInputType;
  setBannersErrors: React.Dispatch<React.SetStateAction<BannerInputType[]>>;
  isCcsConnected: boolean;
  handleSuccess: (success: boolean) => void;
  isLoading: boolean;
};

const BannerCard = ({
  banner,
  banners,
  setBanners,
  index,
  bannerErrors,
  setBannersErrors,
  isCcsConnected,
  handleSuccess,
  isLoading,
}: Props) => {
  const { showToast } = useToast();
  const { id, fileCount, uriGroups, ...rest } = banner;
  const { name, customText, updatedAt } = banner;
  const theme = useTheme();
  const [cardName, setCardName] = useState<string>("");
  const [cardNameError, setCardNameError] = useState<string>("");
  const [cardCustomText, setCardCustomText] = useState<string>("");
  const [isEdit, setIsEdit] = React.useState<boolean>(false);
  const [oldBanner, setOldBanner] = React.useState<bannerListType | null>(null);
  const [openConfirm, setOpenConfirm] = useState<{
    open: boolean;
    name: string;
  }>({ open: false, name: "" });

  const isEdited =
    cardName !== oldBanner?.name || cardCustomText !== oldBanner?.customText;
  const handleEdit = () => {
    setIsEdit((prev) => !prev);
  };

  useEffect(() => {
    setOldBanner(banner);
    const isObjectEmpty = Object.values(rest).every((value) => value === "");
    setIsEdit(isLoading ? false : isObjectEmpty);
  }, [banner, isLoading]);
  useEffect(() => {
    setCardName(name);
    setCardCustomText(customText);
  }, [banner]);
  const handleChangeName = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCardName(value);

    // setBanners((prev) =>
    //   prev.map((item, i) => (i === index ? { ...item, name: value } : item))
    // );
    // setBannersErrors((prev) => {
    //   const updated = [...prev];
    //   updated[index] = {
    //     ...updated[index],
    //     name: value.length < 4 ? "Name must be at least 4 characters" : "",
    //   };
    //   return updated;
    // });

    setCardNameError(
      value.length < 4 ? "Name must be at least 4 characters" : ""
    );
  };

  const handleChangebanner = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCardCustomText(value);

    // setBanners((prev) =>
    //   prev.map((item, i) =>
    //     i === index ? { ...item, customText: value } : item
    //   )
    // );

    setBannersErrors((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        blockMessage: value.trim() === "" ? "Block message is required" : "",
      };
      return updated;
    });
  };

  useEffect(() => {
    console.log("oldBanner", oldBanner);
    console.log("isEdited", isEdited);
    console.log(cardName, cardCustomText);
  }, [isLoading, oldBanner, cardName, cardCustomText, isEdit]);

  const handleConfirmDelete = () => {
    mutateBannerDelete(openConfirm.name);
  };

  const handleDelete = (name: string) => {
    if (banners.length > 0) {
      setOpenConfirm({ open: true, name });
      // setBanners((prev) => prev.filter((banner) => banner.name !== name));
      // setBannersErrors((prev) => prev.filter((banner) => banner.name !== name));
    } else {
      setIsEdit(true);
      setCardName("");
      setCardCustomText("");
      setCardNameError("");
      // setBanners((prev) =>
      //   prev.map((item, i) =>
      //     i === index ? { ...item, name: "", customText: "" } : item
      //   )
      // );

      // setBannersErrors((prev) =>
      //   prev.map((item, i) =>
      //     i === index
      //       ? {
      //           ...item,
      //           name: "Name must be at least 4 characters",
      //           customText: "Block message is required",
      //         }
      //       : item
      //   )
      // );
    }
  };

  const { mutate, isPending } = useMutation({
    mutationKey: ["createBanner"],
    mutationFn: ({
      payload,
      isEdit,
    }: {
      payload: BannerInputType;
      isEdit: boolean;
    }) => createBanner(payload, isEdit),
    onSuccess: (data) => {
      showToast(data.message, "success");
      setIsEdit(false);
      handleSuccess(true);
    },
    onError: (error: any) => {
      const err = error.response.data.message;
      showToast(err || "Something went wrong", "error");
    },
  });

  const {
    mutate: mutateBannerDelete,
    isPending: deleteingBanner,
  } = useMutation({
    mutationKey: ["deleteBanner"],
    mutationFn: (name: string) => deleteBanner(name),
    onSuccess: (data) => {
      showToast("Banner deleted successfully", "success");
      setIsEdit(false);
      setCardName("");
      setCardCustomText("");
      setCardNameError("");
      handleSuccess(true);
      setOpenConfirm({ open: false, name: "" });
    },
    onError: (error: any) => {
      const err = error.response.data.message;
      showToast(err || "Something went wrong", "error");
    },
  });

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();

    if (isSubmitDisabled) return;
    if (!isEdited) {
      setIsEdit(false);
    } else {
      console.log(name, customText);
      mutate({
        payload: { name: cardName, blockMessage: cardCustomText },
        isEdit: false,
      });
    }
    // optionally do something on save, like uploading or showing toast
  };
  const isSubmitDisabled =
    cardName.trim().length < 4 ||
    cardCustomText.trim() === "" ||
    !!cardNameError;

  return (
    <form onSubmit={handleSubmit}>
      <Paper
        sx={{
          boxShadow: theme.customShadows.md,
          borderRadius: "8px",
          padding: "24px",
          display: "flex",
          flexDirection: "column",
          gap: "24px",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Box
            sx={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "7px",
                backgroundColor: alpha(theme.palette.primary.main, 0.16),
                borderRadius: "50%",
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 18 18"
                fill="none"
              >
                <path
                  d="M10.5 1.70215V4.80005C10.5 5.22009 10.5 5.43011 10.5817 5.59055C10.6537 5.73167 10.7684 5.8464 10.9095 5.91831C11.0699 6.00005 11.28 6.00005 11.7 6.00005H14.7979M6 11.25V13.5M12 9.75V13.5M9 7.875V13.5M15 7.49117V12.9C15 14.1601 15 14.7902 14.7548 15.2715C14.539 15.6948 14.1948 16.039 13.7715 16.2548C13.2902 16.5 12.6601 16.5 11.4 16.5H6.6C5.33988 16.5 4.70982 16.5 4.22852 16.2548C3.80516 16.039 3.46095 15.6948 3.24524 15.2715C3 14.7902 3 14.1601 3 12.9V5.1C3 3.83988 3 3.20982 3.24524 2.72852C3.46095 2.30516 3.80516 1.96095 4.22852 1.74524C4.70982 1.5 5.33988 1.5 6.6 1.5H9.00883C9.55916 1.5 9.83432 1.5 10.0933 1.56217C10.3229 1.61729 10.5423 1.7082 10.7436 1.83156C10.9707 1.9707 11.1653 2.16527 11.5544 2.55442L13.9456 4.94558C14.3347 5.33473 14.5293 5.5293 14.6684 5.75636C14.7918 5.95767 14.8827 6.17715 14.9378 6.40673C15 6.66568 15 6.94084 15 7.49117Z"
                  stroke={theme.palette.primary.main}
                  // stroke-width="1.6"
                  // stroke-linecap="round"
                  // stroke-linejoin="round"
                />
              </svg>
            </Box>
            {isLoading ? (
              <Skeleton
                variant="text"
                sx={{ fontSize: "1rem", width: "100%" }}
              />
            ) : !isLoading && isEdit ? (
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <InputBase
                  value={cardName}
                  onChange={handleChangeName}
                  placeholder="Enter banner name"
                  autoFocus={index === 0 ? true : false}
                  error={!!cardNameError}
                />
                <FormHelperText error={!!cardNameError} sx={{ margin: 0 }}>
                  {cardNameError}
                </FormHelperText>
              </Box>
            ) : (
              <Typography
                sx={{
                  color: "text.secondary",
                  fontWeight: "600",
                  fontSize: "17px",
                }}
                variant="h1"
              >
                {cardName}
              </Typography>
            )}
          </Box>
          <Stack direction={"row"} sx={{ gap: "2px" }}>
            {isEdit && (
              <IconButton
                disabled={isSubmitDisabled || isCcsConnected}
                sx={{
                  color: "primary.main",
                  "&:hover": {
                    backgroundColor: alpha(theme.palette.primary.main, 0.16),
                  },
                }}
                onClick={() => {
                  if (isEdit) {
                    handleSubmit();
                  } else {
                    handleEdit();
                  }
                }}
              >
                {isPending ? (
                  <CircularProgress size={"18px"} color="primary"/>
                ) : isEdit ? (
                  <Tooltip title="Submit">
                    <SvgComponent
                      icon={"check"}
                      style={{
                        fill: "currentcolor",
                      }}
                    />
                  </Tooltip>
                ) : null}
              </IconButton>
            )}
            <Tooltip title="Clear">
              <IconButton
                onClick={() => handleDelete(name)}
                disabled={fileCount > 0 || isCcsConnected}
              >
                <SvgComponent
                  icon={"delete"}
                  style={{ fill: "currentcolor" }}
                />
              </IconButton>
            </Tooltip>
          </Stack>
        </Box>
        <Stack sx={{ gap: "6px" }}>
          {isEdit ? (
            <CustomOutlinedInput
              rows={3}
              value={cardCustomText}
              placeholder="Block message"
              onChange={handleChangebanner}
              multiline
              sx={{
                padding: "0px",
              }}
            />
          ) : (
            <Stack gap={"6px"}>
              <Typography
                sx={{
                  color: "text.secondary",
                  fontSize: "14px",
                  fontWeight: "500",
                  lineHeight: "20px",
                }}
              >
                Banner Text
              </Typography>
              <Paper
                sx={{
                  boxShadow: theme.customShadows.md,
                  borderRadius: "8px",
                  border: `1px solid ${theme.palette.divider}`,
                  padding: "10px 14px",
                  maxHeight: "108px",
                  overflowY: "auto",
                }}
              >
                {isLoading ? (
                  <Skeleton
                    variant="text"
                    sx={{ fontSize: "1rem", width: "100%" }}
                  />
                ) : (
                  customText
                )}
              </Paper>
            </Stack>
          )}
        </Stack>
        {!isEdit && (
          <Stack
            sx={{
              gap: "8px",
            }}
          >
            {newFunction(
              "Attached File",
              uriGroups.length,
              theme,
              true,
              isLoading
            )}
            {newFunction(
              "Modified Time",
              getFormattedDate(updatedAt),
              theme,
              false,
              isLoading
            )}
          </Stack>
        )}
      </Paper>
      <ConfirmModal
        open={openConfirm.open}
        handleModalClose={() => {
          setOpenConfirm({ open: false, name: "" });
        }}
        handleOperation={handleConfirmDelete}
        color={"error"}
        deleteItemName={cardName}
        headerTitle="Confirm Delete"
        headerSubText="Are you sure you want to delete this banner"
        btnTitle="Delete"
        apiLoading={deleteingBanner}
      />
    </form>
  );
};

export default BannerCard;
function newFunction(
  title: string,
  value: string | number,
  theme: Theme,
  isFile: boolean = false,
  isLoading: boolean
) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "row",
        gap: "24px",
        borderBottom: `1px solid ${theme.palette.divider}`,
        padding: "10px 0px",
        alignItems: "center",
      }}
    >
      <Typography
        variant={"h1"}
        sx={{
          fontSize: "13px",
          fontWeight: "500",
          color: "text.secondary",
        }}
      >
        {title}
      </Typography>
      {isLoading ? (
        <Skeleton variant="text" sx={{ fontSize: "1rem", width: "100%" }} />
      ) : (
        <Typography
          sx={{
            fonySize: "14px",
            lineHeight: "20px",
            textTransform: "capitalize",
            fontWeight: "400",
            textDecoration:
              value?.toString().length > 0 && isFile ? "underline" : "none",
            color: isFile ? theme.palette.info.light : "text.primary",
            flex: 1,
            marginLeft: value === 0 ? "15%" : "none",
          }}
        >
          {value?.toString().length > 0 ? value : "-"}
        </Typography>
      )}
    </Box>
  );
}
