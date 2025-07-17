import React, { useCallback, useEffect, useState, useMemo } from "react";
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
} from "@mui/material";
import SearchInputs from "../../components/SearchInputs";
import SvgComponent from "../../components/SvgComponent";
import type {
  IAttrList,
  ICategory,
} from "../../pages/appGroup/appGroupInterface";
import { getProtoAttrList } from "../../pages/appGroup/appGroupService";
import AppDrawer from "../../components/AppDrawer";

// Define an interface for the props
interface IProtoAttrProps {
  selectedProtoAttr: number[];
  setOldSelectedProtoAttr: (selectedIds: number[]) => void;
  onSelectedProtoAttrChange: (selectedIds: number[]) => void;
  appGroupId: number | undefined;
}

const ProtoAttrList: React.FC<IProtoAttrProps> = ({
  selectedProtoAttr,
  setOldSelectedProtoAttr,
  onSelectedProtoAttrChange,
  appGroupId,
}) => {
  const [protoAttrSearch, setProtoAttrSearch] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [ProtoAttr, setProtoAttr] = useState<IAttrList[]>([]);
  const [openSelectedProtoAttr, setOpenSelectedProtoAttr] = useState<boolean>(
    false
  );
  const [appGrpId, setAppGrpId] = useState<number | undefined>(undefined);

  useEffect(() => {
    setAppGrpId(appGroupId);
  }, [appGroupId]);

  useEffect(() => {
    // Fetch data only when appGrpId is defined
    fetchProtoAttrData();
  }, [appGrpId]);

  const fetchProtoAttrData = async () => {
    setLoading(true);
    const { data: response, msg } = await getProtoAttrList(appGrpId);
    if (msg === "success") {
      // Debugging: Log the original response and selectedProtoAttr

      // Set categories while respecting any pre-selected Proto Attr
      const oldSelectedData = response.data
        .filter((category: IAttrList) => category.checkedStatus === "CHECKED")
        .map((category: IAttrList) => category.id); // Extract only the IDs

      setOldSelectedProtoAttr(oldSelectedData);
      //   Update `checkedStatus` based on `selectedProtoAttr`
      const updatedProtoAttr = response.data.map((category: IAttrList) => ({
        ...category,
        checkedStatus:
          category.checkedStatus === "CHECKED" ||
          selectedProtoAttr.includes(category.id)
            ? "CHECKED"
            : "UNCHECKED",
      }));

      //   Debugging: Log the updated categories

      setProtoAttr(updatedProtoAttr);
      setLoading(false);
    } else {
      console.error("Error fetching Proto Attr:", response);
      setLoading(false);
    }
  };

  // Memoize the list of selected Proto Attr IDs
  const selectedProtoAttrIds = useMemo(() => {
    return ProtoAttr.filter(
      (category) => category.checkedStatus === "CHECKED"
    ).map((category) => category.id);
  }, [ProtoAttr]);

  // Update parent state when selected Proto Attr change
  useEffect(() => {
    onSelectedProtoAttrChange(selectedProtoAttrIds);
  }, [selectedProtoAttrIds, onSelectedProtoAttrChange]);

  // Filter Proto Attr categories based on search input
  const filteredProtoAttr = useMemo(() => {
    return ProtoAttr.filter((category) =>
      category.name.toLowerCase().includes(protoAttrSearch.toLowerCase())
    );
  }, [ProtoAttr, protoAttrSearch]);

  const handleDeleteProtoAttr = useCallback((id: number) => {
    setProtoAttr((prevList) =>
      prevList.map((attr) =>
        attr.id === id ? { ...attr, checkedStatus: "UNCHECKED" } : attr
      )
    );
  }, []);

  // Toggle category check status
  const toggleProtoAttrCheckedStatus = useCallback((id: number) => {
    setProtoAttr((prevState) =>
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
  const handleCheckboxChangeProtoAttr = useCallback(
    (id: number, checked: boolean) => {
      setProtoAttr((prevState) =>
        prevState.map((category) =>
          category.id === id
            ? { ...category, checkedStatus: checked ? "CHECKED" : "UNCHECKED" }
            : category
        )
      );
    },
    []
  );

  const removeAllSelected = () => {
    setProtoAttr((prevState) =>
      prevState.map((category) => ({
        ...category,
        checkedStatus: "UNCHECKED",
      }))
    );
  };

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

          {/* Search Input */}
          <Box sx={{ flex: 1 }}>
            <SearchInputs
              placeholder="Seach Protocol Attributes"
              value={protoAttrSearch}
              handleSearch={(e: React.ChangeEvent<HTMLInputElement>) =>
                setProtoAttrSearch(e.target.value)
              }
            />
          </Box>

          {/* Items Selected Indicator */}
          <Typography
            onClick={() => {
              setOpenSelectedProtoAttr(true);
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
            {selectedProtoAttrIds.length} Item[s] Selected
          </Typography>
        </Box>

        {/* Loader or Category List */}
        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", my: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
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
            {filteredProtoAttr.map((category) => (
              <List
                key={category.id}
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
                    onClick={() => toggleProtoAttrCheckedStatus(category.id)}
                    dense
                    disableRipple
                  >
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
                        handleCheckboxChangeProtoAttr(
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
        )}
      </Box>

      {/* Drawer Content */}
      {openSelectedProtoAttr && (
        <AppDrawer
          biggerWidth
          drawerOpen={openSelectedProtoAttr}
          handleDrawerClose={() => setOpenSelectedProtoAttr(false)}
          title="Protocol Attributes"
          content={
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                overflowY: "auto",
                width: "100%",
              }}
            >
              <Box
                sx={{ display: "flex", backgroundColor: "background.paper" }}
              >
                <Box
                  sx={{
                    width: "100%",
                    display: "flex",
                    backgroundColor: "background.paper",
                    borderRadius: "0px 0px 8px 8px",
                    alignItems: "center",
                    padding: "8px",
                    gap: "8px",
                  }}
                >
                  {/* Drawer Search Input */}
                  <Box sx={{ flex: 1 }}>
                    <SearchInputs
                      placeholder="Seach Protocol Attributes"
                      value={protoAttrSearch}
                      handleSearch={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setProtoAttrSearch(e.target.value)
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
                      onClick={() => removeAllSelected()}
                    >
                      REMOVE ALL
                    </Button>
                  </Box>
                </Box>
              </Box>

              {/* Drawer Category List */}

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
                {filteredProtoAttr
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
                          disableRipple
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            height: "100%",
                            padding: "8px 16px",
                          }}
                          role={undefined}
                          dense
                        >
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
                            disableRipple
                            edge="end"
                            aria-label="delete"
                            onClick={() => handleDeleteProtoAttr(item.id)}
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
            </Box>
          }
        />
      )}
    </>
  );
};

export default React.memo(ProtoAttrList);
