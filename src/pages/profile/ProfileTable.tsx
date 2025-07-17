import React, { useState } from "react";
import type { profileObj } from "./profileInterface";
import {
  Box,
  CircularProgress,
  Collapse,
  IconButton,
  keyframes,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useTheme,
} from "@mui/material";
import type { SxProps } from "@mui/material";
import SvgComponent from "../../components/SvgComponent";
import {
  byteToUnitConverterGraph,
  getFormattedDate,
} from "../../common/helper/helper";

type Props = {
  data: profileObj | undefined;
  isLoading: boolean;
};

const styles: SxProps = {
  border: "none",
};
const textStyles: SxProps = {
  fontWeight: 400,
  fontSize: "0.875rem",
  lineHeight: 1.43,
  display: "table-cell",
  verticalAlign: "inherit",
  borderBottom: "1px solid rgba(224, 224, 224, 1)",
  textAlign: "left",
  padding: "16px",
  color: " rgba(0, 0, 0, 0.87)",
};

const ProfileTable = ({ data, isLoading }: Props) => {
  const [openRows, setOpenRows] = useState<Record<number, boolean>>({});
  const theme = useTheme();
  const toggleRow = (id: number) => {
    setOpenRows((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const bounce = keyframes`
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(3.5px); }
  `;

  return (
    <TableContainer
      component={Paper}
      sx={{ transition: "0.4s height ease-in-out", transitionDelay: "0.1s" }}
    >
      <Table stickyHeader aria-label="sticky table" size="medium">
        <TableHead>
          <TableRow>
            <TableCell>File Categories</TableCell>
            <TableCell>File Name</TableCell>
            <TableCell>Category</TableCell>
            <TableCell>Size</TableCell>
            <TableCell>Count</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Updated At</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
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
            Object.entries(data?.files || {}).map(([fileType, files]) => {
              if (files.length === 0) return null; // Skip empty categories

              // if (fileType === "hashed_deny") {
              // First file as collapsible, others inside collapse
              const firstFile = files[0];
              const remainingFiles = files.slice(1);
              return (
                <React.Fragment key={fileType}>
                  <TableRow
                    onClick={() => {
                      if (remainingFiles.length === 0) {
                        return;
                      }
                      toggleRow(firstFile.id);
                    }}
                    sx={{
                      cursor: remainingFiles.length > 0 ? "pointer" : "default",
                      borderRadius: "8px",
                      overflow: "hidden",
                      transition: "all 250ms ease",
                      zIndex: 0,
                      ":hover": {
                        transform: "scale(1.009)",
                        backgroundColor: theme.palette.background.paper,
                        zIndex: 1,
                      },
                    }}
                  >
                    <TableCell
                      sx={{
                        ...(remainingFiles.length > 0 && openRows[firstFile.id]
                          ? { ...styles }
                          : {}),
                        borderRadius: "8px 0px 0px 8px",
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        {remainingFiles.length > 0 && (
                          <IconButton
                            sx={{
                              padding: "0px",
                              margin: 0,
                              animation: `${bounce} 1s infinite ease-in-out`,
                            }}
                          >
                            <SvgComponent
                              icon={
                                openRows[firstFile.id]
                                  ? "keyboard_arrow_up"
                                  : "keyboard_arrow_down"
                              }
                            />
                          </IconButton>
                        )}
                        <Typography>{fileType}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>{firstFile.name}</TableCell>
                    <TableCell sx={{ textTransform: "capitalize" }}>
                      {firstFile.fileType || "-"}
                    </TableCell>
                    <TableCell>
                      {byteToUnitConverterGraph(Number(firstFile.size))}
                    </TableCell>
                    <TableCell>{firstFile.count}</TableCell>
                    <TableCell sx={{ textTransform: "capitalize" }}>
                      {firstFile.status}
                    </TableCell>
                    <TableCell
                      sx={{
                        borderRadius: "0px 8px 8px 0px",
                      }}
                    >
                      {getFormattedDate(firstFile.updatedAt)}
                    </TableCell>
                  </TableRow>
                  {remainingFiles.map((file, index) => (
                    <TableRow
                      key={file.id}
                      sx={{
                        borderRadius: "8px",
                        display: openRows[firstFile.id] ? "table-row" : "none",
                        opacity: openRows[firstFile.id] ? 1 : 0,
                        transform: openRows[firstFile.id]
                          ? "scaleY(1)"
                          : "scaleY(0)",
                        transitionProperty: "transform display opacity",
                        transitionDuration: "500ms",
                        transitionBehavior: "allow-discrete",
                        boxShadow:
                          index === remainingFiles.length - 1
                            ? theme.customShadows.md
                            : "none",
                        overflow: "hidden",
                        "@starting-style": {
                          // display:'none',
                          opacity: 0,
                          transform: "scaleY(0)",
                        },
                        // transition: "all 250ms ease",
                        zIndex: 0,
                        ":hover": {
                          transform: "scale(1.009)",
                          backgroundColor: theme.palette.background.paper,
                          zIndex: 1,
                        },
                      }}
                    >
                      <TableCell
                        sx={{
                          visibility: "hidden",
                          border:
                            index === remainingFiles.length - 1
                              ? "default"
                              : "none",
                        }}
                      >
                        {file.fileCategory.fileType}
                      </TableCell>
                      <TableCell
                        sx={{
                          ...textStyles,
                        }}
                      >
                        {file.name}
                      </TableCell>
                      <TableCell
                        sx={{
                          ...textStyles,
                          textTransform: "capitalize",
                        }}
                      >
                        {file.fileType || "-"}
                      </TableCell>
                      <TableCell
                        sx={{
                          ...textStyles,
                        }}
                      >
                        {byteToUnitConverterGraph(Number(file.size))}
                      </TableCell>
                      <TableCell
                        sx={{
                          ...textStyles,
                        }}
                      >
                        {file.count}
                      </TableCell>
                      <TableCell
                        sx={{
                          ...textStyles,
                          textTransform: "capitalize",
                        }}
                      >
                        {file.status}
                      </TableCell>
                      <TableCell
                        sx={{
                          ...textStyles,
                          // ...styles,
                        }}
                      >
                        {getFormattedDate(file.createdAt)}
                      </TableCell>
                    </TableRow>
                  ))}
                </React.Fragment>
              );
              // }

              // Normal rows for other file types
              // return files.map((file) => (
              //   <TableRow
              //     key={file.id}
              //     sx={{
              //       borderRadius: "8px",
              //       overflow: "hidden",
              //       boxShadow: theme.customShadows.sm,
              //     }}
              //   >
              //     <TableCell
              //       sx={{
              //         borderRadius: "8px 0px 0px 8px",
              //       }}
              //     >
              //       {file.fileCategory.fileType}
              //     </TableCell>
              //     <TableCell>{file.name}</TableCell>
              //     <TableCell>
              //       {(parseInt(file.size) / 1024).toFixed(2)} KB
              //     </TableCell>
              //     <TableCell>{file.count}</TableCell>
              //     <TableCell sx={{ textTransform: "capitalize" }}>
              //       {file.status}
              //     </TableCell>
              //     <TableCell
              //       sx={{
              //         borderRadius: "0px 8px 8px 0px",
              //       }}
              //     >
              //       {new Date(file.createdAt).toLocaleString()}
              //     </TableCell>
              //   </TableRow>
              // ));
            })
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default ProfileTable;

//   const [open, setOpen] = useState(false);

//   // Get file groups
//   const hashedAllowFiles = data?.files.hashed_allow || [];
//   const hashedDenyFiles = data?.files.hashed_deny || [];
//   const firstHashedDenyFile = hashedDenyFiles.length > 0 ? hashedDenyFiles[0] : null;
//   const remainingHashedDenyFiles = hashedDenyFiles.slice(1);
// <TableContainer
//   component={Paper}
//   sx={{ transition: "0.4s height ease-in-out", transitionDelay: "0.1s" }}
// >
//   <Table stickyHeader aria-label="sticky table" size="medium">
//     <TableHead>
//       <TableRow>
//         <TableCell />
//         <TableCell>File Name</TableCell>
//         <TableCell>Size</TableCell>
//         <TableCell>Count</TableCell>
//         <TableCell>Status</TableCell>
//         <TableCell>Created At</TableCell>
//       </TableRow>
//     </TableHead>
//     <TableBody>
//       {hashedAllowFiles.map((file) => (
//         <TableRow key={file.id}>
//           <TableCell />
//           <TableCell>{file.name}</TableCell>
//           <TableCell>{(parseInt(file.size) / 1024).toFixed(2)} KB</TableCell>
//           <TableCell>{file.count}</TableCell>
//           <TableCell>{file.status}</TableCell>
//           <TableCell>{new Date(file.createdAt).toLocaleString()}</TableCell>
//         </TableRow>
//       ))}
//       {firstHashedDenyFile && (
//         <>
//           <TableRow>
//             <TableCell>
//               <IconButton size="small" onClick={() => setOpen(!open)}>
//                 {open ? <SvgComponent icon="arrowUpward" style={{fill:'currentcolor'}}/> : <SvgComponent icon="ExpandMore" style={{fill:'currentcolor'}}/>}
//               </IconButton>
//             </TableCell>
//             <TableCell>{firstHashedDenyFile.name}</TableCell>
//             <TableCell>{(parseInt(firstHashedDenyFile.size) / 1024).toFixed(2)} KB</TableCell>
//             <TableCell>{firstHashedDenyFile.count}</TableCell>
//             <TableCell>{firstHashedDenyFile.status}</TableCell>
//             <TableCell>{new Date(firstHashedDenyFile.createdAt).toLocaleString()}</TableCell>
//           </TableRow>

//           {/* Collapsible Section for remaining hashed_deny files */}
//           <TableRow>
//             <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
//               <Collapse in={open} timeout="auto" unmountOnExit>
//                 <Box sx={{ marginLeft: 3 }}>
//                   {remainingHashedDenyFiles.map((file) => (
//                     <TableRow key={file.id}>
//                       <TableCell />
//                       <TableCell>{file.name}</TableCell>
//                       <TableCell>{(parseInt(file.size) / 1024).toFixed(2)} KB</TableCell>
//                       <TableCell>{file.count}</TableCell>
//                       <TableCell>{file.status}</TableCell>
//                       <TableCell>{new Date(file.createdAt).toLocaleString()}</TableCell>
//                     </TableRow>
//                   ))}
//                 </Box>
//               </Collapse>
//             </TableCell>
//           </TableRow>
//         </>
//       )}
//     </TableBody>
//   </Table>
// </TableContainer>
