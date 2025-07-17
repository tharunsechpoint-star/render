import { alpha, Box, Checkbox, Typography, useTheme } from "@mui/material";
import React from "react";
import type {
  DeviceBlock,
  DeviceGroupBlock,
} from "../utils/types";
import AccordionDetailsView from "./AccordionDetailsView";
import type { ParticularUrlGroup } from "../pages/webFiltering/UrlInterface";

interface AccordionProps {
  data: DeviceGroupBlock[]; // Generic data structure
  setData: React.Dispatch<React.SetStateAction<DeviceGroupBlock[]>>;
  urlGroup?: ParticularUrlGroup | null | any;
}

const DeviceGroupAccordion = ({
  data,
  setData,
  urlGroup,
}: AccordionProps) => {
  const theme = useTheme();

  const handleSelectAllDevicesFromGroup = (
    _event: React.ChangeEvent<HTMLInputElement>,
    group: DeviceGroupBlock
  ) => {
    const shouldSelectAll = !group.applied; // Toggle selection state

    // Update the applied status of all devices in the group
    const updatedDevices = group.devices.map((device) => ({
      ...device,
      applied: shouldSelectAll,
    }));

    // Update the group's applied status and all devices' applied status
    setData((prev) => {
      const updatedData = prev.map((item) => {
        if (item.id === group.id) {
          return {
            ...item,
            devices: updatedDevices, // Update all devices
            applied: shouldSelectAll, // Update group applied status
          };
        }
        return item;
      });

      return updatedData; // Return updated data
    });
  };

  const handleItemSelection = (
    group: DeviceGroupBlock,
    device: DeviceBlock,
    isChecked: boolean
  ) => {

    // Update the `applied` status for the selected device
    for (let i = 0; i < group.devices.length; i++) {
      if (group.devices[i].id === device.id) {
        group.devices[i].applied = isChecked;

        // Check if all devices in the group are now selected
        const allDevicesSelected = group.devices.every(
          (device) => device.applied
        );

        // Update the group `applied` field based on allDevicesSelected
        setData((prev) => {
          const updatedData = prev.map((item) => {
            if (item.id === group.id) {
              return {
                ...item,
                devices: group.devices,
                applied: allDevicesSelected, // Update the group's applied status
              };
            }
            return item;
          });
          return updatedData;
        });

        break;
      }
    }
  };

  const someSelectedDevicesFromGroup = (group: DeviceGroupBlock) => {
    const findGroupFromSelected = data?.find((g) => g.id === group.id);

    // Check if some but not all devices are selected
    const someDevicesApplied =
      findGroupFromSelected?.devices?.some((device) => device.applied) || false;
    const allDevicesApplied =
      findGroupFromSelected?.devices?.every((device) => device.applied) ||
      false;

    // Return true if some devices are selected but not all
    return someDevicesApplied && !allDevicesApplied;
  };

  return (
    <>
      {data.map((group, _index) => (
        <AccordionDetailsView
          key={group.id}
          accordionTitle={group.name}
          summaryAction={
            <Checkbox
              sx={{
                padding: "0px",
              }}
              checked={group.applied || false}
              indeterminate={someSelectedDevicesFromGroup(group)}
              onChange={(e: any) => handleSelectAllDevicesFromGroup(e, group)}
              onClick={(event) => event.stopPropagation()}
            />
          }
          content={
            <Box sx={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              {group.devices.length > 0 ? (
                group.devices.map((device) => {
                  const isSelected = device.applied;
                  const getGroupApplied = urlGroup?.allDeviceGroups?.find(
                    (myGroup:DeviceGroupBlock) => myGroup.id === group.id
                  )?.applied;
                  const isDisabled =
                    (urlGroup && getGroupApplied && group.devices.length > 1) ||
                    false;
                  return (
                    <Box
                      key={device.id}
                      sx={{
                        width: "100%",
                        display: "flex",
                        alignItems: "center",
                        padding: "8px 12px",
                        cursor: "pointer",
                        //   justifyContent:'space-between',
                        gap: 1.5,
                        backgroundColor: isSelected
                          ? alpha(theme.palette.primary.main, 0.16)
                          : "initial",
                        color: "text.secondary",
                        ":hover": {
                          backgroundColor: alpha(
                            theme.palette.primary.main,
                            0.16
                          ),
                          color: "primary.main",
                        },
                      }}
                      onClick={() => {
                        if(!isDisabled){
                          handleItemSelection(group, device, !isSelected);
                        }
                      }}
                    >
                      <Checkbox
                        sx={{
                          padding: "0px",
                          color: "currentcolor",
                        }}
                        color="primary"
                        checked={isSelected || false}
                        disabled={isDisabled}
                        onChange={(event) => {
                          if (!isDisabled) {
                            handleItemSelection(
                              group,
                              device,
                              event.target.checked
                            );
                          }
                        }}
                        // onClick={(event) => event.stopPropagation()}
                      />
                      <Typography
                        sx={{
                          color: "currentcolor",
                          fontSize: "14px",
                          fontWeight: 600,
                          lineHeight: "20px",
                          whiteSpace: "normal", // Allow wrapping
                          wordBreak: "break-word", // Required for the clamping
                          overflow: "hidden", // Hide the overflowing text
                        }}
                      >
                        {device.name}
                      </Typography>
                    </Box>
                  );
                })
              ) : (
                <Box
                  sx={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    padding: "8px 16px",
                    cursor: "pointer",
                    //   justifyContent:'space-between',
                    gap: 1.5,
                    backgroundColor:
                      // ? alpha(theme.palette.primary.main, 0.16)
                      "initial",
                    ":hover": {
                      backgroundColor: alpha(theme.palette.primary.main, 0.16),
                      color: "primary.main",
                    },
                  }}
                >
                  <Typography
                    sx={{
                      color: "currentcolor",
                      fontSize: "14px",
                      fontWeight: 500,
                      lineHeight: "20px",
                    }}
                  >
                    No Device
                  </Typography>
                </Box>
              )}
            </Box>
          }
        />
      ))}
    </>
  );
};

export default DeviceGroupAccordion;