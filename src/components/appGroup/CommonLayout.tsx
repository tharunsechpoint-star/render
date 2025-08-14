import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  alpha,
  Box,
  ButtonBase,
  Checkbox,
  CircularProgress,
  Grid2 as Grid,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Paper,
  Typography,
  useTheme,
} from "@mui/material";
import React, { useEffect, useMemo, useState } from "react";
import SvgComponent from "../SvgComponent";
import SearchInputs from "../SearchInputs";
import type {
  IAttrList,
  ICategory,
} from "../../pages/appGroup/appGroupInterface";
import SomethingWentWrong from "../SomethingWentWrong";
import type { IconName } from "../../utils/types";
import protocolsData from "../../utils/category.json";
import ApplicationList from "./ApplicationList";
import { Virtuoso } from "react-virtuoso";
import AppDrawer from "../AppDrawer";
import SelectedDrawer from "./SelectedDrawer";
import CustomFormControlLabel from "../CustomFormControlLabel";

type Props = {
  isProtocol: boolean;
  appActiveType: "Category" | "Application" | "Protocol";
  setAppActiveType: React.Dispatch<
    React.SetStateAction<"Category" | "Application" | "Protocol">
  >;
  searchText: string;
  searchCategory: string;
  setSearchText: React.Dispatch<React.SetStateAction<string>>;
  setSearchCategory: React.Dispatch<React.SetStateAction<string>>;
  categories: ICategory[];
  loadingCategory: boolean;
  isError: boolean;
  selectedCategories: ICategory[];
  setSelectedCategories: React.Dispatch<React.SetStateAction<ICategory[]>>;
  oldCategories: ICategory[];
  removedCategories: ICategory[];
  setRemovedCategory: React.Dispatch<React.SetStateAction<ICategory[]>>;
  catSearch: string;
  setCatSearch: React.Dispatch<React.SetStateAction<string>>;
  selectedCategory: { id: number; name: string } | undefined;
  setSelectedCategory: React.Dispatch<
    React.SetStateAction<{ id: number; name: string } | undefined>
  >;
  appGrpId?: number;
  flatData: ICategory[];
  isLoading: boolean;
  selectedNameList: ICategory[];
  setSelectedNameList: React.Dispatch<React.SetStateAction<ICategory[]>>;
  setRemovedAttr: React.Dispatch<React.SetStateAction<IAttrList[]>>;
  oldNameList: ICategory[];
  removedNameList: ICategory[];
  setRemovedNameList: React.Dispatch<React.SetStateAction<ICategory[]>>;
  handleRetryCategories: () => Promise<void>;
  apiFailed: boolean;
  totalAppCount: number;
};

const CommonLayout = ({
  isProtocol = false,
  appActiveType,
  setAppActiveType,
  searchText,
  searchCategory,
  setSearchCategory,
  setSearchText,
  categories,
  loadingCategory,
  isError,
  selectedCategories,
  setSelectedCategories,
  catSearch,
  setCatSearch,
  selectedCategory,
  setSelectedCategory,
  appGrpId,
  flatData,
  isLoading,
  selectedNameList,
  setSelectedNameList,
  handleRetryCategories,
  apiFailed,
  totalAppCount,
  removedCategories,
  oldCategories,
  oldNameList,
  removedNameList,
  setRemovedNameList,
  setRemovedCategory,
  setRemovedAttr,
}: Props) => {
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const [openDrawer, setOpenDrawer] = useState<boolean>(false);
  const [category, setCategory] = useState<ICategory>({
    checkedStatus: "",
    id: 0,
    name: "",
    list: [],
  });
  const [app, setApp] = useState<ICategory>({
    checkedStatus: "",
    id: 0,
    name: "",
    list: [],
  });
  const [attr, setAttr] = useState<IAttrList>({
    checkedStatus: "",
    id: 0,
    name: "",
  });
  const [expandedApp, setExpandedApp] = useState<string | false>(false);

  const handleClose = (menuText: "Category" | "Application" | "Protocol") => {
    setAnchorEl(null);
    setAppActiveType(menuText);
  };
  const handleDrawerClose = () => {
    setOpenDrawer(false);
  };
  const handleDrawerOpen = () => {
    if (totalAppCount > 0) {
      setOpenDrawer(true);
    }
  };
  const menuItemStyles = {
    fontSize: "14px",
    fontWeight: "600",
    color: "text.secondary",
  };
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
  const filteredCategories = useMemo(() => {
    return categories.filter((cat) =>
      cat.name.toLowerCase().includes(catSearch.toLowerCase())
    );
  }, [catSearch]);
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

  const handleChangeCategory = (category: ICategory) => {
    setCategory(category);
    setSelectedCategories((prev) => {
      const index = prev.findIndex((selected) => selected.id === category.id);

      if (index !== -1) {
        // Remove the category from the array by creating a new array
        const updatedCategories = [...prev];
        updatedCategories.splice(index, 1);
        return updatedCategories;
      }

      // If category is not in the list, add it
      return [...prev, category];
    });
  };
  useEffect(() => {
    const matchedItems = selectedCategories.flatMap(
      (cat) =>
        cat.list
          .map((item) =>
            flatData.find(
              (data) => data.name.toLowerCase() === item.name.toLowerCase()
            )
          )
          .filter(Boolean) // removes undefined if no match
    ) as ICategory[];
    if (matchedItems.length) {
      // don't add duplicates
      const existingNames = new Set(selectedNameList.map((item) => item.id));
      const matchedItemsSet = new Set(
        matchedItems.filter((item) => !existingNames.has(item.id))
      );
      setSelectedNameList((prev) => [...prev, ...matchedItemsSet]);
    } else {
      setSelectedNameList((prev) => prev);
    }
    if (appGrpId && category) {
      const removedCatIndex = selectedCategories.findIndex(
        (sel) => sel.id === category.id
      );
      const oldCatIndex = oldCategories.findIndex(
        (sel) => sel.id === category.id
      );
      if (removedCatIndex === -1 && oldCatIndex >= 0) {
        setRemovedCategory((prev) => [...prev, category]);
      } else {
        setRemovedCategory((prev) =>
          prev.filter((cat) => cat.id !== category.id)
        );
      }
    } else {
      return;
    }
  }, [appGrpId, category, selectedCategories]);
  const handleRemoveAllCategories = () => {
    setSelectedCategories([]);
  };

  // const handleChangeNameListCategory = (app: ICategory) => {
  //   setApp(app);
  //   setSelectedNameList((prev) => {
  //     const isAppSelected = prev.some((selected) => selected.id === app.id);

  //     if (isAppSelected) {
  //       // If the app is selected, remove it completely
  //       console.log(
  //         "New State:",
  //         prev.filter((selected) => selected.id !== app.id)
  //       );
  //       return prev.filter((selected) => selected.id !== app.id);
  //     }

  //     // If not selected, add the app with all attributes selected
  //     console.log("new State", [...prev, app]);
  //     return [...prev, app];
  //   });
  // };

  const handleChangeNameListCategory = (app: ICategory) => {
    setApp(app);
    setSelectedNameList((prev: ICategory[]) => {
      const existingCategory = prev.find((selected) => selected.id === app.id);

      if (existingCategory) {
        // ✅ If some attributes are selected, add missing attributes (select all)
        const allAttributesSelected =
          app.list.length === existingCategory.list.length;

        if (allAttributesSelected) {
          // ✅ If all attributes were already selected, remove the category
          return prev.filter((selected) => selected.id !== app.id);
        } else {
          // ✅ Otherwise, add the missing attributes to select all
          return prev.map((selected) =>
            selected.id === app.id
              ? {
                  ...selected,
                  list: app.list.map((attr) => ({
                    ...attr,
                    checkedStatus: app.checkedStatus,
                  })),
                }
              : selected
          );
        }
      }

      // ✅ If the category is not in state, add it with all attributes selected
      return [
        ...prev,
        {
          id: app.id,
          name: app.name,
          checkedStatus: app.checkedStatus,
          list: app.list.map((attr) => ({ ...attr, checkedStatus: "checked" })),
        },
      ];
    });
  };

  useEffect(() => {
    if (selectedCategory?.name && selectedNameList.length === 0) {
      setSelectedCategories((prev) =>
        prev.filter((cat) => cat.id !== selectedCategory?.id)
      );
    }
  }, [selectedNameList]);

  // useEffect(() => {
  //   if ((appGrpId && app) || attr) {
  //     console.log("dude", app, appGrpId, selectedNameList, attr);
  //     const removedAppIndex = selectedNameList.findIndex(
  //       (sel) => sel.id === app?.id
  //     );
  //     const oldAppIndex = oldNameList.findIndex((sel) => sel.id === app?.id);
  //     if (removedAppIndex === -1 && oldAppIndex >= 0) {
  //       setRemovedNameList((prev) => [...prev, app]);
  //     } else {
  //       setRemovedNameList((prev) => prev.filter((cat) => cat.id !== app.id));
  //     }
  //     if (removedAppIndex !== -1) {
  //       const removedAttrIndex = selectedNameList
  //         .find((app) => app.id === app.id)
  //         ?.list.findIndex((attrr) => attrr.id === attr?.id);

  //       const oldAttrIndex = oldNameList
  //         .find((app) => app.id === app.id)
  //         ?.list.findIndex((attrr) => attrr.id === attr?.id);
  //       if (
  //         removedAttrIndex === -1 &&
  //         oldAttrIndex !== undefined &&
  //         oldAttrIndex >= 0
  //       ) {
  //         setRemovedNameList((prev) => {
  //           return [...prev, app];
  //         });
  //         setRemovedAttr((prev) => {
  //           return [...prev, attr];
  //         });
  //       } else {
  //         setRemovedNameList((prev) => prev.filter((cat) => cat.id !== app.id));
  //         setRemovedAttr((prev) => prev.filter((attr) => attr.id !== attr.id));
  //       }
  //     }
  //   }
  // }, [app, appGrpId, selectedNameList, attr]);

  const handleToggleAllAppsInCategory = () => {
    if (selectedCategory?.name) {
      // if selectedcategory has name then flatData has apps of that particular apps
      const selectedApps = selectedNameList
        .map((cat, index) =>
          flatData.find(
            (data) => data.name.toLowerCase() === cat.name.toLowerCase()
          )
        )
        .filter(Boolean) as ICategory[];
      if (selectedApps.length && selectedApps.length < flatData.length) {
        const remainingApps = flatData.filter(
          (app) =>
            !selectedApps.some(
              (selected) =>
                selected.name.toLowerCase() === app.name.toLowerCase()
            )
        );
        const allApps = selectedNameList.concat(remainingApps);
        setSelectedNameList((prev) => [...prev, ...allApps]);
        const findSelectedCategory = categories.find(
          (cat) => cat.name === selectedCategory?.name
        ) as ICategory;
        setSelectedCategories((prev) => {
          const existingIndex = prev.findIndex(
            (cat) => cat.id === findSelectedCategory?.id
          );

          if (existingIndex > -1) {
            // ✅ Update the existing category
            const updated = [...prev];
            updated[existingIndex] = findSelectedCategory!;
            return updated;
          } else {
            // ✅ Add the new category
            return [...prev, findSelectedCategory!];
          }
        });
      } else if (selectedApps.length === flatData.length) {
        // remove flatData from selectedNameList
        setSelectedNameList((prev) => {
          return prev.filter(
            (cat) =>
              !flatData.some(
                (data) => data.name.toLowerCase() === cat.name.toLowerCase()
              )
          );
        });
        setSelectedCategories((prev) =>
          prev.filter((cat) => cat.id !== selectedCategory?.id)
        );
      } else {
        setSelectedNameList((prev) => [...prev, ...flatData]);
      }
    } else {
      // else is all Apps of All categories instead of individual categoriey apps
      if (selectedNameList.length === flatData.length) {
        setSelectedNameList([]);
        setSelectedCategories([]);
      } else {
        setSelectedNameList(flatData);
        if(searchText.length > 0 ) {
          return
        }else{
          setSelectedCategories(categories);
        }
      }
    }
  };
  useEffect(() => {
    // remove selectedNameList of that category
    const existingCategoryIndex = selectedCategories.findIndex(
      (cat) => cat.id === category.id
    );
    const matchedApps = category.list;
    if (existingCategoryIndex === -1) {
      if (matchedApps.length) {
        setSelectedNameList((prev) =>
          prev.filter(
            (apps) =>
              !matchedApps.some((matchedApp) => matchedApp.id === apps.id)
          )
        );
      }
      // console.log("Matched Apps:", matchedApps);
    }
  }, [selectedCategories, category]);

  const handleRemoveAllNameList = () => {
    setSelectedNameList([]);
  };

  const handleChangeAttribute = (category: ICategory, attribute: IAttrList) => {
    setApp(category);
    setAttr(attribute);

    setSelectedNameList((prev) => {
      // ✅ Check if category already exists in state
      const existingCategory = prev.find(
        (selected) => selected.id === category.id
      );

      if (!existingCategory) {
        // ✅ If category is NOT in state, add it with the clicked attribute
        return [
          ...prev,
          {
            id: category.id,
            name: category.name,
            checkedStatus: category.checkedStatus,
            list: [{ ...attribute, checkedStatus: "checked" }],
          },
        ];
      }

      // ✅ If category exists, update its attribute list
      const updatedList = existingCategory.list.some(
        (attr) => attr.id === attribute.id
      )
        ? existingCategory.list.filter((attr) => attr.id !== attribute.id) // Remove if exists
        : [
            ...existingCategory.list,
            { ...attribute, checkedStatus: "checked" },
          ]; // Add if not

      // ✅ If no attributes remain, remove the category
      if (updatedList.length === 0) {
        return prev.filter((selected) => selected.id !== category.id);
      }

      // ✅ Otherwise, update the category's attribute list
      return prev.map((selected) =>
        selected.id === category.id
          ? { ...selected, list: updatedList }
          : selected
      );
    });
  };

  const getAppCheckboxState = (app: ICategory) => {
    const selectedApp = selectedNameList.find(
      (selected) => selected.id === app.id
    );
    if (!selectedApp) return false; // App is not selected

    const selectedAttrCount = selectedApp.list.length;
    const totalAttrCount = app.list.length;

    if (selectedAttrCount === totalAttrCount) return true; // All attributes selected
    if (selectedAttrCount > 0) return "indeterminate"; // Some attributes selected

    return false;
  };

  const handleAccordionChange = (panel: string) => (
    event: React.SyntheticEvent,
    isExpanded: boolean
  ) => {
    setExpandedApp(isExpanded ? panel : false);
  };

  const getIndeterminatedState = () => {
    if (selectedNameList.length === 0) return false;
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        gap: "8px",
        flex: 1,
        overflowY: "auto",
      }}
    >
      <Paper
        sx={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          padding: "8px",
          borderRadius: "8px",
          boxShadow: theme.customShadows.sm,
        }}
      >
        <Box>
          <ButtonBase
            id="basic-button"
            aria-controls={open ? "basic-menu" : undefined}
            aria-haspopup="true"
            aria-expanded={open ? "true" : undefined}
            onClick={handleClick}
            sx={{
              backgroundColor: theme.palette.background.contentBgColor,
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "8px",
              borderRadius: "8px",
            }}
          >
            <SvgComponent
              icon={"apps"}
              style={{ fill: theme.palette.info.light }}
            />
            <Typography
              sx={{
                color: "text.secondary",
                fontSize: "14px",
                textTransform: "capitalize",
                fontWeight: 500,
              }}
            >
              {appActiveType}
            </Typography>
            <SvgComponent
              icon="dropDown"
              style={{ fill: theme.palette.text.secondary }}
            />
          </ButtonBase>
          <Menu
            id="basic-menu"
            anchorEl={anchorEl}
            open={open}
            onClose={() => handleClose(appActiveType)}
            MenuListProps={{
              "aria-labelledby": "basic-button",
            }}
            sx={{
              "& .MuiPaper-root": {
                minWidth: "136px",
              },
            }}
          >
            <MenuItem
              onClick={() => handleClose("Category")}
              sx={menuItemStyles}
            >
              Category
            </MenuItem>
            <MenuItem
              onClick={() =>
                handleClose(isProtocol ? "Protocol" : "Application")
              }
              sx={menuItemStyles}
            >
              {isProtocol ? "Protocol" : "Application"}
            </MenuItem>
          </Menu>
        </Box>
        <Box
          sx={{
            flex: 1,
          }}
        >
          <SearchInputs
            value={appActiveType === "Category" ? searchCategory : searchText}
            placeholder={`Search ${appActiveType}`}
            handleSearch={(e: any) => {
              appActiveType === "Category"
                ? setSearchCategory(e.target.value)
                : setSearchText(e.target.value);
            }}
            onClear={()=> {
              appActiveType === "Category" ? setSearchCategory("") : setSearchText("");
            }}
          />
        </Box>
        <Typography
          sx={{
            whiteSpace: "nowrap",
            fontWeight: "600",
            fontSize: "14px",
            textDecoration: "underline",
            color: "primary.main",
            cursor: "pointer",
          }}
          onClick={handleDrawerOpen}
        >
          {totalAppCount} Item{totalAppCount > 1 ? "s" : ""} Selected
        </Typography>
      </Paper>
      {apiFailed || (isError && !loadingCategory) ? (
        <SomethingWentWrong
          isLoading={loadingCategory}
          onRetry={handleRetryCategories}
        />
      ) : (
        <Box
          sx={{
            flex: 1,
            height: "100%",
            overflowY: "auto",
          }}
        >
          {loadingCategory ? (
            <Box
              sx={{
                display: "grid",
                width: "100%",
                height: "100%",
                placeItems: "center",
              }}
            >
              <CircularProgress />
            </Box>
          ) : (
            <Box
              sx={{
                width: "100%",
                height: "100%",
                overflowY: "auto",
              }}
            >
              {appActiveType === "Category" ? (
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "repeat(4, 1fr)",
                    gap: "4px",
                    flex: 1,
                    overflowY: "auto",
                    pb: 0.5,
                  }}
                >
                  {categories.length === 0 ? (
                    <Typography>No Data</Typography>
                  ) : (
                    categories.map((category, index) => (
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
                            onClick={() => {
                              handleChangeCategory(category);
                            }}
                            // dense
                            // disableRipple
                          >
                            <ListItemIcon sx={{ minWidth: "24px" }}>
                              <IconButton
                                edge="start"
                                aria-label="icon"
                                onClick={(e) => e.stopPropagation()} // Fix click issue
                              >
                                <SvgComponent
                                  icon={getIconName(category.name) as IconName}
                                  style={{ fill: "currentcolor" }}
                                />
                              </IconButton>
                            </ListItemIcon>
                            <ListItemText
                              sx={{
                                color: "text.primary",
                                textTransform: "capitalize",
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
                              checked={selectedCategories.some(
                                (selected) => selected.id === category.id
                              )}
                              onClick={(e) => e.stopPropagation()} // Fix click issue
                              onChange={(e) => handleChangeCategory(category)}
                              tabIndex={-1}
                              disableRipple
                              inputProps={{
                                "aria-labelledby": `checkbox-list-label-${category.id}`,
                              }}
                            />
                          </ListItemButton>
                        </ListItem>
                      </List>
                    ))
                  )}
                </Box>
              ) : (
                <Box
                  sx={{
                    flex: 1,
                    width: "100%",
                    height: "100%",
                  }}
                >
                  <Grid
                    container
                    rowGap={1}
                    columnGap={1}
                    sx={{ height: "100%", overflowY: "auto" }}
                  >
                    <Grid
                      size={4}
                      sx={{
                        height: "100%",
                        overflowY: "auto",
                        paddingBottom: "4px",
                        display: "flex",
                        flexDirection: "column",
                        gap: "6px",
                      }}
                    >
                      <Paper
                        sx={{
                          padding: "4px 12px",
                        }}
                      >
                        <SearchInputs
                          value={catSearch}
                          colorBlue
                          handleSearch={(e: any) => {
                            setCatSearch(e.target.value);
                          }}
                          placeholder={"Search Categories"}
                        />
                      </Paper>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          backgroundColor: "background.paper",
                          padding: "12px 16px",
                          borderRadius: "4px",
                          boxShadow: theme.customShadows.md,
                          cursor: "pointer",
                        }}
                        onClick={() => {
                          setSelectedCategory(undefined);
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
                      <List
                        dense
                        sx={{
                          width: "100%",
                          padding: "0px",
                          overflowY: "auto",
                        }}
                      >
                        {filteredCategories &&
                          filteredCategories
                            .filter((item) => item.list?.length > 0)
                            .map((app, index) => (
                              <ApplicationList
                                key={index}
                                isProtocol={isProtocol}
                                totalCount={app.list.length}
                                icon1={
                                  <SvgComponent
                                    icon="arrowForwardIos"
                                    style={{
                                      fill: theme.palette.text.secondary,
                                      width: "1rem",
                                      height: "1rem",
                                    }}
                                  />
                                }
                                icon2={
                                  <SvgComponent
                                    icon={getIconName(app.name) as IconName}
                                    style={{ fill: "currentcolor" }}
                                  />
                                }
                                elem={app}
                                onClick={() => {
                                  setSelectedCategory({
                                    id: app.id,
                                    name: app.name,
                                  });
                                }}
                                isSelected={
                                  selectedCategory?.id === app.id || false
                                }
                              />
                            ))}
                        {filteredCategories.filter(
                          (item) => item.list.length > 0
                        ).length === 0 && <ListItem>No results found</ListItem>}
                      </List>
                    </Grid>
                    <Grid
                      size={8}
                      sx={{
                        flex: 1,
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
                            gap: ".5rem",
                          }}
                        >
                          <CustomFormControlLabel
                            label={
                              selectedCategory
                                ? selectedCategory.name + " Applications"
                                : "All Applications"
                            }
                            controlProps={{
                              checked:
                                flatData.length > 0 &&
                                flatData.every((app) =>
                                  selectedNameList.some(
                                    (selected) => selected.id === app.id
                                  )
                                ) &&
                                flatData.some((app) =>
                                  selectedNameList.some(
                                    (selected) => selected.id === app.id
                                  )
                                ),
                              indeterminate:
                                flatData.length > 0 &&
                                selectedNameList.length > 0 &&
                                !flatData.every((app) =>
                                  selectedNameList.some(
                                    (selected) => selected.id === app.id
                                  )
                                ) &&
                                flatData.some((app) =>
                                  selectedNameList.some(
                                    (selected) => selected.id === app.id
                                  )
                                ),
                              onChange: handleToggleAllAppsInCategory,
                            }}
                          />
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
                          {isLoading ? (
                            <Box
                              sx={{
                                width: "100%",
                                height: "100%",
                                display: "grid",
                                placeItems: "center",
                              }}
                            >
                              <CircularProgress />
                            </Box>
                          ) : (
                            <Virtuoso
                              //   style={{ height: "100%" }}
                              data={flatData}
                              itemContent={(index, app) => {
                                return (
                                  <ListItem
                                    key={app.id + index}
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
                                        expandIcon={
                                          <SvgComponent
                                            icon={"keyboard_arrow_down"}
                                            style={{ fill: "currentcolor" }}
                                          />
                                        }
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
                                              checked={
                                                getAppCheckboxState(app) ===
                                                true
                                              }
                                              indeterminate={
                                                getAppCheckboxState(app) ===
                                                "indeterminate"
                                              }
                                              onChange={() =>
                                                handleChangeNameListCategory(
                                                  app
                                                )
                                              }
                                              onClick={(event) =>
                                                event.stopPropagation()
                                              }
                                              sx={{
                                                padding: "0px",
                                              }}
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
                                        {app?.list.map((attribute, index) => (
                                          <Box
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
                                                cursor: "pointer",
                                              },
                                            }}
                                            onClick={() =>
                                              handleChangeAttribute(
                                                app,
                                                attribute
                                              )
                                            }
                                          >
                                            <Checkbox
                                              disableRipple
                                              checked={selectedNameList.some(
                                                (selectedApp) =>
                                                  selectedApp.id === app.id &&
                                                  selectedApp.list.some(
                                                    (selectedAttr) =>
                                                      selectedAttr.id ===
                                                      attribute.id
                                                  )
                                              )}
                                              onChange={() =>
                                                handleChangeAttribute(
                                                  app,
                                                  attribute
                                                )
                                              }
                                              onClick={(event) =>
                                                event.stopPropagation()
                                              }
                                            />
                                            <Typography
                                              sx={{ fontWeight: 500 }}
                                              onClick={(event) => {
                                                event.stopPropagation();
                                                handleChangeAttribute(
                                                  app,
                                                  attribute
                                                );
                                              }}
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
                            />
                          )}
                        </Box>
                      </Box>
                    </Grid>
                  </Grid>
                </Box>
              )}
            </Box>
          )}
        </Box>
      )}
      <AppDrawer
        drawerOpen={openDrawer}
        fullWidth
        title={isProtocol ? "Protocols" : "Applications"}
        handleDrawerClose={handleDrawerClose}
        content={
          <SelectedDrawer
            isProtocol={isProtocol}
            selectedCategories={selectedCategories}
            handleRemoveCategory={handleChangeCategory}
            categories={categories}
            selectedNameList={selectedNameList}
            handleDeleteNameList={handleChangeNameListCategory}
            handleChangeAttribute={handleChangeAttribute}
            removeAllCategories={handleRemoveAllCategories}
            removeAllNameList={handleRemoveAllNameList}
          />
        }
      />
    </Box>
  );
};

export default CommonLayout;
