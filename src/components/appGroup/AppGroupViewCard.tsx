import { useState } from "react";
import {
  Box,
  Typography,
  Paper,
  IconButton,
  Tooltip,
  useTheme,
  Stack,
  alpha,
} from "@mui/material";
import SvgComponent from "../SvgComponent";
import type { IconName, SctpPolicy } from "../../utils/types";

interface AppGroupViewCardProps {
  title: string;
  listId?: string;
  text: string;
  totalitem: number | undefined;
  isActive: boolean;
  isAttached: boolean;
  onClick: () => void;
  noOfDevices?: number | null;
  appliedDeviceLength?: number;
  noOfRule?: number;
  onDeleteClickHandleParent?: Function;
  handleEdit?: (e: any) => void;
  handleDelete?: (e: any) => void;
  appliedDevices?: number;
  isShowEditDeleteBtn?: boolean;
  policy?: SctpPolicy;
  isDeleted?: Boolean;
  disabled?: boolean;
}

const AppGroupViewCard = ({
  title,
  text,
  totalitem,
  isActive,
  onClick,
  listId,
  appliedDeviceLength,
  noOfRule,
  onDeleteClickHandleParent,
  noOfDevices,
  handleEdit,
  handleDelete,
  appliedDevices,
  policy,
  isDeleted,
  isShowEditDeleteBtn = true,
  disabled = false,
  isAttached,
}: AppGroupViewCardProps) => {
  const [isMouseoverCard, setIsMouseoverCard] = useState(false);
  // const appliedDevices = Number(appliedDeviceLength) || 0;
  const fillColor =
    appliedDeviceLength! / totalitem! >= 0.5 ? "primary.main" : "orange";
  const icon: IconName =
    appliedDeviceLength! / totalitem! >= 0.5 ? "sync" : "syncProblem";
  const sync: string =
    appliedDeviceLength! / totalitem! >= 0.5 ? "In Sync" : "Not In Sync";
  const handleMouseOver = () => {
    setIsMouseoverCard(true);
  };
  const handleMouseLeave = () => {
    setIsMouseoverCard(false);
  };
  const onDeleteClickHandle = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent event bubbling
    if (onDeleteClickHandleParent) onDeleteClickHandleParent(e, listId);
  };
  const onEditClickHandle = () => {
    // if (onEditClickHnadleParent) onEditClickHnadleParent(listId);
  };

  const theme = useTheme();

  return (
    <>
      <Paper
        elevation={isActive ? 2 : 0}
        sx={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          gap: 1,
          padding: "12px 16px",
          cursor: "pointer",
          height: "100%",
          // backgroundColor: isActive ? "default" : "transparent",
          backgroundColor: isActive
            ? alpha(theme.palette.primary.light, 0.16)
            : "background.paper",
          border: isActive
            ? `1px solid ${theme.palette.primary.light}`
            : "1.5px solid transparent",
          ":hover": {
            // backgroundColor: alpha(theme.palette.primary.light,0.16),
            borderColor: theme.palette.primary.light,
            boxShadow: theme.customShadows.md,
          },
        }}
        onMouseOver={handleMouseOver}
        onMouseLeave={handleMouseLeave}
        onClick={onClick}
      >
        <Box sx={{}}>
          <Typography
            sx={{
              fontFamily: "Montserrat",
              fontSize: "15px",
              fontWeight: 600,
              color: isActive ? "primary.main" : "text.secondary",
              // textTransform: "capitalize",
            }}
          >
            {title}
            {listId && ` (${listId})`}
          </Typography>
        </Box>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            right: 0,
            padding: "12px",
            boxShadow: "none",
            display: "flex",
            gap: 1,
            borderRadius: "8px",
            opacity: isMouseoverCard ? 1 : 0,
            transform: "translateY(-50%)",
          }}
          onMouseOver={handleMouseOver}
        >
          {isAttached && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: "4px",
                color: "text.secondary",
              }}
            >
              <SvgComponent
                icon={"lock"}
                style={{ fill: "currentcolor", width: "18px", height: "18px" }}
              />
              <Typography
                sx={{
                  fontStyle: "italic",
                  fontSize: "12px",
                  fontWeight:'500'
                }}
              >
                Policy Attached
              </Typography>
            </Box>
          )}
          {!isDeleted && !isAttached ? (
            <Tooltip title="Edit">
              <IconButton
                sx={{
                  display: "flex",
                  padding: "4px 8px",
                  borderRadius: "8px",
                  backgroundColor: alpha(theme.palette.primary.main, 0.16),
                  color: "primary.main",
                  ":hover": {
                    backgroundColor: alpha(theme.palette.primary.main, 0.16),
                  },
                }}
                disabled={disabled}
                onClick={!isDeleted ? handleEdit : () => {}}
              >
                <SvgComponent icon="edit" style={{ fill: "currentcolor" }} />
              </IconButton>
            </Tooltip>
          ) : (
            <></>
          )}
          {!isDeleted && !isAttached ? (
            <Tooltip title="Delete">
              <IconButton
                sx={{
                  display: "flex",
                  padding: "4px 8px",
                  borderRadius: "8px",
                  backgroundColor: alpha(theme.palette.error.main, 0.16),
                  color: "error.main",
                  ":hover": {
                    backgroundColor: alpha(theme.palette.error.main, 0.16),
                  },
                }}
                disabled={disabled}
                onClick={onDeleteClickHandle}
              >
                <SvgComponent icon="delete" style={{ fill: "currentcolor" }} />
              </IconButton>
            </Tooltip>
          ) : (
            <></>
          )}
        </Box>
        {policy?.deleted && (
          <Box
            sx={{
              postion: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              backgroundColor: alpha(
                theme.palette.background.contentBgColor,
                0.16
              ),
            }}
          >
            <Typography>This policy is deleting</Typography>
          </Box>
        )}
      </Paper>
    </>
  );
};

export default AppGroupViewCard;
