import React, {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  FormControl,
  FormHelperText,
  IconButton,
  Paper,
  Typography,
  useTheme,
} from "@mui/material";
import HeaderBtn from "../../components/header/HeaderBtn";
import AccordianTab from "../../components/AccordiaonTab";
import PanelItem from "../../components/PanelItem";
import { inputWidth } from "../../utils/constants";
import CustomOutlinedInput from "../../components/OutlinedInput";
import { Pattern } from "../../utils/patternEnum";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useVirtualizer } from "@tanstack/react-virtual";
import {
  createAppGroup,
  getAppCategoryList,
  getAppNameList,
  getProtoCategoryList,
  getProtoNameList,
  isAppGroupExist,
} from "./newAppGroupService";
import _ from "lodash";
import CommonLayout from "../../components/appGroup/CommonLayout";
import type { IAttrList, ICategory } from "./appGroupInterface";
import SvgComponent from "../../components/SvgComponent";

type Props = {};

const checkNameExistsDebounced = _.debounce(
  async (name: string, checkFn: (name: string) => void) => {
    checkFn(name);
  },
  500
);

const NewAppGroupCreateEdit = (props: Props) => {
  const theme = useTheme();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const { state } = location;
  const [value, setValue] = useState<number>(0);
  const [name, setName] = useState<string>("");
  const [nameError, setNameError] = useState<string>("");

  const [appActiveType, setAppActiveType] = useState<
    "Category" | "Application" | "Protocol"
  >("Category");
  const [appSearchCategory, setAppSearchCategory] = useState<string>("");
  const [appSearchText, setAppSearchText] = useState<string>("");
  const [protoActiveType, setProtoActiveType] = useState<
    "Category" | "Application" | "Protocol"
  >("Category");
  const [protoSearchCategory, setProtoSearchCategory] = useState<string>("");
  const [protoSearchText, setProtoSearchText] = useState<string>("");

  const [selectedAppCategories, setSelectedAppCategories] = useState<
    ICategory[]
  >([]);
  const [oldSelectedAppCategories, setOldSelectedAppCategories] = useState<
    ICategory[]
  >([]);
  const [oldRemovedAppCategories, setOldRemovedAppCategories] = useState<
    ICategory[]
  >([]);
  const [selectedProtoCategories, setSelectedProtoCategories] = useState<
    ICategory[]
  >([]);
  const [oldSelectedProtoCategories, setOldSelectedProtoCategories] = useState<
    ICategory[]
  >([]);
  const [oldRemovedProtoCategories, setOldRemovedProtoCategories] = useState<
    ICategory[]
  >([]);

  const [catAppSearch, setCatAppSearch] = useState<string>("");
  const [catProtoSearch, setCatProtoSearch] = useState<string>("");
  const [selectedAppCategory, setSelectedAppCategory] = useState<
    { id: number; name: string } | undefined
  >(undefined);
  const [selectedProtoCategory, setSelectedProtoCategory] = useState<
    { id: number; name: string } | undefined
  >(undefined);
  const [selectedAppNameList, setSelectedAppNameList] = useState<ICategory[]>(
    []
  );
  const [oldSelectedAppNameList, setOldSelectedAppNameList] = useState<
    ICategory[]
  >([]);
  const [oldRemovedAppNameList, setOldRemovedAppNameList] = useState<
    ICategory[]
  >([]);
  const [oldRemovedAppAttrList, setOldRemovedAppAttrList] = useState<
    IAttrList[]
  >([]);

  const [selectedProtoNameList, setSelectedProtoNameList] = useState<
    ICategory[]
  >([]);
  const [oldSelectedProtoNameList, setOldSelectedProtoNameList] = useState<
    ICategory[]
  >([]);
  const [oldRemovedProtoNameList, setOldRemovedProtoNameList] = useState<
    ICategory[]
  >([]);
  const [oldRemovedProtoAttrList, setOldRemovedProtoAttrList] = useState<
    IAttrList[]
  >([]);
  const [apiFailed, setApiFailed] = useState(false);
  const [totalAppCount, setTotalAppCount] = useState<number>(0);
  const [totalProtoCount, setTotalProtoCount] = useState<number>(0);

  const tabsArr = [
    { label: "Name", value: 0, selectCount: "" },
    {
      label: "Applications",
      value: 1,
      // selectCount: selectedApplications.length + selectedAppAttrList.length,
      selectCount: totalAppCount,
    },
    {
      label: "Protocols",
      value: 2,
      // selectCount: selectedProtocols.length + selectedProtoAttrList.length,
      selectCount: totalProtoCount,
    },
  ];
  const isAppsSelected =
    selectedAppNameList.length !== 0 || selectedAppCategories.length !== 0;
  const resetStates = () => {
    setSelectedAppCategory(undefined);
    setSelectedAppCategories([]);
    setSelectedAppNameList([]);
    setOldSelectedAppNameList([]);
    setOldRemovedAppNameList([]);
    setOldRemovedAppAttrList([]);

    setSelectedProtoCategory(undefined);
    setSelectedProtoCategories([]);
    setOldSelectedProtoCategories([]);
    setOldRemovedProtoCategories([]);
    setOldRemovedProtoNameList([]);
    setOldRemovedProtoAttrList([]);
  };
  useEffect(() => {
    if (state) {
      setValue(1);
      setName(state.editAppGroupData.name);
    }else{
      resetStates()
    }
  }, [state]);
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };
  const checkNameExists = useCallback(
    async (name: string) => {
      const data = await queryClient.fetchQuery({
        queryKey: ["isAppGroupExist", name],
        queryFn: () => isAppGroupExist(name),
      });
      if (data.result) {
        setNameError("App Group already exists");
      } else {
        setNameError("");
      }
      isNameValid(name);
    },
    [queryClient]
  );
  const isNameValid = (newName: string) => {
    const nameRegex = new RegExp(Pattern.NAME);
    const isValid = nameRegex.test(newName);
    if (isValid) {
      if (newName.length < 4) {
        setNameError("minimum 4 characters required");
      } else {
        setNameError("");
      }
    } else {
      setNameError("Special characters not allowed except '_' , '-'");
    }
  };
  const handleNameChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const newName = event.target.value;
    setName(newName);
    checkNameExistsDebounced(newName, checkNameExists);
  };

  const {
    data,
    isLoading: loadingAppcategory,
    isError: appCategoryError,
    refetch: refetchAppcat,
  } = useQuery({
    queryKey: ["appCategoryList"],
    queryFn: () => getAppCategoryList(),
    retry: false,
  });
  const appCategories = data?.data.filter((appCat) => appCat.list.length) || [];
  const totalAppCatCount = data?.totalCount || 0;

  const filteredAppCategories = useMemo(() => {
    return appCategories.filter((category) =>
      category.name.toLowerCase().includes(appSearchCategory.toLowerCase())
    );
  }, [appCategories, appSearchCategory]);

  const handleRetryAppcat = useCallback(async () => {
    setApiFailed(true); // ✅ Reset state before retrying
    await refetchAppcat();
    if (!appCategoryError) {
      setApiFailed(false); // ✅ Reset state before retrying
    }
  }, [appCategoryError]);

  const { data: selectedAppCatData } = useQuery({
    queryKey: ["selectedAppCategoryList"],
    queryFn: () => getAppCategoryList(state.editAppGroupData.id, true),
    retry: false,
    enabled: !!state,
  });
  useEffect(() => {
    if (selectedAppCatData?.data && state) {
      setSelectedAppCategories(selectedAppCatData?.data);
      setOldSelectedAppCategories(selectedAppCatData?.data);
    }
  }, [state,selectedAppCatData]);
  const {
    data: protoData,
    isLoading: loadingProtocategory,
    isError: protoCategoryError,
    refetch: refetchProtoCategory,
  } = useQuery({
    queryKey: ["protoCategoryList"],
    queryFn: () => getProtoCategoryList(),
    retry: false,
  });
  const protoCategories =
    protoData?.data.filter((category) => category.list.length) || [];
  const totalProtoCatCount = protoData?.totalCount || 0;

  const handleRetryProtoCat = useCallback(async () => {
    setApiFailed(true); // ✅ Reset state before retrying
    await refetchProtoCategory();
    if (!protoCategoryError) {
      setApiFailed(false); // ✅ Reset state before retrying
    }
  }, [protoCategoryError]);

  const filteredProtoCategories = useMemo(() => {
    return protoCategories.filter((category) =>
      category.name.toLowerCase().includes(protoSearchCategory.toLowerCase())
    );
  }, [protoCategories, protoSearchCategory]);

  const { data: selectedProtoCatData } = useQuery({
    queryKey: ["selectedProtoCategoryList"],
    queryFn: () => getProtoCategoryList(state.editAppGroupData.id, true),
    retry: false,
    enabled: !!state,
  });

  useEffect(() => {
    if (selectedProtoCatData?.data && state) {
      setSelectedProtoCategories(selectedProtoCatData?.data);
      setOldSelectedProtoCategories(selectedProtoCatData?.data);
    }
  }, [state,selectedProtoCatData]);

  const chunkSize = 2100;
  const debounceTime = 300;
  const {
    data: nameListData,
    isLoading: appNameLoading,
    refetch: refetchAppNameList,
  } = useQuery({
    queryKey: ["getAppNameList", selectedAppCategory, false],
    queryFn: () =>
      getAppNameList(
        1,
        undefined, // id
        selectedAppCategory?.id, // categoryId
        appSearchText, // search
        false, // selected
        chunkSize
      ),
    retry: false,
  });

  const appFlatData = nameListData?.data || [];

  const debouncedRefetchApp = useCallback(
    _.debounce(() => {
      refetchAppNameList();
    }, debounceTime),
    []
  );

  useEffect(() => {
    debouncedRefetchApp();
  }, [appSearchText]);

  const { data: selectedAppNameListData } = useQuery({
    queryKey: ["selectedGetAppNameList"],
    queryFn: () =>
      getAppNameList(
        1,
        state.editAppGroupData.id, // id
        selectedAppCategory?.id, // categoryId
        appSearchText, // search
        true, // selected
        chunkSize
      ),
    enabled: state ? true : false,
    retry: false,
  });

  useEffect(() => {
    if (selectedAppNameListData?.data && state) {
      const filteredApps = selectedAppNameListData.data
        .filter(
          (app) =>
            app.list.length === 0 || // keep apps with empty list
            app.list.some((attr) => attr.checkedStatus === "CHECKED") // or with at least one checked
        )
        .map((app) => ({
          ...app,
          list:
            app.list.length === 0
              ? [] // keep empty list as is
              : app.list.filter((attr) => attr.checkedStatus === "CHECKED"),
        }));

      setSelectedAppNameList(filteredApps);
      setOldSelectedAppNameList(filteredApps);
    }
  }, [state, selectedAppNameListData]);

  const {
    data: protoNameListData,
    isLoading: protoNameLoading,
    refetch: refetchProtoNameList,
  } = useQuery({
    queryKey: ["getProtoNameList", selectedProtoCategory],
    queryFn: () =>
      getProtoNameList(
        1,
        undefined, // id
        selectedProtoCategory?.id, // categoryId
        protoSearchText, // search
        false, // selected
        chunkSize
      ),
    retry: false,
  });

  const protoFlatData = protoNameListData?.data || [];

  const debouncedRefetchProto = useCallback(
    _.debounce(() => {
      refetchProtoNameList();
    }, debounceTime),
    []
  );

  useEffect(() => {
    debouncedRefetchProto();
  }, [protoSearchText]);

  const { data: selectedProtoNameListData } = useQuery({
    queryKey: ["selectedGetProtoNameList"],
    queryFn: () =>
      getProtoNameList(
        1,
        state.editAppGroupData.id, // id
        selectedProtoCategory?.id, // categoryId
        protoSearchText, // search
        true, // selected
        chunkSize
      ),
    enabled: state ? true : false,
    retry: false,
  });

  useEffect(() => {
    if (selectedProtoNameListData?.data && state) {
      console.log("selectedProtoNameListData", selectedProtoNameListData);
      const filteredProtoNames = selectedProtoNameListData.data
        .filter(
          (app) =>
            app.list.length === 0 || // keep apps with empty list
            app.list.some((attr) => attr.checkedStatus === "CHECKED") // or with at least one checked
        )
        .map((app) => ({
          ...app,
          list:
            app.list.length === 0
              ? [] // keep empty list as is
              : app.list.filter((attr) => attr.checkedStatus === "CHECKED"),
        }));
      setSelectedProtoNameList(filteredProtoNames);
      setOldSelectedProtoNameList(filteredProtoNames);
    }
  }, [state, selectedProtoNameListData]);

  const handleSubmitName = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!nameError) {
      setValue(1);
    }
  };

  useEffect(() => {
    const totalLength =
      selectedAppCategories.length + selectedAppNameList.length;
    setTotalAppCount(totalLength);
  }, [selectedAppCategories, selectedAppNameList]);

  useEffect(() => {
    const totalLength =
      selectedProtoCategories.length + selectedProtoNameList.length;
    setTotalProtoCount(totalLength);
  }, [selectedProtoCategories, selectedProtoNameList]);

  const { mutate, isPending } = useMutation({
    mutationKey: ["createAppGroup"],
    mutationFn: ({ payload, id }: { payload: any; id?: number }) =>
      createAppGroup(payload, id),
    onSuccess: (response: any) => {
      showToast("App group created successfully", "success");
      resetStates();
      navigate("/app-group");
    },
    onError: (error: any) => {
      console.log(error);
      showToast("Something went wrong", "error");
    },
  });

  const getDifferenceForApp = () => {
    // get difference between oldNameList and selectedNameList the change can be app or attribute
    // Find removed apps (present in old but not in selected)
    // Find removed attributes (present in old app's list but not in selected app's list)
    // Find removed apps (present in old but not in selected)
    // Also, if an app exists in both but some attributes are removed, treat as removed app with only those attributes
    const removedApps = oldSelectedAppNameList.flatMap((oldApp) => {
      const selectedApp = selectedAppNameList.find(
        (selApp) => selApp.id === oldApp.id
      );
      if (!selectedApp) {
        // App is fully removed
        return [oldApp];
      }
      // Find removed attributes
      const removedAttrs = oldApp.list.filter(
        (oldAttr) =>
          !selectedApp.list.some((selAttr) => selAttr.id === oldAttr.id)
      );
      if (removedAttrs.length > 0) {
        return [{ ...oldApp, list: removedAttrs }];
      }
      return [];
    });
    return { removedApps };
  };
  const getDifferenceForProto = () => {
    // get difference between oldNameList and selectedNameList the change can be app or attribute
    // Find removed apps (present in old but not in selected)
    const removedProtos = oldSelectedProtoNameList.flatMap((oldApp) => {
      const selectedProtos = selectedProtoNameList.find(
        (selApp) => selApp.id === oldApp.id
      );
      if (!selectedProtos) {
        // App is fully removed
        return [oldApp];
      }
      // Find removed attributes
      const removedAttrs = oldApp.list.filter(
        (oldAttr) =>
          !selectedProtos.list.some((selAttr) => selAttr.id === oldAttr.id)
      );
      if (removedAttrs.length > 0) {
        return [{ ...oldApp, list: removedAttrs }];
      }
      return [];
    });
    return { removedProtos };
  };


  const handleSubmit = () => {
    const appCategoryIds = selectedAppCategories.map((app) => app.id);
    const protoCategoryIds = selectedProtoCategories.map((app) => app.id);
    const appNameList = selectedAppNameList.map((nameList) => {
      return {
        appId: nameList.id,
        AttrIds: nameList.list.map((att) => att.id),
      };
    });
    const protoNameList = selectedProtoNameList.map((nameList) => {
      return {
        protoId: nameList.id,
        AttrIds: nameList.list.map((att) => att.id),
      };
    });
    const newlySelectedAppCat = selectedAppCategories
      .filter(
        (newItem) =>
          !oldSelectedAppCategories.some((oldItem) => oldItem.id === newItem.id)
      )
      .map((cat) => cat.id);

    const newlySelectedProtoCat = selectedProtoCategories
      .filter(
        (newItem) =>
          !oldSelectedProtoCategories.some(
            (oldItem) => oldItem.id === newItem.id
          )
      )
      .map((cat) => cat.id);

    const removedAppCat = oldRemovedAppCategories.map((appCat) => appCat.id);
    const removedProtoCat = oldRemovedProtoCategories.map(
      (appCat) => appCat.id
    );

    const newlySelectedAppNameList = selectedAppNameList
      .filter(
        (newItem) =>
          !oldSelectedAppNameList.some((oldItem) => oldItem.id === newItem.id)
      )
      .map((cat) => {
        return {
          appId: cat.id,
          AttrIds: cat.list.map((att) => att.id),
        };
      });
    const newlySelectedProtoNameList = selectedProtoNameList
      .filter(
        (newItem) =>
          !oldSelectedProtoNameList.some((oldItem) => oldItem.id === newItem.id)
      )
      .map((cat) => {
        return {
          protoId: cat.id,
          AttrIds: cat.list.map((att) => att.id),
        };
      });

    const removedAppNameList = getDifferenceForApp().removedApps.map((appCat) => {
      return {
        appId: appCat.id,
        AttrIds: appCat.list.map((attr) => attr.id),
      };
    });

    const removedProtoNameList = getDifferenceForProto().removedProtos.map((appCat) => {
      return {
        protoId: appCat.id,
        AttrIds: appCat.list.map((attr) => attr.id),
      };
    });
    const payload = {
      name,
      selected: {
        protoCategoryList: state ? newlySelectedProtoCat : protoCategoryIds,
        protoNameList: state ? newlySelectedProtoNameList : protoNameList,
        appAttrList: [],
        protoAttrList: [],
        appCategoryList: state ? newlySelectedAppCat : appCategoryIds,
        appNameList: state ? newlySelectedAppNameList : appNameList,
      },
      unselected: {
        protoCategoryList: removedProtoCat,
        protoNameList: removedProtoNameList,
        appAttrList: [],
        protoAttrList: [],
        appCategoryList: removedAppCat,
        appNameList: removedAppNameList,
      },
      selectAll: {
        appAttrList: false,
        appCategoryList: false,
        appNameList: false,
        protoAttrList: false,
        protoCategoryList: false,
        protoNameList: false,
      },
    };
    mutate({ payload, id: state?.editAppGroupData.id || undefined });
  };
  return (
    <Fragment>
      <Box
        sx={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          height: "56px",
          backgroundColor: "background.paper",
          padding: "8px 16px",
        }}
      >
        {/* Back Button and Title */}
        <Box
          sx={{
            display: "flex",
            gap: "8px",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Box>
            <IconButton size="small" onClick={() => navigate(-1)}
              sx={{
                transition: "transform 250ms ease-in-out",
                ":hover": {
                  transform: "rotate(90deg)",
                },
              }}
            >
              <SvgComponent icon="close" style={{ fill: "currentcolor" }} />
            </IconButton>
          </Box>
          <Box
            sx={{
              height: "46px",
              backgroundColor: "background.contentBgColor",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              borderRadius: "8px 8px 0px 0px",
              padding: "8px 16px 8px 16px",
            }}
          >
            <Typography sx={{ fontSize: "20px", fontWeight: "600" }}>
              {state ? state.editAppGroupData.name : "Create App Group"}
            </Typography>
          </Box>
        </Box>
        {/* Save Button */}
        <Box sx={{ display: "flex", gap: "8px" }}>
          <HeaderBtn
            disabled={name.length === 0 || !!nameError || isPending || !isAppsSelected}
            handleOnclick={handleSubmit}
            color={"primary"}
            title="SAVE"
            icon={"save"}
            apiLoading={isPending}
          />
        </Box>
      </Box>
      <Box
        sx={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          flex:1,
          overflowY:'auto'
        }}
      >
        <Box
          sx={{
            width: "100%",
            padding: "10px 12px 0px 12px",
          }}
        >
          <AccordianTab
            value={value}
            handleTabChange={handleTabChange}
            tabs={tabsArr}
            color="primary.main"
          />
        </Box>

        <Box
          sx={{
            width: "100%",
            padding: "0px 8px 10px 8px",
            backgroundColor: "background.bgColor",
            height: "100%",
            borderRadius: "8px",
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              backgroundColor: "#fff",
              borderRadius: "8px",
              width: "100%",
              height: "100%",
              overflowY:'auto'
            }}
          >
            <PanelItem index={0} value={value}>
              <Box
                sx={{
                  margin: "12px",
                  backgroundColor: "background.bgColor",
                  //   width: "100%",
                  padding: "8px",
                }}
              >
                <form
                  noValidate
                  autoComplete="off"
                  style={{}}
                  onSubmit={handleSubmitName}
                >
                  <FormControl
                    sx={{ width: inputWidth, gap: "6px" }}
                    error={!!nameError}
                  >
                    <label
                      htmlFor="user-name"
                      style={{
                        width: "fit-content",
                        color: theme.palette.text.primary,
                        fontSize: "13px",
                        fontWeight: "500",
                        lineHeight: "20px",
                      }}
                    >
                      Enter App Group Name
                    </label>
                    <CustomOutlinedInput
                      fullWidth
                      type={"text"}
                      placeholder="name"
                      value={name}
                      onChange={handleNameChange}
                      required
                      disabled={state ? true : false}
                    />
                    <FormHelperText id="outlined-name-helper-text">
                      {nameError}
                    </FormHelperText>
                  </FormControl>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "flex-end",
                      marginTop: "16px",
                    }}
                  >
                    <Button
                      type="submit"
                      variant="outlined"
                      color="primary"
                      disabled={nameError.length > 0 || name.length === 0}
                      //   startIcon={isPending ? <CircularProgress size={20} /> : null}
                    >
                      {/* {isPending ? "Loading..." : "Next"} */}
                      Next
                    </Button>
                  </Box>
                </form>
              </Box>
            </PanelItem>

            <PanelItem value={value} index={1}>
              <Box
                sx={{
                  width: "100%",
                  height: "100%",
                  backgroundColor: "background.bgColor",
                  overflowY:'auto'
                }}
              >
                <CommonLayout
                  isProtocol={false}
                  appActiveType={appActiveType}
                  setAppActiveType={setAppActiveType}
                  searchText={appSearchText}
                  searchCategory={appSearchCategory}
                  setSearchCategory={setAppSearchCategory}
                  setSearchText={setAppSearchText}
                  categories={filteredAppCategories}
                  loadingCategory={loadingAppcategory}
                  isError={appCategoryError}
                  selectedCategories={selectedAppCategories}
                  setSelectedCategories={setSelectedAppCategories}
                  catSearch={catAppSearch}
                  setCatSearch={setCatAppSearch}
                  selectedCategory={selectedAppCategory}
                  setSelectedCategory={setSelectedAppCategory}
                  appGrpId={state ? state.editAppGroupData.id : undefined}
                  flatData={appFlatData}
                  isLoading={appNameLoading}
                  selectedNameList={selectedAppNameList}
                  setSelectedNameList={setSelectedAppNameList}
                  handleRetryCategories={handleRetryAppcat}
                  apiFailed={apiFailed}
                  totalAppCount={totalAppCount}
                  removedCategories={oldRemovedAppCategories}
                  setRemovedCategory={setOldRemovedAppCategories}
                  oldCategories={oldSelectedAppCategories}
                  oldNameList={oldSelectedAppNameList}
                  removedNameList={oldRemovedAppNameList}
                  setRemovedNameList={setOldRemovedAppNameList}
                  setRemovedAttr={setOldRemovedAppAttrList}
                />
              </Box>
            </PanelItem>
            <PanelItem value={value} index={2}>
              <Box
                sx={{
                  width: "100%",
                  height: "100%",
                  backgroundColor: "background.bgColor",
                }}
              >
                <CommonLayout
                  isProtocol={true}
                  appActiveType={protoActiveType}
                  setAppActiveType={setProtoActiveType}
                  searchText={protoSearchText}
                  searchCategory={protoSearchCategory}
                  setSearchCategory={setProtoSearchCategory}
                  setSearchText={setProtoSearchText}
                  categories={filteredProtoCategories}
                  loadingCategory={loadingProtocategory}
                  isError={protoCategoryError}
                  selectedCategories={selectedProtoCategories}
                  setSelectedCategories={setSelectedProtoCategories}
                  catSearch={catProtoSearch}
                  setCatSearch={setCatProtoSearch}
                  selectedCategory={selectedProtoCategory}
                  setSelectedCategory={setSelectedProtoCategory}
                  appGrpId={state ? state.editAppGroupData.id : undefined}
                  flatData={protoFlatData}
                  isLoading={protoNameLoading}
                  selectedNameList={selectedProtoNameList}
                  setSelectedNameList={setSelectedProtoNameList}
                  handleRetryCategories={handleRetryProtoCat}
                  apiFailed={apiFailed}
                  totalAppCount={totalProtoCount}
                  removedCategories={oldRemovedProtoCategories}
                  setRemovedCategory={setOldRemovedProtoCategories}
                  oldCategories={oldSelectedProtoCategories}
                  oldNameList={oldSelectedProtoNameList}
                  removedNameList={oldRemovedProtoNameList}
                  setRemovedNameList={setOldRemovedProtoNameList}
                  setRemovedAttr={setOldRemovedProtoAttrList}
                />
              </Box>
            </PanelItem>
          </Box>
        </Box>
      </Box>
    </Fragment>
  );
};

export default NewAppGroupCreateEdit;
