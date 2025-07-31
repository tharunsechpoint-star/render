import { useEffect, useState } from "react";
import moment from 'moment';
import {
  Box,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  InputAdornment,
  useTheme,
  Pagination,
  CircularProgress,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  MenuItem,
  FormControl,
  Select
} from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";

import "react-datepicker/dist/react-datepicker.css";
import SvgComponent from "../../components/SvgComponent";
import HeaderTitle from "../../components/header/HeaderTitle";
import Header from "../../components/header/Header";
import { getLogs, downloadLogs, getAuditLogs } from "./logService";
import { useDebounce } from "../../utils/useDeblunce";
import CustomDateTimePicker from "./StyledDateTimePicker";
import { format } from "date-fns";
import  { AuditModule } from "./logsInterface";


const LogViewer = () => {

  const theme = useTheme();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [isDownloading, setIsDownloading] = useState(false);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
const [selectedAuditModule, setSelectedAuditModule] = useState<AuditModule | "">("");

  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [tab, setTab] = useState("syslog");
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);

  const [downloadModalOpen, setDownloadModalOpen] = useState(false);
  const [downloadStartDate, setDownloadStartDate] = useState<Date | null>(null);
  const [downloadEndDate, setDownloadEndDate] = useState<Date | null>(null);

  const formatToUTC = (date: Date | null) => {
    return date ? new Date(date).toISOString() : undefined;
  };

 
  const fetchLogs = async () => {
    try {
      let response: any;

      if (tab === "auditlogs") {
        response = await getAuditLogs({
          search,
          module: selectedAuditModule || undefined, // optional: you can bind a module filter later
          startDate: formatToUTC(startDate),
          endDate: formatToUTC(endDate),
          page,
          limit,
        });
      } else {
        response = await getLogs({
          search,
          service: tab,
          startDate: formatToUTC(startDate),
          endDate: formatToUTC(endDate),
          page,
          limit,
        });
      }

      console.log("Response Logs:", response);

      let logs = (tab === "sshlogs" || tab === "auditlogs") ? response?.result : response.result?.logs || [];

      if (tab === "config_AUDIT") {
        logs = logs.map((log: any) => {
          const match = log.log.match(
            /User:\s*(.*?)\s*IP:\s*(.*?)\s*\((.*?)\)\s*(.*)/
          );
          return {
            ...log,
            user: match ? match[1] : "Unknown",
            ip: match ? match[2].replace("ACTION:", '') : "Unknown",
            action: match ? `${match[3]} ${match[4]}`.trim() : "Unknown",
          };
        });
      }

      setLogs(logs);
      const total = (tab === "sshlogs"||tab === "auditlogs") ? response?.total : response?.result?.total || 0;
      setTotalPages(Math.ceil(total / limit));

    } catch (error) {
      console.error("Error fetching logs:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Fetch logs initially
    setLoading(true);
    fetchLogs();

    // Set up interval to call API every 10 seconds
    const interval = setInterval(() => {
      fetchLogs();
    }, 10000);

    // Cleanup function to clear interval when component unmounts or dependencies change
    return () => clearInterval(interval);
  }, [debouncedSearch, tab, startDate, endDate, page, rowsPerPage,selectedAuditModule]);

  const handleDownloadLogs = async (): Promise<void> => {
    if (!downloadStartDate || !downloadEndDate) {
      alert("Please select both start and end dates.");
      return;
    }
    setIsDownloading(true);
    try {
      const startDateUTC: string = formatToUTC(downloadStartDate) as string;
      const endDateUTC: string = formatToUTC(downloadEndDate) as string;

      if (!startDateUTC || !endDateUTC) {
        throw new Error("Invalid date format");
      }

      const response = await downloadLogs(startDateUTC, endDateUTC);

      if (!response) {
        throw new Error("Failed to download logs. No data received.");
      }

      // ✅ Create a blob and trigger the download
      const blob =
        response instanceof Blob
          ? response
          : new Blob([response], { type: "application/zip" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `logs_${startDateUTC}_to_${endDateUTC}.zip`
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url); // ✅ Free up memory
    } catch (error) {
      console.error("Error downloading logs:", error);
      alert("An error occurred while downloading the logs. Please try again.");
    } finally {
      setIsDownloading(false);
      setDownloadModalOpen(false);
      fetchLogs();
    }
  };
  useEffect(() => {
    setStartDate(null);
    setEndDate(null);
  }, [tab]);


  const columns =
    tab === "config_AUDIT"
      ? [
        { field: "timestamp", headerName: "TIMESTAMP" },
        { field: "user", headerName: "USER" },
        { field: "ip", headerName: "IP ADDRESS" },
        { field: "action", headerName: "ACTION" },
      ]
      : tab === "auditlogs"
        ? [
          { field: "start_time", headerName: "RREQUEST TIME" },
          { field: "end_time", headerName: "RESPONSE TIME" },
          { field: "username", headerName: "USERNAME" },
          { field: "ip", headerName: "IP ADDRESS" },
          { field: "module", headerName: "MODULE" },
          { field: "message", headerName: "MESSAGE" },
          { field: "duration_ms", headerName: "DURATION" },
          { field: "status_code", headerName: "STATUS CODE" },
        ]
        : [
          { field: "timestamp", headerName: "TIMESTAMP" },
          { field: "log", headerName: "LOG MESSAGE" },
        ];



  return (
    <Box sx={{ padding: 3 }}>
      <Box
        sx={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Paper
          sx={{
            position: "sticky",
            left: 0,
            top: 0,
            padding: "24px 24px 12px 24px",
            backgroundColor: "background.bgColor",
            display: "flex",
            justifyContent: "space-between",
            zIndex: 1,
            boxShadow: theme.customShadows.sm,
          }}
        >
          <Header
            childrenTop={
              <>
                <HeaderTitle title="Logs" />
              </>
            }
            childrenBottom={<></>}
          />

          <Button
            variant="contained"
            color="primary"
            startIcon={<DownloadIcon />}
            onClick={() => setDownloadModalOpen(true)}
          >
            Download Logs
          </Button>
        </Paper>
      </Box>
      <Box sx={{ display: "flex", justifyContent: "start" }}>
        <Tabs value={tab} onChange={(e, newValue) => setTab(newValue)} centered>
          <Tab label="Syslogs" value="syslog" />
          {/* <Tab label="Auth Logs" value="config_auth" /> */}
          <Tab label="Auditing Logs" value="config_AUDIT" />
          <Tab label="ssh Logs" value="sshlogs" />
          <Tab label="Request Audit Logs" value="auditlogs" />
        </Tabs>
      </Box>
      <Box
        sx={{
          borderRadius: "0px 0px 8px 8px",
          marginBottom: "4px",
          boxShadow: theme.customShadows.md,

          gap: 1,
          width: "100%",
          // paddingLeft: "16px",
        }}
      >

        <Box sx={{ display: "flex", gap: 2, marginBottom: 2, background: 'white', padding: '12px', borderRadius: '5px' }}>

          <CustomDateTimePicker selectedDate={startDate} onChange={setStartDate} label="Start Date & Time" rootPortal maxDate={new Date()} />
          <CustomDateTimePicker selectedDate={endDate} onChange={setEndDate} label="End Date & Time" rootPortal minDate={startDate ? startDate : new Date()} // Prevent selection before start date
            maxDate={new Date()} />
 {tab === "auditlogs" && (
  <FormControl size="small" sx={{ minWidth: 200 }}>
    <Select
      displayEmpty
      value={selectedAuditModule}
      onChange={(e) => {
        setSelectedAuditModule(e.target.value as AuditModule);
        setPage(1); // reset to first page when filter changes
      }}
    >
      <MenuItem value="">All Modules</MenuItem>
      {Object.entries(AuditModule).map(([key, value]) => (
        <MenuItem key={key} value={value}>
          {value}
        </MenuItem>
      ))}
    </Select>
  </FormControl>
)}

          <TextField
            sx={{
              width: "100%",
              color: "text.secondary",
              fontWeight: "500",
              fontSize: "15px",
              padding: "0px",
              borderRadius: "0px 0px 8px 8px",
              input: {
                "&::placeholder": {
                  opacity: 1,
                  color: "text.secondary",
                  fontWeight: "500",
                },
              },
              "&.Mui-focused": {
                borderBottomColor: "primary",
              },
              "& .MuiInputBase-input": {
                padding: "8px 4px",
                borderRadius: "8px",
              },
              ".mui-brst4b-MuiInputBase-root-MuiFilledInput-root, .MuiInputBase-root": {
                "&:before": {
                  display: "none",
                },
                "&:after": {
                  borderRadius: "8px",
                },
                borderRadius: "8px",
              },
              ".css-v1cdw1-MuiInputBase-root-MuiFilledInput-root": {
                backgroundColor: "background.bgColor",
              },
            }}
            InputProps={{
              disableUnderline: false,
              startAdornment: (
                <InputAdornment
                  position="start"
                  sx={{
                    color: "text.secondary",
                  }}
                >
                  <SvgComponent
                    icon="personSearch"
                    style={{ fill: "skyblue" }}
                  />
                </InputAdornment>
              ),
              style: {
                fontSize: "16px",
                fontWeight: "600",
                fontFamily: "Montserrat",
                color: "text.secondary",
              },
            }}
            label="Search Logs"
            variant="outlined"
            fullWidth
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

        </Box>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            {tab === "sshlogs" ? (
              <TableRow>
                <TableCell><b>USER NAME</b></TableCell>
                <TableCell><b>IP ADDRESS</b></TableCell>
                <TableCell><b>SESSION ID</b></TableCell>
                <TableCell><b>LOG TIME</b></TableCell>
                <TableCell><b>LOGOUT TIME</b></TableCell>
                <TableCell><b>STATUS</b></TableCell>
              </TableRow>
            ) : tab === "config_AUDIT" ? (
              <TableRow>
                <TableCell width={200}><b>LOG TIME</b></TableCell>
                <TableCell><b>USER</b></TableCell>
                <TableCell><b>IP ADDRESS</b></TableCell>
                <TableCell><b>ACTION</b></TableCell>
              </TableRow>
            ) : tab === "auditlogs" ? (
              <TableRow>
                <TableCell><b>REQUEST TIME</b></TableCell>
                <TableCell><b>RESPONSE TIME</b></TableCell>
                <TableCell><b>USERNAME</b></TableCell>
                <TableCell><b>IP ADDRESS</b></TableCell>
                <TableCell><b>MODULE</b></TableCell>
                <TableCell><b>MESSAGE</b></TableCell>
                <TableCell><b>DURATION (ms)</b></TableCell>
                <TableCell><b>STATUS CODE</b></TableCell>
              </TableRow>
            ) : (
              <TableRow>
                <TableCell width={300}><b>LOG TIME</b></TableCell>
                <TableCell><b>MESSAGE</b></TableCell>
              </TableRow>
            )}
          </TableHead>


          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={columns.length} align="center">
                  <CircularProgress />
                </TableCell>
              </TableRow>
            ) : logs.length > 0 ? (
              logs.map((log) => (
                <TableRow key={log.id}>
                  {tab === "sshlogs" ? (
                    <>
                      <TableCell>{log?.username || "-"}</TableCell>
                      <TableCell>{log?.ip_address || "-"}</TableCell>
                      <TableCell>{log?.session_id || "-"}</TableCell>
                      <TableCell>
                        {log.login_time
                          ? moment(log.login_time * 1000).format("YYYY-MM-DD HH:mm:ss")
                          : "-"}
                      </TableCell>
                      <TableCell>
                        {log.logout_time
                          ? moment(log.logout_time * 1000).format("YYYY-MM-DD HH:mm:ss")
                          : "-"}
                      </TableCell>
                      <TableCell>{log?.status || "-"}</TableCell>
                    </>
                  ) : (
                
                    columns.map((col) => (
                      <TableCell key={col.field}>
                        {(col.field === "timestamp"||col.field === "start_time"||col.field === "end_time")
                          ? moment(log[col.field]).format("YYYY-MM-DD HH:mm:ss")
                          : log[col.field]===0?0:log[col.field]||"-" }
                      </TableCell>
                    ))
                  )}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} align="center">
                  No logs found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
     
      <Box sx={{ display: "flex", justifyContent: "end", mt: 2, alignItems: 'center' }}>
        <FormControl size="small">

          <Select
            value={rowsPerPage}
            onChange={(e) => {
              setRowsPerPage(Number(e.target.value));
              setPage(1);
            }}
          >
            <MenuItem value={10}>10</MenuItem>
            <MenuItem value={25}>25</MenuItem>
            <MenuItem value={50}>50</MenuItem>
          </Select>
        </FormControl>
        <Pagination
          count={totalPages}
          page={page}
          onChange={(e, value) => setPage(value)}
          color="primary"
        />
      </Box>

      <Dialog
        open={downloadModalOpen}
        onClose={() => setDownloadModalOpen(false)}
        sx={{
          "& .MuiDialog-paper": {
            width: "700px",
            maxWidth: "md",
            overflow: "visible",
          },
        }} // 🔹 Set modal size
      >
        <DialogTitle>Select Date Range</DialogTitle>

        <DialogContent>
          {/* 🔹 Box for proper row alignment */}
          <Box sx={{ display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap" }}>
            <CustomDateTimePicker
              label="Start Date"
              selectedDate={downloadStartDate}
              onChange={(date) => setDownloadStartDate(date)}
              maxDate={new Date()}
            // ✅ Prevents overflow
            />
            <CustomDateTimePicker
              label="End Date"
              selectedDate={downloadEndDate}
              onChange={(date) => setDownloadEndDate(date)}
              minDate={downloadStartDate ? downloadStartDate : new Date()}
              maxDate={new Date()}
            // ✅ Prevents overflow
            />
          </Box>
        </DialogContent>

        <DialogActions sx={{ justifyContent: "space-between", p: 2 }}>
          <Button onClick={() => setDownloadModalOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleDownloadLogs}
          >
            {isDownloading ? (
              <CircularProgress size={24} color="inherit" />
            ) : (
              "Download"
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default LogViewer;