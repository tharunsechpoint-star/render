import React, { useEffect, useState } from "react";
import { Box, TextField, Typography, IconButton } from "@mui/material";

import PanelItem from "../../components/PanelItem";
import AccordianTab from "../../components/AccordiaonTab";
import HeaderBtn from "../../components/header/HeaderBtn";
import { useLocation, useNavigate } from "react-router-dom";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import { Pattern } from "../../utils/patternEnum";
import CloseIcon from "@mui/icons-material/Close";
import {
  createAppGroup,
  getSelectedAppAttr,
  getSelectedProtoAttr,
} from "./appGroupService";
import Applications from "../../components/appGroup/Applications";
import Protocol from "../../components/appGroup/Protocol";
import AppAttrList from "../../components/appGroup/AppAttrList";
import ProtoAttrList from "../../components/appGroup/ProtoAttrList";
import { useMutation } from "@tanstack/react-query";

const AppGroupCreateEdit = () => {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const editData = location;
  const [value, setValue] = useState<number>(0);
  const [appGroupName, setAppGroupName] = useState<string>("");
  const [isNameValid, setIsNameValid] = useState<boolean>(false);
  const [errMsg, setErrorMsg] = useState<string>("");
  const [appgroupTitle, setAppGroupTitle] = useState<string>(
    "Application Group"
  );

  const [selectedProtocols, setSelectedProtocols] = useState<number[]>([]);
  const [oldSelectedProtocols, setOldSelectedProtocols] = useState<number[]>(
    []
  );
  const [selectedAppAttr, setSelectedAppAttr] = useState<number[]>([]);
  const [oldSelectedAppAttr, setOldSelectedAppAttr] = useState<number[]>([]);
  const [selectedProtoAttr, setSelectedProtoAttr] = useState<number[]>([]);
  const [oldSelectedProtoAttr, setOldSelectedProtoAttr] = useState<number[]>(
    []
  );
  const [oldSelectedProtoAttrList, setOldSelectedProtoAttrList] = useState<
    number[]
  >([]);

  const [selectedProtoAttrList, setSelectedProtoAttrList] = useState<any[]>([]);
  const [edit, setEdit] = useState<boolean>(false);
  const [appGroupId, setAppGroupId] = useState<number>();
  // applicatiosn
  const [selectedApplications, setSelectedApplications] = useState<number[]>(
    []
  );
  const [oldSelectedApplications, setOldSelectedApplications] = useState<
    number[]
  >([]);
  const [selectedAppAttrList, setSelectedAppAttrList] = useState<any[]>([]);
  const [oldSelectedAppAttrList, setOldSelectedAppAttrList] = useState<any[]>(
    []
  );

  useEffect(() => {
    if (editData.state?.edit) {
      setEdit(editData.state.edit);
      setAppGroupId(editData.state.editAppGroupData.id);
      setAppGroupName(editData.state.editAppGroupData.name);
    }
  }, []);
  useEffect(() => {
    fetchSelectedProtocolAttr();
    fetchSelectedAppAttrList();
  }, [appGroupId]);

  const fetchSelectedProtocolAttr = async () => {
    // const currentAppGrpId = appGrpIdRef.current;
      const {data:response,msg} = await getSelectedProtoAttr(1, appGroupId, true);
      if(msg === "success"){
        const newData = response.data;
        console.log("protoNameList",newData)
        setOldSelectedProtoAttrList(newData);
      }else{
        console.error("Error fetching protocol attributes:", response);
        setOldSelectedProtoAttrList([]);
      }
  };

  const fetchSelectedAppAttrList = async () => {
    // const currentAppGrpId = appGrpIdRef.current;
    try {
      const { data: response, msg } = await getSelectedAppAttr(
        1,
        appGroupId,
        true
      );
      if (msg === "success") {
        const newData = response.data;
        console.log("appNameList",newData)
        setOldSelectedAppAttrList(newData);
      } else {
        setOldSelectedAppAttrList([]);
      }
    } catch (error) {
      console.error("Error fetching protocol attributes:", error);
    }
  };

  const handleSelectedApplicationsChange = (selectedIds: number[]) => {
    setSelectedApplications(selectedIds);
  };

  const handleAppAttrList = (appAttrList: any[]) => {
    setSelectedAppAttrList(appAttrList);
  };

  // Handler for proto attribute list changes
  const handleProtoAttrList = (protoAttrList: any[]) => {
    setSelectedProtoAttrList(protoAttrList);
  };

  // Callback to update selected protocols from Protocol component
  const handleSelectedProtocolsChange = (selectedIds: number[]) => {
    setSelectedProtocols(selectedIds);
  };

  // Callback to update selected app attributes
  const handleSelectedAppAttrChange = (selectedIds: number[]) => {
    setSelectedAppAttr(selectedIds);
  };

  // Callback to update selected protocol attributes
  const handleSelectedProtoAttrChange = (selectedIds: number[]) => {
    setSelectedProtoAttr(selectedIds);
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  // Handles name input and validation
  const handleNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = event.target.value;
    setAppGroupName(inputValue); // Always update the name state

    if (inputValue === "") {
      setAppGroupTitle("Application Group");
    } else {
      setAppGroupTitle(inputValue);
    }
  };

  const handleSave = () => {
    // Calculate unselected protocols, app attributes, and proto attributes
    const unselectedProtocols = oldSelectedProtocols.filter(
      (id) => !selectedProtocols.includes(id)
    );
    const unselectedAppAttr = oldSelectedAppAttr.filter(
      (id) => !selectedAppAttr.includes(id)
    );
    const unselectedProtoAttr = oldSelectedProtoAttr.filter(
      (id) => !selectedProtoAttr.includes(id)
    );
    const unselectedApplications = oldSelectedApplications.filter(
      (id) => !selectedApplications.includes(id)
    );

    // Calculate new items only for protocols, app attributes, and proto attributes
    const newlyAddedProtocols = selectedProtocols.filter(
      (id) => !oldSelectedProtocols.includes(id)
    );
    const newlyAddedAppAttr = selectedAppAttr.filter(
      (id) => !oldSelectedAppAttr.includes(id)
    );
    const newlyAddedProtoAttr = selectedProtoAttr.filter(
      (id) => !oldSelectedProtoAttr.includes(id)
    );
    const newlyAddedApplications = selectedApplications.filter(
      (id) => !oldSelectedApplications.includes(id)
    );

    const findProtoNameListDiff = (
      selectedList: number[],
      oldSelectedList: number[]
    ) => {
      // Find IDs that are in selectedList but not in oldSelectedList (newly added)
      const addedProtoIds = selectedList.filter(
        (id) => !oldSelectedList.includes(id)
      );

      // Find IDs that are in oldSelectedList but not in selectedList (removed)
      const removedProtoIds = oldSelectedList.filter(
        (id) => !selectedList.includes(id)
      );

      return {
        addedProtoIds,
        removedProtoIds,
      };
    };

    // Corrected function call with destructuring
    const {
      addedProtoIds: newlyAddedProtoNameList,
      removedProtoIds: unselectedProtoNameList,
    } = findProtoNameListDiff(selectedProtoAttrList, oldSelectedProtoAttrList);
    console.log(selectedAppAttrList);
    const {
      addedProtoIds: newlyAddedAppNameList,
      removedProtoIds: unselectedAppNameList,
    } = findProtoNameListDiff(selectedAppAttrList, oldSelectedAppAttrList);

    const transformToProtoNameList = (selectedList: any[]) => {
      return selectedList.map((proto) => ({
        protoId: proto.id, // Extract protoId
        AttrIds: proto.list.map((attr: any) => attr.id), // Extract all attribute IDs
      }));
    };
    const transformToAppNameList = (selectedList: any[]) => {
      return selectedList.map((proto) => ({
        appId: proto.id, // Extract protoId
        AttrIds: proto.list.map((attr: any) => attr.id), // Extract all attribute IDs
      }));
    };

    const payload = {
      name: appGroupName,
      selected: {
        protoCategoryList: newlyAddedProtocols,
        protoNameList: transformToProtoNameList(newlyAddedProtoNameList),
        appAttrList: newlyAddedAppAttr,
        protoAttrList: newlyAddedProtoAttr,
        appCategoryList: newlyAddedApplications,
        appNameList: transformToAppNameList(newlyAddedAppNameList),
      },
      unselected: {
        protoCategoryList: unselectedProtocols,
        protoNameList: transformToProtoNameList(unselectedProtoNameList),
        appAttrList: unselectedAppAttr,
        protoAttrList: unselectedProtoAttr,
        appCategoryList: unselectedApplications,
        appNameList: transformToAppNameList(unselectedAppNameList),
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
    console.log(payload);
    saveAppGroup(payload);
  };

  // API call to save app group
  const saveAppGroup = async (payload: any) => {
    try {
      if (edit) {
        const {data:response, msg } = await createAppGroup(payload, appGroupId);
        if(msg === 'success'){
          showToast("AppGroup edited successfully", "success", 3000);
          console.log(response);
          navigate("/app-group");
        }else{
          showToast(response.response.data.message || "Something went wrong", "error", 3000);
        }
      } else {
        const { data, msg } = await createAppGroup(payload);
        if (msg === "success") {
          showToast(
            data.message || "AppGroup created successfully",
            "success",
            3000
          );
          navigate("/app-group");
        }else{
          showToast(data.response.data.message || "Something went wrong", "error", 3000);
        }
      }
    } catch (failed) {
      console.error("Error creating app group:", failed);
    }
  };

  // Validate name input using regex
  useEffect(() => {
    const regex = new RegExp(Pattern.NAME);
    if (appGroupName.length === 0) {
      setIsNameValid(false);
      setErrorMsg("");
    } else if (appGroupName.length > 30) {
      setIsNameValid(false);
      setErrorMsg("Name cannot exceed 30 characters");
    } else if (!regex.test(appGroupName)) {
      setIsNameValid(false);
      setErrorMsg("Enter a valid Name");
    } else {
      setIsNameValid(true);
      setErrorMsg("");
    }
  }, [appGroupName]);

  const tabsArr = [
    { label: "Name", value: 0, selectCount: "" },
    {
      label: "Applications",
      value: 1,
      // selectCount: selectedApplications.length + selectedAppAttrList.length,
      selectCount: "",
    },
    {
      label: "Protocols",
      value: 2,
      // selectCount: selectedProtocols.length + selectedProtoAttrList.length,
      selectCount: "",
    },
    // {
    //   label: "Application Attributes",
    //   value: 3,
    //   // selectCount: selectedAppAttr.length,
    //   selectCount: "",
    // },
    // {
    //   label: "Protocol Attributes",
    //   value: 4,
    //   // selectCount: selectedProtoAttr.length,
    //   selectCount: "",
    // },
  ];

  return (
    <Box
      sx={{
        backgroundColor: "background.contentBgColor",
        width: "100%",
        height: "100%",
      }}
    >
      {/* Header Section with Save Button */}
      <Box
        sx={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          height: "56px",
          backgroundColor: "background.paper",
          padding: "0px 16px",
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
            <IconButton size="small" onClick={() => navigate(-1)}>
              <CloseIcon />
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
              {appgroupTitle}
            </Typography>
          </Box>
        </Box>
        {/* Save Button */}
        <Box sx={{ display: "flex", gap: "8px" }}>
          <HeaderBtn
            disabled={!isNameValid}
            handleOnclick={handleSave}
            color={"success"}
            bgcolor={"success.main"}
            title="SAVE"
            icon={"save"}
          />
        </Box>
      </Box>

      {/* Content Section */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "calc(100% - 66px)",
          position: "relative",
        }}
      >
        <Box sx={{ padding: "8px 16px 0px 16px" }}>
          <AccordianTab
            value={value}
            handleTabChange={handleTabChange}
            tabs={tabsArr}
            color="primary.main"
          />
        </Box>
        <Box sx={{ height: "calc(100% - 67px)" }}>
          <PanelItem value={value} index={0}>
            {/* Name Section */}
            <Box
              sx={{ display: "flex", flexDirection: "column", height: "100%" }}
            >
              <Box
                sx={{
                  backgroundColor: "background.contentBgColor",
                  padding: "20px",
                  borderRadius: "12px",
                }}
              >
                <Typography variant="subtitle1" sx={{ marginBottom: "8px" }}>
                  Enter Application Group Name
                </Typography>
                <TextField
                  disabled={edit}
                  value={appGroupName}
                  onChange={handleNameChange}
                  placeholder="Enter Application Group Name"
                  fullWidth
                  autoComplete="off"
                  InputProps={{
                    sx: {
                      borderRadius: "8px",
                      backgroundColor: "background.paper",
                    },
                  }}
                  error={!isNameValid && errMsg !== ""}
                  helperText={errMsg}
                />
              </Box>
            </Box>
          </PanelItem>
          <PanelItem value={value} index={1}>
            {/* Application Section */}
            <Box
              sx={{ display: "flex", flexDirection: "column", height: "100%" }}
            >
              <Applications
                selectedApplications={selectedApplications}
                setOldSelectedApplications={setOldSelectedApplications}
                onSelectedApplicationsChange={handleSelectedApplicationsChange}
                saveSelectedAppAttrList={handleAppAttrList}
                carrySelectedAppAttrList={selectedAppAttrList}
                // setOldSelectedAppAttrList={setOldSelectedAppAttrList}
                appGroupId={appGroupId}
              />
            </Box>
          </PanelItem>
          <PanelItem value={value} index={2}>
            {/* Protocol Section */}
            <Box
              sx={{ display: "flex", flexDirection: "column", height: "100%" }}
            >
              <Protocol
                selectedProtocols={selectedProtocols}
                setOldSelectedProtocols={setOldSelectedProtocols}
                onSelectedProtocolsChange={handleSelectedProtocolsChange}
                saveSelectedProtoAttrList={handleProtoAttrList}
                carrySelectedProtoAttrList={selectedProtoAttrList}
                // setOldSelectedProtoAttrList={setOldSelectedProtoAttrList}
                appGroupId={appGroupId}
              />
            </Box>
          </PanelItem>
          <PanelItem value={value} index={3}>
            {/* Application Attributes */}
            <Box
              sx={{ display: "flex", flexDirection: "column", height: "100%" }}
            >
              <AppAttrList
                selectedAppAttr={selectedAppAttr}
                setOldSelectedAppAttr={setOldSelectedAppAttr}
                onSelectedAppAttrChange={handleSelectedAppAttrChange}
                appGroupId={appGroupId}
              />
            </Box>
          </PanelItem>
          <PanelItem value={value} index={4}>
            {/* Protocol Attributes */}
            <Box
              sx={{ display: "flex", flexDirection: "column", height: "100%" }}
            >
              <ProtoAttrList
                selectedProtoAttr={selectedProtoAttr}
                setOldSelectedProtoAttr={setOldSelectedProtoAttr}
                onSelectedProtoAttrChange={handleSelectedProtoAttrChange}
                appGroupId={appGroupId}
              />
            </Box>
          </PanelItem>
        </Box>
      </Box>
    </Box>
  );
};

export default AppGroupCreateEdit;
