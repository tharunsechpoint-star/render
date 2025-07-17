import React, {
  useCallback,
  useEffect,
  useState,
  useMemo,
  useRef,
} from "react";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControl,
  Grid,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Select,
  Typography,
  useTheme,
  alpha,
  Paper,
} from "@mui/material";
import type { SelectChangeEvent } from "@mui/material";
import SearchInputs from "../../components/SearchInputs";
import SvgComponent from "../../components/SvgComponent";
import protocolsData from "../../utils/category.json";
import type { IconName } from "../../utils/types";
import {
  getProtoCategoryList,
  getProtoNameList,
  getSelectedProtoAttr,
} from "../../pages/appGroup/appGroupService";
import AppDrawer from "../../components/AppDrawer";
import ApplicationList from "./ApplicationList";
import ArrowForwardIosRoundedIcon from "@mui/icons-material/ArrowForwardIosRounded";
import { ArrowDropDownIcon } from "@mui/x-date-pickers";
import { Virtuoso } from "react-virtuoso";
import type { ICategory } from "../../pages/appGroup/appGroupInterface";
import { useQuery } from "@tanstack/react-query";

// Styles for Select and MenuItem
const selectStyles = {
  width: "170px",
  height: "40px",
  fontSize: "14px",
  fontWeight: "600",
  color: "text.secondary",
  borderRadius: "8px",
  "& .MuiSelect-select": {
    height: "100%",
    borderRadius: "8px",
    py: 0,
    display: "flex",
    alignItems: "center",
    backgroundColor: "transparent",
  },
};

const menuItemStyles = {
  fontSize: "14px",
  fontWeight: "600",
  color: "text.secondary",
};

// Define an interface for the props
interface ProtocolProps {
  selectedProtocols: number[];
  onSelectedProtocolsChange: (selectedIds: number[]) => void;
  setOldSelectedProtocols: (selectedIds: number[]) => void;
  saveSelectedProtoAttrList: (protoAttrList: any[]) => void;
  // setOldSelectedProtoAttrList: (protoAttrList: any[]) => void;
  carrySelectedProtoAttrList: ICategory[];
  appGroupId: number | undefined;
}

const Protocol: React.FC<ProtocolProps> = ({
  selectedProtocols,
  onSelectedProtocolsChange,
  setOldSelectedProtocols,
  saveSelectedProtoAttrList,
  // setOldSelectedProtoAttrList,
  carrySelectedProtoAttrList,
  appGroupId,
}) => {
  const theme = useTheme();
  const [filterType, setFilterType] = useState<string>("Category");
  const [protoCategorySearch, setProtoCategorySearch] = useState<string>("");
  const [protoAttrSearch, setProtoAttrSearch] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [protocolCategories, setProtocolCategories] = useState<ICategory[]>([]);
  const [openSelectedProtocol, setOpenSelectedProtocol] = useState<boolean>(
    false
  );
  const [expandedApp, setExpandedApp] = useState<string | false>(false);
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>(
    undefined
  );
  const [protocolAttr, setProtocolAttr] = useState<ICategory[]>([]);
  const [selectedProtoAttrList, setSelectedProtoAttrList] = useState<any[]>([]);
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const dataLoading = useRef<boolean>(false);
  const observerBottom = useRef<IntersectionObserver | null>(null);
  const pageRef = useRef(page);
  // const [appGrpIdRef, setAppGrpId] = useState<number | undefined>(undefined);
  const appGrpIdRef = useRef<number | undefined>(appGroupId);
  const debounceTimeoutRef = useRef<number | null>(null);

  // Fetch protocol categories on mount
  useEffect(() => {
    // setAppGrpId(appGroupId);
    appGrpIdRef.current = appGroupId;
  }, [appGroupId]);

  useEffect(() => {
    saveSelectedProtoAttrList(selectedProtoAttrList);
  }, [saveSelectedProtoAttrList, selectedProtoAttrList]);

  useEffect(() => {
    // fetchProtocolAttr(1);
    fetchProtocolCategories();
    fetchSelectedProtocolAttr();
  }, [appGrpIdRef]);

  useEffect(() => {
    setProtocolAttr([]);
  }, [selectedCategory]);

  useEffect(() => {
    console.log("useEffect");
    fetchProtocolAttr(page);
  }, [selectedCategory, page]);

  const fetchProtocolAttr = async (
    initialOffset: number,
    categoryId?: number,
    searchParam?: string
  ) => {
    if (!hasMore) {
      return;
    }
    const currentAppGrpId = appGrpIdRef.current;
    if (dataLoading.current || initialOffset < 1) return;

    dataLoading.current = true; // Set loading to true before fetching
    console.log(totalCount, protocolAttr.length, !hasMore);
    try {
      const { data: response, msg } = await getProtoNameList(
        initialOffset,
        currentAppGrpId,
        categoryId || selectedCategory,
        searchParam
      );
      if (msg === "success") {
        const newData = response.data;
        setTotalCount(response.totalCount);

        // If no more data is returned, set hasMore to false
        if (newData.length === 0 || response.totalCount < 50) {
          setHasMore(false);
        }

        // Check if `carrySelectedProtoAttrList` is empty
        if (carrySelectedProtoAttrList.length === 0) {
          // If `carrySelectedProtoAttrList` is empty, proceed with normal flow
          setProtocolAttr((prev) => [...prev, ...newData]);
        } else {
          // If `carrySelectedProtoAttrList` is not empty, proceed with the current flow

          // Filter only `CHECKED` or `INTERMEDIATE` items from `carrySelectedProtoAttrList`
          const checkedProtoAttrList = carrySelectedProtoAttrList.filter(
            (item) =>
              item.checkedStatus === "CHECKED" ||
              item.checkedStatus === "INTERMEDIATE"
          );

          // Store `checkedProtoAttrList` into state
          console.log(checkedProtoAttrList);
          setSelectedProtoAttrList(checkedProtoAttrList);

          // Map `checkedProtoAttrList` to update `checkedStatus` for both parent and child items
          const updatedData = newData.map((item: any) => {
            // Find matching parent item that is checked
            const matchedItem = checkedProtoAttrList.find(
              (selectedItem) => selectedItem.id === item.id
            );

            // If the list is empty, maintain the parent's `CHECKED` status if it was previously checked
            if (item.list.length === 0) {
              return {
                ...item,
                checkedStatus:
                  matchedItem?.checkedStatus === "CHECKED"
                    ? "CHECKED"
                    : "UNCHECKED",
              };
            }

            // Map the `list` to update each child's `checkedStatus`
            const updatedList = item.list.map((child: any) => {
              const isChildChecked = matchedItem?.list.some(
                (selectedChild) =>
                  selectedChild.id === child.id &&
                  selectedChild.checkedStatus === "CHECKED"
              );
              return {
                ...child,
                checkedStatus: isChildChecked ? "CHECKED" : "UNCHECKED",
              };
            });

            // Determine if all children are checked
            const allChecked =
              updatedList.length > 0 &&
              updatedList.every(
                (child: any) => child.checkedStatus === "CHECKED"
              );

            // Determine if some children are checked, but not all
            const someChecked = updatedList.some(
              (child: any) => child.checkedStatus === "CHECKED"
            );

            // If all children are checked, set the parent to "CHECKED"
            // If some (but not all) are checked, set to "INTERMEDIATE"
            // Otherwise, set to "UNCHECKED"
            const parentCheckedStatus = allChecked
              ? "CHECKED"
              : someChecked
              ? "INTERMEDIATE"
              : "UNCHECKED";

            return {
              ...item,
              checkedStatus: parentCheckedStatus, // Set to "CHECKED", "INTERMEDIATE", or "UNCHECKED"
              list: updatedList,
            };
          });

          // Update state with the updated protocol attributes
          setProtocolAttr((prev) => [...prev, ...updatedData]);
          console.log("Data after processing:", updatedData);
        }
      } else {
        console.log(response);
      }
    } catch (error) {
      console.error("Error fetching protocol attributes:", error);
    } finally {
      dataLoading.current = false;
    }
  };

  const fetchSelectedProtocolAttr = async () => {
    const currentAppGrpId = appGrpIdRef.current;
    try {
      const { data: response, msg } = await getSelectedProtoAttr(
        1,
        currentAppGrpId,
        true
      );
      if (msg === "success") {
        const newData = response.data;
        console.log(newData);
        setSelectedProtoAttrList(newData || []);
        // setOldSelectedProtoAttrList(newData);
      } else {
        setSelectedProtoAttrList([]);
      }
    } catch (error) {
      setSelectedProtoAttrList([]);
      console.error("Error fetching protocol attributes:", error);
    }
  };

  // Fetch protocol categories from API
  const fetchProtocolCategories = async () => {
    const currentAppGrpId = appGrpIdRef.current;
    setLoading(true);
    try {
      const response = await getProtoCategoryList(currentAppGrpId);

      // Debugging: Log the original response and selectedProtocols

      // Set categories while respecting any pre-selected protocols
      const oldSelectedData = response.data
        .filter((category: ICategory) => category.checkedStatus === "CHECKED")
        .map((category: ICategory) => category.id); // Extract only the IDs

      setOldSelectedProtocols(oldSelectedData);
      // Update `checkedStatus` based on `selectedProtocols`
      const updatedCategories = response.data.map((category: ICategory) => ({
        ...category,
        checkedStatus:
          category.checkedStatus === "CHECKED" ||
          selectedProtocols.includes(category.id)
            ? "CHECKED"
            : "UNCHECKED",
      }));

      // Debugging: Log the updated categories

      setProtocolCategories(updatedCategories);
    } catch (error) {
      console.error("Error fetching protocol categories:", error);
    } finally {
      setLoading(false);
    }
  };

  // Memoize the list of selected protocol IDs
  const selectedProtocolIds = useMemo(() => {
    return protocolCategories
      .filter((category) => category.checkedStatus === "CHECKED")
      .map((category) => category.id);
  }, [protocolCategories]);

  // Update parent state when selected protocols change
  useEffect(() => {
    onSelectedProtocolsChange(selectedProtocolIds);
  }, [selectedProtocolIds, onSelectedProtocolsChange]);

  // Filter protocol categories based on search input
  const filteredCategories = useMemo(() => {
    return protocolCategories.filter((category) =>
      category.name.toLowerCase().includes(protoCategorySearch.toLowerCase())
    );
  }, [protocolCategories, protoCategorySearch]);

  // Map protocol icons from JSON data
  const protocolIconMap = useMemo(
    () =>
      protocolsData.category.reduce(
        (
          acc: Record<string, string>,
          item: { title: string; icon: string }
        ) => {
          acc[item.title.toLowerCase()] = item.icon.toLowerCase();
          return acc;
        },
        {}
      ),
    []
  );
  const getIconName = (name: string): IconName => {
    // Define specific mappings if needed
    const specificMappings: { [key: string]: IconName } = {
      "peer-to-peer": "peerToPeer",
      "voice-over-ip": "voip",
      "remote-control": "remotecontrol",
      "network-management": "networkmanagement",
      "advertisement-and-analytic-services": "advertisementanalyticservice",
      "health-and-fitness": "HealthAndSaftey",
      "cloud-and-cdn-services": "cloucdnservice",
      "travel-and-transportation": "traveltransportation",
      "books-and-magazines": "booksmagazines",
      "audio-entertainment": "audioentertainment",
      "m2m-and-iot": "m2miot",
      "device-security": "devicesecurity",
      "multimedia-service-providers": "multimediaservices",
      "enterprise-services": "enterpriseservices",
      "app-stores-and-os-updates": "appStoresupdates",
      "certificate-authority": "certificateauthority",
      "virtual-and-augmented-reality": "virtualaugmentedreality",
      "smart-home": "smarthome",
      "development-tools-and-services": "developmenttoolsservices",
      "search-engine": "searchengine",
      "food-and-drink": "fooddrink",
    };

    // Check if the name exists in specific mappings
    const lowerCaseName = name.toLowerCase();
    return (
      (specificMappings[lowerCaseName] as IconName) ||
      (protocolIconMap[lowerCaseName] as IconName) ||
      ("apps" as IconName)
    );
  };

  const handleDeleteProtoCatList = useCallback((id: number) => {
    setProtocolCategories((prevList) =>
      prevList.map((attr) =>
        attr.id === id ? { ...attr, checkedStatus: "UNCHECKED" } : attr
      )
    );
  }, []);

  // Toggle category check status
  const toggleCategoryCheckedStatus = useCallback((id: number) => {
    setProtocolCategories((prevState) =>
      prevState.map((category) =>
        category.id === id
          ? {
              ...category,
              checkedStatus:
                category.checkedStatus === "CHECKED" ? "UNCHECKED" : "CHECKED",
            }
          : category
      )
    );
  }, []);

  // Handle checkbox change
  const handleCategoryCheckboxChange = useCallback(
    (id: number, checked: boolean) => {
      setProtocolCategories((prevState) =>
        prevState.map((category) =>
          category.id === id
            ? { ...category, checkedStatus: checked ? "CHECKED" : "UNCHECKED" }
            : category
        )
      );
    },
    []
  );

  const removeAllSelected = (filterType: string) => {
    if (filterType === "Category") {
      setProtocolCategories((prevState) =>
        prevState.map((category) => ({
          ...category,
          checkedStatus: "UNCHECKED",
        }))
      );
    }
  };

  // Handle filter type selection change
  const handleFilterTypeChange = useCallback(
    (event: SelectChangeEvent<string>) => {
      setFilterType(event.target.value);
      setProtoCategorySearch("");
      setProtoAttrSearch("");
    },
    []
  );

  const handleCategoryClick = (app: ICategory) => {
    console.log(app.list.length);
    setTotalCount(app.list.length);
    setHasMore(true);
    setSelectedCategory(app.id);
    setPage(1);
    // setProtocolAttr([]);
    // fetchProtocolAttr(1, id);
  };

  const handleAllCategorySelect = () => {
    setTotalCount(0);
    setHasMore(true);
    setSelectedCategory(undefined);
    setPage(1);
    // setProtocolAttr([]);
    // fetchProtocolAttr(1, undefined);
  };

  const searchProtoAttrList = (searchParam: string) => {
    setProtoAttrSearch(searchParam);
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    debounceTimeoutRef.current = setTimeout(() => {
      setProtocolAttr([]);
      console.log("Search Param:", searchParam);
      setProtoAttrSearch(searchParam);
      if (searchParam === "") {
        fetchProtocolAttr(1, undefined, searchParam);
      } else {
        fetchProtocolAttr(1, undefined, searchParam);
      }
    }, 300);
  };

  const handleAccordionChange = (panel: string) => (
    event: React.SyntheticEvent,
    isExpanded: boolean
  ) => {
    setExpandedApp(isExpanded ? panel : false);
  };

  useEffect(() => {
    pageRef.current = page; // Sync ref with state whenever `page` updates
  }, [page]);

  const loadMore = useCallback(() => {
    if (totalCount < 50) {
      setHasMore(false);
      return;
    }
    return setTimeout(() => {
      const incNum = pageRef.current + 50;
      setPage(incNum);
      console.log(selectedCategory);
      // fetchProtocolAttr(incNum,selectedCategory);
    }, 500);
  }, [selectedCategory, totalCount]);

  // const lastItemRef = useCallback(
  //   (node: any) => {
  //     if (dataLoading.current) return; // Don't observe if already loading
  //     if (observerBottom.current) observerBottom.current.disconnect();

  //     observerBottom.current = new IntersectionObserver((entries) => {
  //       // Only trigger if intersecting and more data is available
  //       if (entries[0].isIntersecting && hasMore && !dataLoading.current) {
  //         const nextPage = pageRef.current + 12;
  //         setPage(nextPage); // Update state with the new page
  //         fetchProtocolAttr(nextPage);
  //       }
  //     });

  //     if (node) observerBottom.current.observe(node);
  //   },
  //   [hasMore, appGrpIdRef]
  // );

  const handleProtoAttrCheckboxChange = useCallback((appId: number) => {
    setProtocolAttr((prevState) =>
      prevState.map((app) => {
        if (app.id === appId) {
          const newCheckedStatus =
            app.checkedStatus === "CHECKED" ? "UNCHECKED" : "CHECKED";

          // If the newCheckedStatus is CHECKED, add/update in selected list; otherwise, remove from it
          setSelectedProtoAttrList((selectedList) => {
            const existingIndex = selectedList.findIndex(
              (item) => item.id === appId
            );

            // If parent is being checked
            if (newCheckedStatus === "CHECKED") {
              const updatedApp = {
                ...app,
                checkedStatus: "CHECKED",
                list: app.list.map((attr: any) => ({
                  ...attr,
                  checkedStatus: "CHECKED",
                })),
              };

              // If parent already exists in selected list, update it
              if (existingIndex !== -1) {
                selectedList[existingIndex] = updatedApp;
              } else {
                // If parent doesn't exist, add it
                selectedList.push(updatedApp);
              }
            } else {
              // If parent is being unchecked, remove it from the selected list
              if (existingIndex !== -1) {
                selectedList.splice(existingIndex, 1);
              }
            }

            // Return the updated selected list
            return [...selectedList];
          });

          // Update the parent and children check status in protocol attributes
          return {
            ...app,
            checkedStatus: newCheckedStatus,
            list: app.list.map((attr: any) => ({
              ...attr,
              checkedStatus: newCheckedStatus,
            })),
          };
        }
        return app;
      })
    );
  }, []);

  const handleProtoAttrListCheckboxChange = useCallback(
    (appId: number, attrId: number) => {
      setProtocolAttr((prevState) =>
        prevState.map((app) => {
          if (app.id === appId) {
            const updatedList = app.list.map((attr: any) =>
              attr.id === attrId
                ? {
                    ...attr,
                    checkedStatus:
                      attr.checkedStatus === "CHECKED"
                        ? "UNCHECKED"
                        : "CHECKED",
                  }
                : attr
            );

            // Check if all or some items are checked to update the parent's status
            const allChecked = updatedList.every(
              (attr: any) => attr.checkedStatus === "CHECKED"
            );
            const someChecked = updatedList.some(
              (attr: any) => attr.checkedStatus === "CHECKED"
            );

            // Update the selected protocol name list
            setSelectedProtoAttrList((selectedList) => {
              if (allChecked || someChecked) {
                const updatedApp = {
                  ...app,
                  list: updatedList.filter(
                    (attr: any) => attr.checkedStatus === "CHECKED"
                  ),
                  checkedStatus: allChecked ? "CHECKED" : "INTERMEDIATE",
                };
                const index = selectedList.findIndex(
                  (item) => item.id === appId
                );

                if (index !== -1) {
                  selectedList[index] = updatedApp;
                } else {
                  selectedList.push(updatedApp);
                }

                return [...selectedList];
              } else {
                return selectedList.filter((item) => item.id !== appId);
              }
            });

            return {
              ...app,
              list: updatedList,
              checkedStatus: allChecked
                ? "CHECKED"
                : someChecked
                ? "INTERMEDIATE"
                : "UNCHECKED",
            };
          }
          return app;
        })
      );
    },
    []
  );
  const handleDeleteProtoAttr = useCallback(
    (appId: number, attrId?: number) => {
      setProtocolAttr((prevState) =>
        prevState.map((app) => {
          if (app.id === appId) {
            // If attrId is passed, handle child deletion
            if (attrId !== undefined) {
              // Update the list by marking the deleted attribute as "UNCHECKED"
              const updatedList = app.list.map((attr: any) => ({
                ...attr,
                checkedStatus:
                  attr.id === attrId ? "UNCHECKED" : attr.checkedStatus,
              }));

              // Check if all children are unchecked or some are checked
              const allUnchecked = updatedList.every(
                (attr: any) => attr.checkedStatus === "UNCHECKED"
              );
              const someChecked = updatedList.some(
                (attr: any) => attr.checkedStatus === "CHECKED"
              );

              // Update the ProtocolNameList in ProtocolAttr
              setProtocolAttr((protocolList) =>
                protocolList.map((protoApp) => {
                  if (protoApp.id === appId) {
                    return {
                      ...protoApp,
                      list: updatedList,
                      checkedStatus: allUnchecked
                        ? "UNCHECKED"
                        : someChecked
                        ? "INTERMEDIATE"
                        : "CHECKED",
                    };
                  }
                  return protoApp;
                })
              );

              // Update the selected list by keeping all items but only updating their status
              setSelectedProtoAttrList((prevList) => {
                const updatedApp = {
                  ...app,
                  list: updatedList, // Ensure the full list is kept
                  checkedStatus: allUnchecked
                    ? "UNCHECKED"
                    : someChecked
                    ? "INTERMEDIATE"
                    : "CHECKED",
                };

                const appIndex = prevList.findIndex(
                  (item) => item.id === appId
                );
                if (appIndex !== -1) {
                  prevList[appIndex] = updatedApp; // Update existing item
                } else {
                  prevList.push(updatedApp); // Add if not present
                }
                return [...prevList];
              });

              return {
                ...app,
                list: updatedList,
                checkedStatus: allUnchecked
                  ? "UNCHECKED"
                  : someChecked
                  ? "INTERMEDIATE"
                  : "CHECKED",
              };
            } else {
              // Handle parent deletion (uncheck parent and all children)
              setProtocolAttr((protocolList) =>
                protocolList.map((protoApp) =>
                  protoApp.id === appId
                    ? {
                        ...protoApp,
                        checkedStatus: "UNCHECKED",
                        list: protoApp.list.map((attr: any) => ({
                          ...attr,
                          checkedStatus: "UNCHECKED",
                        })),
                      }
                    : protoApp
                )
              );

              // Update the selectedProtoAttrList accordingly
              setSelectedProtoAttrList((prevList) =>
                prevList.map((app) =>
                  app.id === appId
                    ? {
                        ...app,
                        checkedStatus: "UNCHECKED",
                        list: app.list.map((attr: any) => ({
                          ...attr,
                          checkedStatus: "UNCHECKED",
                        })),
                      }
                    : app
                )
              );

              return {
                ...app,
                checkedStatus: "UNCHECKED",
                list: app.list.map((attr: any) => ({
                  ...attr,
                  checkedStatus: "UNCHECKED",
                })),
              };
            }
          }
          return app;
        })
      );
    },
    []
  );

  return (
    <>
      {/* Main Content */}
      <Box
        sx={{
          padding: "0px 16px",
          display: "flex",
          flexDirection: "column",
          overflowY: "auto",
          gap: 1,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            backgroundColor: "background.paper",
            borderRadius: "0px 0px 8px 8px",
            padding: "8px",
            gap: 2,
          }}
        >
          {/* Filter Type Select */}
          <FormControl variant="filled" sx={{}}>
            <Select
              variant="filled"
              value={filterType}
              onChange={handleFilterTypeChange}
              displayEmpty
              id="protocol-select"
              disableUnderline
              inputProps={{ "aria-label": "Select option" }}
              sx={selectStyles}
              startAdornment={
                <Box
                  sx={{
                    display: "grid",
                    placeItems: "center",
                    marginRight: "8px",
                  }}
                >
                  <SvgComponent
                    icon={"apps"}
                    style={{ fill: theme.palette.info.light }}
                  />
                </Box>
              }
            >
              {/* <MenuItem value="" disabled sx={menuItemStyles}>
                Choose By: Category
              </MenuItem> */}
              <MenuItem value="Category" sx={menuItemStyles}>
                Category
              </MenuItem>
              <MenuItem value="Protocol" sx={menuItemStyles}>
                Protocol
              </MenuItem>
            </Select>
          </FormControl>

          {/* Search Input */}
          <Box sx={{ flex: 1 }}>
            <SearchInputs
              placeholder={
                filterType === "Category"
                  ? "Search Protocol Category"
                  : "Search Protocol"
              }
              value={
                filterType === "Category"
                  ? protoCategorySearch
                  : protoAttrSearch
              }
              handleSearch={(e: React.ChangeEvent<HTMLInputElement>) =>
                filterType === "Category"
                  ? setProtoCategorySearch(e.target.value)
                  : // : setProtoAttrSearch(e.target.value)
                    searchProtoAttrList(e.target.value)
              }
            />
          </Box>

          {/* Items Selected Indicator */}
          <Typography
            onClick={() => {
              setOpenSelectedProtocol(true);
            }}
            sx={{
              whiteSpace: "nowrap",
              fontWeight: "600",
              fontSize: "14px",
              textDecoration: "underline",
              color: "primary.main",
              cursor: "pointer",
            }}
          >
            {selectedProtocolIds.length +
              selectedProtoAttrList.filter(
                (item) => item.checkedStatus === "CHECKED"
              ).length}{" "}
            Item[s] Selected
          </Typography>
        </Box>

        {/* Loader or Category List */}
        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", my: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            {filterType === "Category" ? (
              <Box
                sx={{
                  mt: 1,
                  display: "grid",
                  gridTemplateColumns: "repeat(4, 1fr)",
                  gap: "4px",
                  flex: 1,
                  overflowY: "auto",
                  pb: 0.5,
                }}
              >
                {filteredCategories.map((category, index) => (
                  <List
                    key={index}
                    sx={{
                      width: "100%",
                      bgcolor: "background.paper",
                      padding: 0,
                      height: "56px",
                      boxShadow: 1,
                      borderRadius: "8px",
                    }}
                  >
                    <ListItem disablePadding>
                      <ListItemButton
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          height: "100%",
                          padding: "8px 16px",
                        }}
                        role={undefined}
                        onClick={() => toggleCategoryCheckedStatus(category.id)}
                        dense
                        disableRipple
                      >
                        <ListItemIcon sx={{ minWidth: "24px" }}>
                          <IconButton edge="start" aria-label="icon">
                            <SvgComponent
                              icon={getIconName(category.name) as IconName}
                              style={{ fill: "currentcolor" }}
                            />
                          </IconButton>
                        </ListItemIcon>
                        <ListItemText
                          sx={{
                            color: "text.primary",
                            "& .MuiTypography-root": {
                              fontSize: "14px",
                              fontWeight: 600,
                            },
                          }}
                          id={`checkbox-list-label-${category.id}`}
                          primary={category.name}
                        />
                        <Checkbox
                          edge="end"
                          checked={category.checkedStatus === "CHECKED"}
                          onChange={(e) =>
                            handleCategoryCheckboxChange(
                              category.id,
                              e.target.checked
                            )
                          }
                          tabIndex={-1}
                          disableRipple
                          inputProps={{
                            "aria-labelledby": `checkbox-list-label-${category.id}`,
                          }}
                        />
                      </ListItemButton>
                    </ListItem>
                  </List>
                ))}
              </Box>
            ) : (
              <Box sx={{ mt: 1, overflowY: "hidden" }}>
                <Box sx={{ height: "100%" }}>
                  <Box sx={{ flexGrow: 1, height: "100%", overflow: "hidden" }}>
                    <Grid
                      container
                      columnSpacing={1}
                      sx={{
                        height: "100%",
                        overflowY: "hidden",
                      }}
                    >
                      <Grid
                        item
                        xs={4}
                        sx={{
                          height: "100%",
                          overflowY: "auto",
                          paddingBottom: "4px",
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            backgroundColor: "background.paper",
                            padding: "0px 16px",
                            marginBottom: "4px",
                            borderRadius: "4px",
                            boxShadow: theme.customShadows.md,
                            cursor: "pointer",
                          }}
                          onClick={handleAllCategorySelect}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              height: "44px",
                            }}
                          >
                            <Typography
                              sx={{
                                color: "text.secondary",
                                fontSize: "14px",
                                fontWeight: "700",
                              }}
                            >
                              All Category
                            </Typography>
                          </Box>
                        </Box>
                        <List dense sx={{ width: "100%", padding: "0px" }}>
                          {filteredCategories
                            .filter((item) => item.list?.length > 0)
                            .map((app, index) => (
                              <ApplicationList
                                isProtocol={true}
                                key={app.id}
                                icon1={
                                  <ArrowForwardIosRoundedIcon
                                    sx={{ fontSize: "1rem" }}
                                  />
                                }
                                icon2={
                                  <SvgComponent
                                    icon={getIconName(app.name) as IconName}
                                    style={{ fill: "currentcolor" }}
                                  />
                                }
                                elem={app}
                                onClick={() => handleCategoryClick(app)}
                                isSelected={selectedCategory === app.id}
                                totalCount={app.list?.length}
                              />
                            ))}
                        </List>
                      </Grid>
                      <Grid
                        item
                        xs={8}
                        sx={{
                          height: "100%",
                          overflowY: "auto",
                          paddingBottom: "4px",
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "4px",
                            overflowY: "hidden",
                            height: "100%",
                          }}
                        >
                          <Paper
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              height: "44px",
                              borderRadius: "4px",
                              padding: "0px 16px",
                              boxShadow: theme.customShadows.md,
                            }}
                          >
                            <Typography
                              sx={{
                                color: "text.secondary",
                                fontSize: "14px",
                                fontWeight: "700",
                              }}
                            >
                              Application Name
                            </Typography>
                          </Paper>
                          <Box
                            sx={{
                              flex: 1,
                              display: "flex",
                              flexDirection: "column",
                              overflowY: "auto",
                              height: "100%",
                            }}
                          >
                            <Virtuoso
                              style={{ height: "100%" }}
                              data={protocolAttr}
                              // endReached={
                              //   hasMore ? loadMore : undefined
                              // }
                              // increaseViewportBy={300}
                              totalCount={totalCount}
                              itemContent={(index, app) => {
                                return (
                                  <ListItem
                                    disablePadding
                                    sx={{
                                      borderRadius: "8px",
                                      minHeight: "56px",
                                      marginBottom: "1px",
                                      backgroundColor: "background.paper",
                                      boxShadow: "none",
                                    }}
                                  >
                                    <Accordion
                                      expanded={expandedApp === `app-${app.id}`}
                                      onChange={handleAccordionChange(
                                        `app-${app.id}`
                                      )}
                                      disableGutters
                                      square
                                      elevation={0}
                                      sx={{
                                        width: "100%",
                                        borderRadius: "8px",
                                        backgroundColor: "background.paper",
                                        border: "none",
                                        transition: "all 300ms ease-in",
                                        boxShadow: theme.customShadows.md,
                                        "&:before": {
                                          display: "none",
                                        },
                                      }}
                                    >
                                      <AccordionSummary
                                        expandIcon={<ArrowDropDownIcon />}
                                        aria-controls={`panel-${app.id}-content`}
                                        id={`panel-${app.id}-header`}
                                        sx={{
                                          ".MuiAccordionSummary-content": {
                                            margin: 0,
                                          },
                                          minHeight: "56px",
                                          borderRadius: "8px",
                                        }}
                                      >
                                        <Box
                                          sx={{
                                            borderRadius: "10px",
                                            padding: "0px",
                                          }}
                                        >
                                          <Box
                                            sx={{
                                              display: "flex",
                                              alignItems: "center",
                                              gap: ".5rem",
                                            }}
                                          >
                                            <Checkbox
                                              disableRipple
                                              checked={
                                                app.checkedStatus === "CHECKED"
                                              }
                                              indeterminate={
                                                app.checkedStatus ===
                                                "INTERMEDIATE"
                                              }
                                              onChange={() =>
                                                handleProtoAttrCheckboxChange(
                                                  app.id
                                                )
                                              }
                                              onClick={(event) =>
                                                event.stopPropagation()
                                              }
                                            />
                                            <Typography
                                              sx={{
                                                fontSize: "15px",
                                                fontWeight:
                                                  expandedApp ===
                                                  `app-${app.id}`
                                                    ? "600"
                                                    : "500",
                                              }}
                                            >
                                              {app.name}
                                            </Typography>
                                          </Box>
                                        </Box>
                                      </AccordionSummary>
                                      <AccordionDetails
                                        sx={{
                                          padding: "4px",
                                          transition: "all 300ms ease-in",
                                        }}
                                      >
                                        <Box
                                          sx={{
                                            padding: "8px 16px",
                                            backgroundColor:
                                              "background.contentBgColor",
                                            transition: "all 300ms ease-in",
                                          }}
                                        >
                                          <Typography
                                            sx={{
                                              letterSpacing: "0.3px",
                                              textTransform: "uppercase",
                                              fontSize: "13px",
                                              fontWeight: "600",
                                            }}
                                          >
                                            Attributes
                                          </Typography>
                                        </Box>
                                        {app?.list.map((attribute) => (
                                          <Box
                                            // key={attribute.id}
                                            key={`${index} + ${app.id} - ${attribute.id}`}
                                            sx={{
                                              display: "flex",
                                              alignItems: "center",
                                              height: "40px",
                                              gap: ".5rem",
                                              padding: "0px 16px",
                                              backgroundColor:
                                                "background.contentBgColor",
                                              "&:hover": {
                                                backgroundColor: alpha(
                                                  theme.palette.primary.main,
                                                  0.16
                                                ),
                                                color: "primary.main",
                                              },
                                            }}
                                          >
                                            <Checkbox
                                              disableRipple
                                              checked={
                                                attribute.checkedStatus ===
                                                "CHECKED"
                                              }
                                              onChange={() =>
                                                handleProtoAttrListCheckboxChange(
                                                  app.id,
                                                  attribute.id
                                                )
                                              }
                                            />
                                            <Typography
                                              sx={{ fontWeight: 500 }}
                                            >
                                              {attribute.name}
                                            </Typography>
                                          </Box>
                                        ))}
                                      </AccordionDetails>
                                    </Accordion>
                                  </ListItem>
                                );
                              }}
                              // components={{
                              //   Footer: hasMore
                              //     ? () => (
                              //         <Box
                              //           sx={{
                              //             display: "flex",
                              //             justifyContent: "center",
                              //             p: 2,
                              //           }}
                              //         >
                              //           <CircularProgress />
                              //         </Box>
                              //       )
                              //     : () => null
                              // }}
                            />
                          </Box>
                        </Box>

                        {/* {protocolAttr.map((app, index) => (
                          <List
                            key={app.id}
                            dense
                            sx={{ width: "100%", padding: "0px" }}
                            ref={
                              index === protocolAttr.length - 1
                                ? lastItemRef
                                : null
                            }
                          >
                            <ListItem
                              disablePadding
                              sx={{
                                borderRadius: "8px",
                                minHeight: "56px",
                                marginBottom: "1px",
                                backgroundColor: "background.paper",
                                boxShadow: "none",
                              }}
                            >
                              <Accordion
                                expanded={expandedApp === `app-${app.id}`}
                                onChange={handleAccordionChange(
                                  `app-${app.id}`
                                )}
                                disableGutters
                                square
                                elevation={0}
                                sx={{
                                  width: "100%",
                                  borderRadius: "8px",
                                  backgroundColor: "background.paper",
                                  border: "none",
                                  transition: "all 300ms ease-in",
                                  boxShadow: theme.customShadows.md,
                                  "&:before": {
                                    display: "none",
                                  },
                                }}
                              >
                                <AccordionSummary
                                  expandIcon={<ArrowDropDownIcon />}
                                  aria-controls={`panel-${app.id}-content`}
                                  id={`panel-${app.id}-header`}
                                  sx={{
                                    ".MuiAccordionSummary-content": {
                                      margin: 0,
                                    },
                                    minHeight: "56px",
                                    borderRadius: "8px",
                                  }}
                                >
                                  <Box
                                    sx={{
                                      borderRadius: "10px",
                                      padding: "0px",
                                    }}
                                  >
                                    <Box
                                      sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: ".5rem",
                                      }}
                                    >
                                      <Checkbox
                                        disableRipple
                                        checked={
                                          app.checkedStatus === "CHECKED"
                                        }
                                        indeterminate={
                                          app.checkedStatus === "INTERMEDIATE"
                                        }
                                        onChange={() =>
                                          handleProtoAttrCheckboxChange(app.id)
                                        }
                                        onClick={(event) =>
                                          event.stopPropagation()
                                        }
                                      />
                                      <Typography
                                        sx={{
                                          fontSize: "15px",
                                          fontWeight:
                                            expandedApp === `app-${app.id}`
                                              ? "600"
                                              : "500",
                                        }}
                                      >
                                        {app.name}
                                      </Typography>
                                    </Box>
                                  </Box>
                                </AccordionSummary>
                                <AccordionDetails
                                  sx={{
                                    padding: "4px",
                                    transition: "all 300ms ease-in",
                                  }}
                                >
                                  <Box
                                    sx={{
                                      padding: "8px 16px",
                                      backgroundColor:
                                        "background.contentBgColor",
                                      transition: "all 300ms ease-in",
                                    }}
                                  >
                                    <Typography
                                      sx={{
                                        letterSpacing: "0.3px",
                                        textTransform: "uppercase",
                                        fontSize: "13px",
                                        fontWeight: "600",
                                      }}
                                    >
                                      Attributes
                                    </Typography>
                                  </Box>
                                  {app?.list.map((attribute) => (
                                    <Box
                                      key={attribute.id}
                                      sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        height: "40px",
                                        gap: ".5rem",
                                        padding: "0px 16px",
                                        backgroundColor:
                                          "background.contentBgColor",
                                        "&:hover": {
                                          backgroundColor: alpha(
                                            theme.palette.primary.main,
                                            0.16
                                          ),
                                          color: "primary.main",
                                        },
                                      }}
                                    >
                                      <Checkbox
                                        disableRipple
                                        checked={
                                          attribute.checkedStatus === "CHECKED"
                                        }
                                        onChange={() =>
                                          handleProtoAttrListCheckboxChange(
                                            app.id,
                                            attribute.id
                                          )
                                        }
                                      />
                                      <Typography sx={{ fontWeight: 500 }}>
                                        {attribute.name}
                                      </Typography>
                                    </Box>
                                  ))}
                                </AccordionDetails>
                              </Accordion>
                            </ListItem>
                          </List>
                        ))}
                        {dataLoading.current && (
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "center",
                              alignItems: "center",
                              mt: 2,
                            }}
                          >
                            <CircularProgress />
                          </Box>
                        )}

                        {!hasMore && <p>No more data to load.</p>} */}
                      </Grid>
                    </Grid>
                  </Box>
                </Box>
              </Box>
            )}
          </>
        )}
      </Box>

      {/* Drawer Content */}
      <AppDrawer
        biggerWidth
        drawerOpen={openSelectedProtocol}
        handleDrawerClose={() => setOpenSelectedProtocol(false)}
        title="Protocol"
        content={
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              overflowY: "auto",
              width: "100%",
            }}
          >
            <Box sx={{ display: "flex", backgroundColor: "background.paper" }}>
              <Box
                sx={{
                  width: "100%",
                  display: "flex",
                  backgroundColor: "background.paper",
                  borderRadius: "0px 0px 8px 8px",
                  alignItems: "center",
                  paddingRight: "16px",
                  gap: "8px",
                }}
              >
                {/* Drawer Filter Type Select */}
                <FormControl
                  variant="filled"
                  sx={{ m: 1, width: "20%", mr: 0 }}
                >
                  <Select
                    variant="filled"
                    value={filterType}
                    onChange={handleFilterTypeChange}
                    displayEmpty
                    id="category-select"
                    disableUnderline={true}
                    inputProps={{ "aria-label": "Select option" }}
                    sx={selectStyles}
                  >
                    <MenuItem value="" disabled sx={menuItemStyles}>
                      Choose By: Category
                    </MenuItem>
                    <MenuItem value="Category" sx={menuItemStyles}>
                      Category
                    </MenuItem>
                    <MenuItem value="Protocol" sx={menuItemStyles}>
                      Protocol
                    </MenuItem>
                  </Select>
                </FormControl>

                {/* Drawer Search Input */}
                <Box sx={{ width: "100%" }}>
                  <SearchInputs
                    placeholder={
                      filterType === "Category"
                        ? "Search Protocol Category"
                        : "Search Protocol"
                    }
                    value={
                      filterType === "Category"
                        ? protoCategorySearch
                        : protoAttrSearch
                    }
                    handleSearch={(e: React.ChangeEvent<HTMLInputElement>) =>
                      filterType === "Category"
                        ? setProtoCategorySearch(e.target.value)
                        : setProtoAttrSearch(e.target.value)
                    }
                  />
                </Box>

                {/* Drawer Remove All Button */}
                <Box sx={{ display: "flex", alignItems: "center" }}>
                  <Button
                    variant="outlined"
                    color="error"
                    sx={{
                      color: "#d92d20",
                      borderColor: "#d92d20",
                      fontWeight: "600",
                      borderRadius: 1,
                      width: "max-content",
                    }}
                    startIcon={
                      <SvgComponent
                        icon="delete"
                        style={{ fill: "currentcolor" }}
                      />
                    }
                    onClick={() => removeAllSelected(filterType)}
                  >
                    REMOVE ALL
                  </Button>
                </Box>
              </Box>
            </Box>

            {/* Drawer Category List */}
            {filterType === "Category" && (
              <Box
                sx={{
                  mt: 1,
                  display: "grid",
                  gridTemplateColumns: "repeat(4, 1fr)",
                  gap: "4px",
                  overflowY: "auto",
                  pb: 0.5,
                  padding: "8px",
                }}
              >
                {filteredCategories
                  .filter((item) => item.checkedStatus === "CHECKED")
                  .map((item) => (
                    <List
                      key={item.id}
                      sx={{
                        width: "100%",
                        bgcolor: "background.paper",
                        padding: 0,
                        height: "56px",
                        boxShadow: 1,
                        borderRadius: "8px",
                      }}
                    >
                      <ListItem disablePadding>
                        <ListItemButton
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            height: "100%",
                            padding: "8px 16px",
                          }}
                          role={undefined}
                          dense
                        >
                          <ListItemIcon sx={{ minWidth: "24px" }}>
                            <IconButton edge="start" aria-label="comments">
                              <SvgComponent
                                icon={getIconName(item.name) as IconName}
                                style={{ fill: "currentcolor" }}
                              />
                            </IconButton>
                          </ListItemIcon>
                          <ListItemText
                            sx={{
                              "& .MuiTypography-root": {
                                fontSize: "14px",
                                fontWeight: 600,
                              },
                              color: "text.primary",
                            }}
                            id={`checkbox-list-label-${item.id}`}
                            primary={item.name}
                          />
                          <IconButton
                            edge="end"
                            aria-label="delete"
                            onClick={() => handleDeleteProtoCatList(item.id)}
                          >
                            <SvgComponent
                              icon="close"
                              style={{ fill: "currentcolor" }}
                            />
                          </IconButton>
                        </ListItemButton>
                      </ListItem>
                    </List>
                  ))}
              </Box>
            )}
            {filterType === "Protocol" && (
              <Box sx={{ mt: 1, overflowY: "hidden", pb: 0.5, padding: "8px" }}>
                <Box sx={{ height: "100%" }}>
                  <Box
                    sx={{
                      display: "flex",
                      backgroundColor: "background.paper",
                      borderRadius: "0px 0px 0px 6px",
                      marginBottom: "8px",
                    }}
                  ></Box>

                  <Box sx={{ flexGrow: 1, height: "100%", overflow: "hidden" }}>
                    <Grid
                      container
                      columnSpacing={1}
                      sx={{
                        height: "100%",
                        overflowY: "hidden",
                      }}
                    >
                      <Grid
                        item
                        xs={4}
                        sx={{
                          height: "100%",
                          overflowY: "auto",
                          paddingBottom: "10px",
                        }}
                      >
                        <List dense sx={{ width: "100%", padding: "0px" }}>
                          {protocolCategories
                            // .filter((app) => app.checkedStatus === "CHECKED")
                            .map((app) => (
                              <ApplicationList
                                key={app.id}
                                icon1={
                                  <ArrowForwardIosRoundedIcon
                                    sx={{ fontSize: "1rem" }}
                                  />
                                }
                                // icon2={<SettingsIcon />}
                                elem={app}
                              />
                            ))}
                        </List>
                      </Grid>
                      <Grid
                        item
                        xs={8}
                        sx={{
                          height: "100%",
                          overflowY: "auto",
                          paddingBottom: "10px",
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            backgroundColor: "background.paper",
                            padding: "0px 16px",
                            marginBottom: "4px",
                            borderRadius: "4px",
                            "&:hover": {
                              background: `linear-gradient(0deg, rgba(46, 144, 250, 0.12), rgba(46, 144, 250, 0.12)),
                                    linear-gradient(0deg, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.2))`,
                            },
                          }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              height: "40px",
                              boxShadow: 0.5,
                            }}
                          >
                            <Typography
                              sx={{
                                color: "text.secondary",
                                fontSize: "14px",
                                fontWeight: "700",
                              }}
                            >
                              All Applications
                            </Typography>
                          </Box>
                        </Box>

                        <List dense sx={{ width: "100%", padding: "0px" }}>
                          {selectedProtoAttrList
                            .filter(
                              (app) =>
                                app.checkedStatus === "CHECKED" || // Show app if its status is "CHECKED"
                                app.list.some(
                                  (attr: any) =>
                                    attr.checkedStatus === "CHECKED"
                                ) // Show app if any attribute is checked
                            )
                            .map((app) => (
                              <ListItem
                                key={app.id}
                                disablePadding
                                sx={{
                                  borderRadius: "8px",
                                  minHeight: "56px",
                                  marginBottom: "1px",
                                  backgroundColor: "background.paper",
                                  boxShadow: "none",
                                }}
                              >
                                <Accordion
                                  expanded={expandedApp === `app-${app.id}`}
                                  onChange={handleAccordionChange(
                                    `app-${app.id}`
                                  )}
                                  disableGutters
                                  square
                                  elevation={0}
                                  sx={{
                                    width: "100%",
                                    borderRadius: "8px",
                                    backgroundColor: "background.paper",
                                    border: "none",
                                    transition: "all 300ms ease-in",
                                    boxShadow: theme.customShadows.md,
                                    "&:before": {
                                      display: "none",
                                    },
                                  }}
                                >
                                  <AccordionSummary
                                    expandIcon={<ArrowDropDownIcon />}
                                    aria-controls={`panel-${app.id}-content`}
                                    id={`panel-${app.id}-header`}
                                    sx={{
                                      ".MuiAccordionSummary-content": {
                                        margin: 0,
                                      },
                                      minHeight: "56px",
                                      borderRadius: "8px",
                                    }}
                                  >
                                    <Box
                                      sx={{
                                        borderRadius: "10px",
                                        padding: "0px",
                                      }}
                                    >
                                      <Box
                                        sx={{
                                          display: "flex",
                                          alignItems: "center",
                                          gap: ".5rem",
                                        }}
                                      >
                                        <IconButton
                                          edge="end"
                                          aria-label="delete"
                                          onClick={() =>
                                            handleDeleteProtoAttr(app.id)
                                          }
                                        >
                                          <SvgComponent
                                            icon="close"
                                            style={{ fill: "currentcolor" }}
                                          />
                                        </IconButton>
                                        <Typography
                                          sx={{
                                            fontSize: "15px",
                                            fontWeight:
                                              expandedApp === `app-${app.id}`
                                                ? "600"
                                                : "500",
                                          }}
                                        >
                                          {app.name}
                                        </Typography>
                                      </Box>
                                    </Box>
                                  </AccordionSummary>
                                  <AccordionDetails
                                    sx={{
                                      padding: "4px",
                                      transition: "all 300ms ease-in",
                                    }}
                                  >
                                    <Box
                                      sx={{
                                        padding: "8px 16px",
                                        backgroundColor:
                                          "background.contentBgColor",
                                        transition: "all 300ms ease-in",
                                      }}
                                    >
                                      <Typography
                                        sx={{
                                          letterSpacing: "0.3px",
                                          textTransform: "uppercase",
                                          fontSize: "13px",
                                          fontWeight: "600",
                                        }}
                                      >
                                        Attributes
                                      </Typography>
                                    </Box>
                                    {app.list
                                      .filter(
                                        (attr: any) =>
                                          attr.checkedStatus === "CHECKED" // Show only checked attributes
                                      )
                                      .map((attribute: any) => (
                                        <Box
                                          key={attribute.id}
                                          sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            height: "40px",
                                            gap: ".5rem",
                                            padding: "0px 16px",
                                            backgroundColor:
                                              "background.contentBgColor",
                                            "&:hover": {
                                              backgroundColor: alpha(
                                                theme.palette.primary.main,
                                                0.16
                                              ),
                                              color: "primary.main",
                                            },
                                          }}
                                        >
                                          <IconButton
                                            edge="end"
                                            aria-label="delete"
                                            onClick={() =>
                                              handleDeleteProtoAttr(
                                                app.id,
                                                attribute.id
                                              )
                                            }
                                          >
                                            <SvgComponent
                                              icon="close"
                                              style={{ fill: "currentcolor" }}
                                            />
                                          </IconButton>
                                          <Typography sx={{ fontWeight: 500 }}>
                                            {attribute.name}
                                          </Typography>
                                        </Box>
                                      ))}
                                  </AccordionDetails>
                                </Accordion>
                              </ListItem>
                            ))}
                        </List>
                      </Grid>
                    </Grid>
                  </Box>
                </Box>
              </Box>
            )}
          </Box>
        }
      />
    </>
  );
};

export default React.memo(Protocol);
