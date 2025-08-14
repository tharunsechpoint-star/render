import {
  alpha,
  Box,
  Button,
  CircularProgress,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Typography,
  useTheme,
} from "@mui/material";
import React from "react";
import type { ReactNode } from "react";
import SvgComponent from "./SvgComponent";
import { TransitionGroup } from "react-transition-group";

type Props = {
  open: boolean;
  dialogTitle: ReactNode;
  data: string[];
  handleRemoveItem: (item: string) => void;
  handleClose: () => void;
  handleDelete: () => void;
  nonDeletable?: string[];
  totalCount?:number|null
  apiLoading?:boolean
};

const ConfirmSelectedDailog = ({
  open,
  dialogTitle,
  data,
  handleClose,
  handleRemoveItem,
  handleDelete,
  nonDeletable,
  totalCount,
  apiLoading
}: Props) => {
  const theme = useTheme();
  return (
    <Dialog
      open={open}
      onClose={handleClose}
      sx={{
        "& .MuiDialog-paper": {
          minWidth: "710px",
          borderRadius: "8px",
        },
      }}
    >
      <DialogTitle
        sx={{
          padding: "10px 16px",
          display: "flex",
          justifyContent: "space-between",
          backgroundColor: alpha(theme.palette.error.main, 0.06),
        }}
      >
        <Typography
          component={"div"}
          sx={{
            color: "text.secondary",
            fontSize: "16px",
            fontWeight: 600,
          }}
        >
          {dialogTitle}
        </Typography>
        {/* <IconButton
          onClick={handleClose}
          sx={{
            padding: "0px",
          }}
        >
          <SvgComponent
            icon="close"
            style={{ fill: theme.palette.text.secondary }}
          />
        </IconButton> */}
      </DialogTitle>
      <DialogContent
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "8px",
          padding: "5px 16px !important",
        }}
      >
        {data.length < 30 && (totalCount || !totalCount) ? (
          <>
            {nonDeletable && nonDeletable.length > 0 ? (
              <Typography
                color={"error"}
                align="center"
                sx={{
                  fontSize: "12px",
                  fontWeight: 500,
                  lineHeight: "20px",
                  maxWidth: "85%",
                }}
              >
                The disabled <b>URL files</b> are part of active{" "}
                <b>URL groups</b> and cannot be deleted.
                {/* {`The Selected URL files ( ${nonDeletable.map(
                  (item) => item
                )}) are part of active URL Groups and cannot be deleted.`} */}
              </Typography>
            ) : (
              <Typography
                sx={{
                  color: "text.secondary",
                  fontSize: "12px",
                  fontWeight: 400,
                  lineHeight: "20px",
                }}
              >
                Are you sure you want to permanently delete selected
              </Typography>
            )}
            <Box
              sx={{
                width: "100%",
              }}
            >
              <Box
                sx={{
                  padding: "8px 12px",
                  backgroundColor: "background.contentBgColor",
                  borderRadius: "8px",
                }}
              >
                <TransitionGroup
                  style={{
                    width: "100%",
                    display: "grid",
                    gridTemplateColumns:
                      data.length === 1
                        ? "1fr" // 1 item: take full width
                        : data.length < 5
                        ? "repeat(2, 1fr)" // 2 items: 2 equal-width columns
                        : "repeat(3, 1fr)",
                    gridAutoRows: "min-content",
                    gap: "8px",
                  }}
                >
                  {data.map((item, index) => {
                    return (
                      <Collapse key={index}>
                        <Paper
                          sx={{
                            padding: "12px",
                            display: "flex",
                            gap: "22px",
                            justifyContent: "space-between",
                            alignItems: "center",
                            borderRadius: "8px",
                            overflow: "hidden",
                            height: "36px",
                            backgroundColor:
                              nonDeletable && nonDeletable.includes(item)
                                ? alpha(theme.palette.background.paper, 0.14)
                                : "default",
                            boxShadow: theme.customShadows.md,
                          }}
                        >
                          <Typography
                            sx={{
                              fontSize: "12px",
                              fontWeight: 400,
                              lineHeight: "20px",
                              color:
                                nonDeletable && nonDeletable.includes(item)
                                  ? alpha(theme.palette.text.primary, 0.54)
                                  : "text.primary",
                              overflow: "hidden",
                              maxWidth: "160px",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {item}
                          </Typography>
                          <IconButton
                            sx={{
                              padding: "0px",
                            }}
                            onClick={() => handleRemoveItem(item)}
                          >
                            <SvgComponent
                              icon="close"
                              style={{
                                fill: "currentcolor",
                                width: "16px",
                                height: "16px",
                              }}
                            />
                          </IconButton>
                        </Paper>
                      </Collapse>
                    );
                  })}
                </TransitionGroup>
              </Box>
            </Box>
          </>
        ) : (
          <Typography
            textAlign={"center"}
            sx={{
              padding: "8px",
              color: "text.secondary",
              fontSize: "12px",
              fontWeight: 400,
              lineHeight: "20px",
              whiteSpace: "balance",
            }}
            noWrap={true}
          >
            Are you sure you want to <br /> permanently delete
            <Typography
              color={"error"}
              sx={{
                fontSize: "12px",
                fontWeight: 600,
              }}
              component="span"
            >
              {" "}
              {totalCount ? totalCount : data.length}{" "}
            </Typography>
            Items
          </Typography>
        )}
      </DialogContent>
      <DialogActions>
        <Box
          sx={{
            display: "flex",
            gap: "14px",
          }}
        >
          <Button
            variant="outlined"
            onClick={handleClose}
            sx={{
              color: "text.primary",
              borderColor: theme.palette.grey[400],
              ":hover": {
                borderColor: theme.palette.grey[600],
                backgroundColor: alpha(theme.palette.grey[600], 0.05),
              },
            }}
          >
            cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDelete}
            disabled={nonDeletable&&nonDeletable.length === data.length||apiLoading}
            startIcon={
              apiLoading && (
                <CircularProgress size={'21px'} sx={{color:'#fff'}}/>
              )
            }
          >
            Delete
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmSelectedDailog;
