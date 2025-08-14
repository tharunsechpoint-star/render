import React, { useState } from 'react';
import {
  Box,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Grid,
  useTheme
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import type { Interface } from './interfaceInterfaces';

interface ViewPhysicalProps {
  interface: Interface | null;
}

const ViewPhysical: React.FC<ViewPhysicalProps> = ({ interface: interfaceData }) => {
  const theme = useTheme();

  // State to control accordion expanded panels
  const [expanded, setExpanded] = useState<string | false>('interfaceDetails');

  const handleChange = (panel: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
    setExpanded(isExpanded ? panel : false);
  };

  // If no interface data, show a message
  if (!interfaceData) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <Typography variant="body1">No interface selected</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 2, height: '100%', overflow: 'auto', width: '100%' }}>
      {/* Interface Details Section */}
      <Accordion
        expanded={expanded === 'interfaceDetails'}
        onChange={handleChange('interfaceDetails')}
        sx={{
          mb: 1,
          '&.Mui-expanded': {
            borderRadius: '10px',
          },
          borderRadius: "10px"
        }}
      >
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
        >
          <Typography>Interface Details</Typography>
        </AccordionSummary>
        <AccordionDetails
        >
          <Box sx={{
            background: "#F1F4FA",
          }}>
            <Box sx={{ padding: "10px" }} >
              <Box sx={{ display: "flex", justifyContent: "space-between", borderBottom: `1px solid ${theme.palette.divider}`, paddingTop: "10px" }}>
                <Typography variant="body2" color="text.secondary">Datapath Tag</Typography>
                <Typography variant="body1" color="text.secondary" fontWeight={500}>{interfaceData.datapathTag || 'datapath/1'}</Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between", borderBottom: `1px solid ${theme.palette.divider}`, paddingTop: "10px" }}>
                <Typography variant="body2" color="text.secondary">Port Mode</Typography>
                <Typography variant="body1" color="text.secondary" fontWeight={500}>{interfaceData.portMode || 'L2'}</Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between", borderBottom: `1px solid ${theme.palette.divider}`, paddingTop: "10px" }}>
                <Typography variant="body2" color="text.secondary">Port Speed</Typography>
                <Typography variant="body1" color="text.secondary" fontWeight={500}>{interfaceData.linkSpeed || '1000G'}</Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between", borderBottom: `1px solid ${theme.palette.divider}`, paddingTop: "10px" }}>
                <Typography variant="body2" color="text.secondary">IPDR</Typography>
                <Typography variant="body1" color="text.secondary" fontWeight={500}>{interfaceData.ipdrEnable !== undefined ? interfaceData.ipdrEnable.toString() : 'false'}</Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between", borderBottom: `1px solid ${theme.palette.divider}`, paddingTop: "10px" }}>
                <Typography variant="body2" color="text.secondary">MTU</Typography>
                <Typography variant="body1" color="text.secondary" fontWeight={500}>{interfaceData.mtu || '8996'}</Typography>
              </Box>
            </Box>
          </Box>
        </AccordionDetails>
      </Accordion>




      {/* Address Section */}
      <Accordion
        expanded={expanded === 'address'}
        onChange={handleChange('address')}
        sx={{
          mb: 1,
          '&.Mui-expanded': {
            borderRadius: '10px',
          },
          borderRadius: "10px"
        }}
      >
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
        >
          <Typography>Address</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Box sx={{
            background: "#F1F4FA",
          }}>
            <Box sx={{ padding: "10px" }} >
              <Box sx={{ display: "flex", justifyContent: "space-between", borderBottom: `1px solid ${theme.palette.divider}`, paddingTop: "10px" }}>
                <Typography variant="body2" color="text.secondary">Network Speed</Typography>
                <Typography variant="body1" color="text.secondary" fontWeight={500}>{interfaceData.networkSpeed || 'N/A'}</Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between", borderBottom: `1px solid ${theme.palette.divider}`, paddingTop: "10px" }}>
                <Typography variant="body2" color="text.secondary">Admin State</Typography>
                <Typography variant="body1" color="text.secondary" fontWeight={500}>{interfaceData.adminState ? 'Up' : 'Down'}</Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between", borderBottom: `1px solid ${theme.palette.divider}`, paddingTop: "10px" }}>
                <Typography variant="body2" color="text.secondary">Link State</Typography>
                <Typography variant="body1" color="text.secondary" fontWeight={500}>{interfaceData.linkState ? 'Up' : 'Down'}</Typography>
              </Box>

            </Box>
          </Box>
        </AccordionDetails>
      </Accordion>

      {/* IPv4 Section */}
      <Accordion
        expanded={expanded === 'ipv4'}
        onChange={handleChange('ipv4')}
        sx={{
          mb: 1,
          '&.Mui-expanded': {
            borderRadius: '10px',
          },
          borderRadius: "10px"
        }}
      >
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}

        >
          <Typography>IPv4</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Box sx={{
            background: "#F1F4FA",
          }}>
            <Box sx={{ padding: "10px" }} >
              <Box sx={{ display: "flex", justifyContent: "space-between", borderBottom: `1px solid ${theme.palette.divider}`, paddingTop: "10px" }}>
                <Typography variant="body2" color="text.secondary">IP Address</Typography>
                <Typography variant="body1" color="text.secondary" fontWeight={500}>{interfaceData.ipv4Address || 'N/A'}</Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between", borderBottom: `1px solid ${theme.palette.divider}`, paddingTop: "10px" }}>
                <Typography variant="body2" color="text.secondary">IPv4 ACL Rules</Typography>
                <Typography variant="body1" color="text.secondary" fontWeight={500}>{interfaceData.ipv4Acl?.data?.length || 0} rules</Typography>
              </Box>

            </Box>
          </Box>
        </AccordionDetails>
      </Accordion>

      {/* IPv6 Section */}
      <Accordion
        expanded={expanded === 'ipv6'}
        onChange={handleChange('ipv6')}
        sx={{
          mb: 1,
          '&.Mui-expanded': {
            borderRadius: '10px',
          },
          borderRadius: "10px"
        }}
      >
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
        >
          <Typography>IPv6</Typography>
        </AccordionSummary>
        <AccordionDetails>

          <Box sx={{
            background: "#F1F4FA",
          }}>
            <Box sx={{ padding: "10px" }} >
              <Box sx={{ display: "flex", justifyContent: "space-between", borderBottom: `1px solid ${theme.palette.divider}`, paddingTop: "10px" }}>
                <Typography variant="body2" color="text.secondary">IPv6 Enabled</Typography>
                <Typography variant="body1" color="text.secondary" fontWeight={500}>{interfaceData.ipv6Enable ? 'Yes' : 'No'}</Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between", borderBottom: `1px solid ${theme.palette.divider}`, paddingTop: "10px" }}>
                <Typography variant="body2" color="text.secondary">IP Address</Typography>
                <Typography variant="body1" color="text.secondary" fontWeight={500}>{interfaceData.ipv6Address || 'N/A'}</Typography>
              </Box>

            </Box>
          </Box>
        </AccordionDetails>
      </Accordion>

      {/* Bridge Section */}
      <Accordion
        expanded={expanded === 'bridge'}
        onChange={handleChange('bridge')}
        sx={{
          mb: 1,
          '&.Mui-expanded': {
            borderRadius: '10px',
          },
          borderRadius: "10px"
        }}
      >
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}

        >
          <Typography>Bridge</Typography>
        </AccordionSummary>
        <AccordionDetails>
          {interfaceData.bridge ? (
            // <Grid container spacing={2}>
            //   <Grid item xs={12}>
            //     <Typography variant="body2" color="text.secondary">Bridge ID</Typography>
            //     <Typography variant="body1">{interfaceData.bridge.bridgeId || 'N/A'}</Typography>
            //   </Grid>
            //   <Grid item xs={12}>
            //     <Typography variant="body2" color="text.secondary">Bridge Name</Typography>
            //     <Typography variant="body1">{interfaceData.bridge.name || 'N/A'}</Typography>
            //   </Grid>
            // </Grid>

            <Box sx={{
              background: "#F1F4FA",
            }}>
              <Box sx={{ padding: "10px" }} >
                <Box sx={{ display: "flex", justifyContent: "space-between", borderBottom: `1px solid ${theme.palette.divider}`, paddingTop: "10px" }}>
                  <Typography variant="body2" color="text.secondary">Bridge ID</Typography>
                  <Typography variant="body1" color="text.secondary" fontWeight={500}>{interfaceData.bridge.bridgeId || 'N/A'}</Typography>
                </Box>
                <Box sx={{ display: "flex", justifyContent: "space-between", borderBottom: `1px solid ${theme.palette.divider}`, paddingTop: "10px" }}>
                  <Typography variant="body2" color="text.secondary">Bridge Name</Typography>
                  <Typography variant="body1" color="text.secondary" fontWeight={500}>{interfaceData.bridge.name || 'N/A'}</Typography>
                </Box>

              </Box>
            </Box>
          ) : (
            <Typography variant="body1">Not part of a bridge</Typography>
          )}
        </AccordionDetails>
      </Accordion>
    </Box>
  );
};

export default ViewPhysical;