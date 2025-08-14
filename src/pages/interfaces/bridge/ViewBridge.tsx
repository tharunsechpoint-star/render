import React, { useState } from 'react';
import type { ChangeEvent } from 'react';
import {
  Box,
  Typography,
  TextField,
  List,
  ListItem,
  ListItemText,
  InputAdornment,
  useTheme
} from '@mui/material';
import { Search as SearchIcon } from '@mui/icons-material';
import type { Bridge } from './bridgeInterfaces';

interface ViewBridgeProps {
  bridge: Bridge | null;
}

const ViewBridge: React.FC<ViewBridgeProps> = ({ bridge }) => {
  const theme = useTheme();
  const [searchQuery, setSearchQuery] = useState('');

  // Get interfaces from bridge
  const interfaces = bridge?.interfaces || [];

  // Handle search input change
  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
  };

  // Filter interfaces based on search query
  const filteredInterfaces = interfaces.filter(iface => 
    iface.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (iface.displayName && iface.displayName.toLowerCase().includes(searchQuery.toLowerCase()))
  );



  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', p: 2 }}>
      <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
        Bridge Members
      </Typography>
      
      <TextField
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
      />

      <Box sx={{ flex: 1, overflow: 'auto' }}>
        {filteredInterfaces.length > 0 ? (
          <List disablePadding>
            {filteredInterfaces.map((iface, index) => (
              <ListItem key={iface.id} divider={index < filteredInterfaces.length - 1}>
                <ListItemText primary={iface.name} />
              </ListItem>
            ))}
          </List>
        ) : (
          <Typography variant="body2" sx={{ py: 2, textAlign: 'center' }}>
            {searchQuery ? 'No matching interfaces found' : 'No interfaces available'}
          </Typography>
        )}
      </Box>
    </Box>
  );
};

export default ViewBridge;
