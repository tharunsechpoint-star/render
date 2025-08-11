import {
  Box,
  CircularProgress,
  Paper,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import React, { Fragment, useCallback, useEffect, useState } from "react";
import { getBannerList } from "./bannerService";
import SomethingWentWrong from "../../components/SomethingWentWrong";
import EmptyPage from "../../components/EmptyPage";
import type { BannerInputType, bannerListType } from "./bannerInterface";
import AppDrawer from "../../components/AppDrawer";
import BannerCard from "./BannerCard";
import { Main } from "../../components/buttons/drawer/InnerDrawer";
import HeaderBtn from "../../components/header/HeaderBtn";
import SearchInputs from "../../components/SearchInputs";
import { debounce } from "lodash";
import { useZustandStore } from "../../context/zustandStore";

const BannerList = () => {
  const theme = useTheme();
  const [openDrawer, setOpenDrawer] = useState<boolean>(false);
  const [deBounceText, setDebounceText] = useState<string>("");
  const [searchText, setSearchtext] = useState<string>("");
  const [banners, setBanners] = useState<bannerListType[]>([]);
  const [bannersErrors, setBannersErrors] = useState<BannerInputType[]>([]);
  const [apiFailed,setApiFailed] = useState(false);
  const {isCCsConnected} = useZustandStore();


  const { data: bannerList, isFetching, isError, refetch,isSuccess:isBannerSuccess } = useQuery({
    queryKey: ["getBannerList"],
    queryFn: getBannerList,
    select: (data) => {
      if (data.length === 0) {
        return [
          {
            id: 0,
            name: "",
            customText: "",
            uriGroups: [],
            fileCount: 0,
            createdAt: "",
            updatedAt: "",
          },
        ];
      }
      return data;
    },
    placeholderData: keepPreviousData,
    initialData: [],
    retry:false
  });
  useEffect(() => {
    if (bannerList.length > 0) {
      setBanners(bannerList);
    } else {
      setBannersErrors([
        {
          name: "",
          blockMessage: "",
        },
      ]);
    }
  }, [bannerList]);

  const handleRetry = useCallback(async () => {
    setApiFailed(true);
    await refetch();
  }, []);

  const debouncedHandleSearch = useCallback(
    debounce((value: string) => {
      setDebounceText(value);
    }, 500),
    []
  );

  const handleSearchText = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchtext(e.target.value);
    debouncedHandleSearch(e.target.value);
  };

  const handleSuccess = (success: boolean) => {
    if (success) {
      refetch();
    }
  };

  useEffect(() => {
    if (apiFailed && isBannerSuccess && !isError) {
      setApiFailed(false);
    }
  }, [isError, isBannerSuccess]);

  return apiFailed || isError || !isBannerSuccess  ? (
    <SomethingWentWrong onRetry={handleRetry} isLoading={isFetching} />
  ) : (
    <Main
      open={true}
      sx={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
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
              Banner
            </Typography>
          </Box>
        </Box>
        {/* <HeaderBtn
          title="Add Banner"
          icon="add_circle"
          handleOnclick={() =>
            setBanners((prev) => [
              ...prev,
              {
                id: prev.length + 1,
                name: "",
                blockMessage: "",
                attachedFiles: [],
                fileCount: 0,
                createdAt: "",
                updatedAt: "",
              },
            ])
          }
          disabled={!!ccsConfig?.ccsStatus}
        /> */}
      </Paper>
      <Stack
        sx={{
          flex: 1,
          gap: "8px",
        }}
      >
        <Box
          sx={{
            width: "100%",
            paddingX: "12px",
            marginTop: "12px",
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
              // marginX: "6px",
            }}
          >
            <Box
              sx={{
                flex: 1,
              }}
            >
              <SearchInputs
                placeholder="Search"
                value={searchText}
                handleSearch={handleSearchText}
                colorBlue
                onClear={() => {
                  setSearchtext("");
                  setDebounceText("");
                }}
              />
            </Box>
          </Paper>
        </Box>

        <Stack
          flex={1}
          sx={{
            padding: "0px 12px 12px 12px",
          }}
        >
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(378px, 1fr))",
              gap: "12px",
            }}
          >
            {bannerList?.map((item, index) => (
              <BannerCard
                key={index}
                banner={item}
                banners={banners}
                index={index}
                setBanners={setBanners}
                setBannersErrors={setBannersErrors}
                bannerErrors={bannersErrors[index]}
                isCcsConnected={isCCsConnected}
                handleSuccess={handleSuccess}
                isLoading={isFetching}
              />
            ))}
          </Box>
        </Stack>
      </Stack>
    </Main>
  );
};

export default BannerList;
