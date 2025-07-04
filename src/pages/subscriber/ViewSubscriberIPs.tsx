import React, { useEffect, useState } from 'react';
import type {ChangeEvent} from 'react';
import {
  Box,
  Drawer,
  Typography,
  IconButton,
  Tabs,
  Tab,
  TextField,
  List,
  ListItem,
  ListItemText,
  InputAdornment,
  Divider,
  Paper,
  alpha,
  useTheme
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { Search as SearchIcon } from '@mui/icons-material';
import SvgComponent from '../../components/SvgComponent';
import type { SubscriberData } from './SubscribersList';
import SearchInputs from '../../components/SearchInputs';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`ip-tabpanel-${index}`}
      aria-labelledby={`ip-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 2 }}>{children}</Box>}
    </div>
  );
}

interface ViewSubscriberIPsProps {
  isDrawerOpen: boolean;
  changeDrawerStatus: (status: boolean) => void;
  subscriber: SubscriberData;
}

const ViewSubscriberIPs: React.FC<ViewSubscriberIPsProps> = ({ isDrawerOpen, changeDrawerStatus, subscriber }) => {
  const theme = useTheme();
  const [tabValue, setTabValue] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(()=>{
    setTabValue( subscriber.subscriberIps.some(ip => ip.ipType === 'ipv4') ? 0 : 
    subscriber.subscriberIps.some(ip => ip.ipType === 'ipv6') ? 1 : 0)
  },[subscriber])

  // Extract IP addresses from the subscriber data
  const ipv4Addresses = subscriber?.subscriberIps
    .filter(ip => ip.ipType === 'ipv4')
    .flatMap(ip => ip.ipaddress) || [];

  const ipv6Addresses = subscriber?.subscriberIps
    .filter(ip => ip.ipType === 'ipv6')
    .flatMap(ip => ip.ipaddress) || [];

  // Handle tab change
  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
    setSearchQuery(''); // Reset search query when changing tabs
  };

  // Handle search input change
  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
  };

  // Filter IP addresses based on search query
  const filteredIpv4 = ipv4Addresses.filter(ip => 
    ip.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredIpv6 = ipv6Addresses.filter(ip => 
    ip.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Drawer
      anchor="right"
      open={isDrawerOpen}
      onClose={() => changeDrawerStatus(false)}
      PaperProps={{
        sx: {
          width: { xs: '100%', sm: 400 },
          height: '100%',
          borderTopLeftRadius: '8px',
          borderBottomLeftRadius: '8px',
        },
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        {/* Header */}
        <Paper
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '10px 16px',
            borderRadius: 0,
            boxShadow: theme.customShadows?.sm,
            zIndex: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Box
              sx={{
                borderRadius: '50%',
                width: '36px',
                height: '36px',
                backgroundColor: alpha('#00BCD4', 0.16),
                color: '#00BCD4',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <SvgComponent icon="visibility" style={{ fill: 'currentcolor' }} />
            </Box>
            <Box>
              <Typography 
                variant="h6"
                sx={{ fontWeight: 600, fontSize: '16px' }}
              >
                {subscriber?.subscriberId}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {subscriber?.name}
              </Typography>
            </Box>
          </Box>
          <IconButton onClick={() => changeDrawerStatus(false)} size="small">
            <CloseIcon />
          </IconButton>
        </Paper>

        {/* Content */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs 
              value={tabValue} 
              onChange={handleTabChange}
              aria-label="IP addresses tabs"
              sx={{
                '& .MuiTabs-indicator': {
                  backgroundColor: 'primary.main',
                },
              }}
            >
              <Tab label="IPv4" sx={{ flex: 1 }} />
              <Tab label="IPv6" sx={{ flex: 1 }} />
            </Tabs>
          </Box>

          <Box sx={{ p: 2, overflow: 'auto', flex: 1 }}>
          <SearchInputs
            placeholder="Search"
            value={searchQuery}
            handleSearch={handleSearchChange}
            colorBlue
            onClear={() => setSearchQuery("")}
          />
            {/* <TextField
              fullWidth
              placeholder="Search"
              value={searchQuery}
              onChange={handleSearchChange}
              variant="outlined"
              size="small"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
              sx={{ mb: 2 }}
            /> */}

            <TabPanel value={tabValue} index={0}>
              <List disablePadding>
                {filteredIpv4.length > 0 ? (
                  filteredIpv4.map((ip, index) => (
                    <ListItem key={index} divider={index < filteredIpv4.length - 1}>
                      <ListItemText primary={ip} />
                    </ListItem>
                  ))
                ) : (
                  <Typography variant="body2" sx={{ py: 2, textAlign: 'center' }}>
                    {searchQuery ? 'No matching IPv4 addresses found' : 'No IPv4 addresses available'}
                  </Typography>
                )}
              </List>
            </TabPanel>

            <TabPanel value={tabValue} index={1}>
              <List disablePadding>
                {filteredIpv6.length > 0 ? (
                  filteredIpv6.map((ip, index) => (
                    <ListItem key={index} divider={index < filteredIpv6.length - 1}>
                      <ListItemText primary={ip} />
                    </ListItem>
                  ))
                ) : (
                  <Typography variant="body2" sx={{ py: 2, textAlign: 'center' }}>
                    {searchQuery ? 'No matching IPv6 addresses found' : 'No IPv6 addresses available'}
                  </Typography>
                )}
              </List>
            </TabPanel>
          </Box>
        </Box>
      </Box>
    </Drawer>
  );
};

export default ViewSubscriberIPs;
