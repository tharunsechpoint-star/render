import React, { useMemo, useState } from "react";
import type { subscriber } from "./profileInterface";
import {
  Box,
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
import SearchInputs from "../../components/SearchInputs";
import SvgComponent from "../../components/SvgComponent";

type Props = {
  subscriber: subscriber[];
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

const SubscriberDetails = ({ subscriber }: Props) => {
  const theme = useTheme();

  const [openRows, setOpenRows] = useState<Record<string, boolean>>({});
  const [searchText, setSearchText] = useState<string>("");

  const toggleRow = (id: string) => {
    setOpenRows((prev) => ({ ...prev, [id]: !prev[id] }));
  };
  const bounce = keyframes`
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(3.5px); }
      `;

  const filteredSubscribers = useMemo(() => {
    return subscriber.filter(
      (sub) =>
        sub.name.toLowerCase().includes(searchText.toLowerCase()) ||
        sub.subscriberId.toLowerCase().includes(searchText.toLowerCase())
    );
  }, [searchText, subscriber]);
  return (
    <Box
      sx={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        padding: "8px",
      }}
    >
      <Paper
        sx={{
          padding: "6px 10px",
        }}
      >
        <SearchInputs
          placeholder="Search "
          value={searchText}
          handleSearch={(e: any) => {
            setSearchText(e.target.value);
          }}
          colorBlue
        />
      </Paper>
      <TableContainer
        component={Paper}
        sx={{
          transition: "0.4s height ease-in-out",
          transitionDelay: "0.1s",
        }}
      >
        <Table stickyHeader aria-label="sticky table" size="medium">
          <TableHead>
            <TableRow>
              <TableCell>Subscriber ID</TableCell>
              {/* <TableCell>name</TableCell> */}
              <TableCell>IPv4</TableCell>
              <TableCell sx={{ width: "300px" }}>IPv6</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredSubscribers &&
              filteredSubscribers.map((subscriber) => {
                const ipv4List = subscriber.subscriberIps.filter(
                  (ip) => ip.ipType === "ipv4"
                );
                const ipv6List = subscriber.subscriberIps.filter(
                  (ip) => ip.ipType === "ipv6"
                );
                const hasMultipleIps = subscriber.subscriberIps.length > 1;
                const firstIpv4 = ipv4List[0]?.ipaddress || "-";
                const firstIpv6 = ipv6List[0]?.ipaddress || "-";
                const remainingIpv4Count = ipv4List.length - 1;
                const remainingIpv6Count = ipv6List.length - 1;
                // const oIps = subscriber.subscriberIps.slice(1);
                const remainingIps =
                  ipv4List.slice(1).length > ipv6List.slice(1).length
                    ? ipv4List.slice(1)
                    : ipv6List.slice(1);
                return (
                  <React.Fragment key={subscriber.id}>
                    <TableRow
                      onClick={() => hasMultipleIps && toggleRow(subscriber.id)}
                      sx={{ cursor: hasMultipleIps ? "pointer" : "default" }}
                    >
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={1}>
                          {hasMultipleIps && (
                            <IconButton
                              sx={{
                                padding: 0,
                                animation: `${bounce} 1s infinite ease-in-out`,
                              }}
                            >
                              <SvgComponent
                                icon={
                                  openRows[subscriber.id]
                                    ? "keyboard_arrow_up"
                                    : "keyboard_arrow_down"
                                }
                              />
                            </IconButton>
                          )}
                          <Typography>
                            {subscriber.subscriberId}: {subscriber.name}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={1}>
                          {firstIpv4}
                          {remainingIpv4Count > 0 && !openRows[subscriber.id] &&(
                            <Box
                              sx={{
                                backgroundColor: theme.palette.success.light,
                                color: "white",
                                borderRadius: "99px",
                                padding: "1.5px 6px",
                                fontSize: "12px",
                              }}
                            >
                              +{remainingIpv4Count}
                            </Box>
                          )}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={1}>
                          {firstIpv6}
                          {remainingIpv6Count > 0 && !openRows[subscriber.id] &&(
                            <Box
                              sx={{
                                backgroundColor: theme.palette.success.light,
                                color: "white",
                                borderRadius: "99px",
                                padding: "1.5px 6px",
                                fontSize: "12px",
                              }}
                            >
                              +{remainingIpv6Count}
                            </Box>
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                    {Array.from(
                      {
                        length: Math.max(
                          ipv4List.slice(1).length,
                          ipv6List.slice(1).length
                        ),
                      },
                      (_, index) => {
                        const remainingIpv4 =
                          ipv4List.slice(1)[index]?.ipaddress || "-";
                        const remainingIpv6 =
                          ipv6List.slice(1)[index]?.ipaddress || "-";

                        return (
                          <TableRow
                            key={subscriber.id + "-ip-" + index}
                            sx={{
                              display: openRows[subscriber.id]
                                ? "table-row"
                                : "none",
                              opacity: openRows[subscriber.id] ? 1 : 0,
                              transform: openRows[subscriber.id]
                                ? "scaleY(1)"
                                : "scaleY(0)",
                              transitionProperty: "transform display opacity",
                              transitionDuration: "500ms",
                              transitionBehavior: "allow-discrete",
                              boxShadow:
                                index ===
                                Math.max(ipv4List.length, ipv6List.length) - 1
                                  ? theme.customShadows.md
                                  : "none",
                              overflow: "hidden",
                              "@starting-style": {
                                opacity: 0,
                                transform: "scaleY(0)",
                              },
                            }}
                          >
                            <TableCell
                              sx={{ visibility: "hidden" }}
                            ></TableCell>
                            <TableCell>{remainingIpv4}</TableCell>
                            <TableCell>{remainingIpv6}</TableCell>
                          </TableRow>
                        );
                      }
                    )}
                  </React.Fragment>
                );
              })}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default SubscriberDetails;
