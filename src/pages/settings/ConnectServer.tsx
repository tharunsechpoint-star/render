import React, { useState } from 'react';
import { connectToServer, disconnectFromServer } from './settingsService';
import HeaderBtn from '../../components/header/HeaderBtn';

type ConnectServerProps = {
    deviceInfo: {
      primaryCcsMetadataIp:string|null,
        serverStatus:boolean
    };
 
  getApiData: () => void;
};

const ConnectServer: React.FC<ConnectServerProps> = ({ deviceInfo,  getApiData }) => {
  const [loading, setLoading] = useState<boolean>(false);

  const handleConnectionToggle = async () => {
    try {
      setLoading(true);
      

      if (deviceInfo?.serverStatus) {
        await disconnectFromServer(deviceInfo?.primaryCcsMetadataIp);
      } else {
        await connectToServer(deviceInfo?.primaryCcsMetadataIp);
      }

      // Refresh the data to get updated status
      getApiData();
    } catch (error) {
      console.error('Error during server connection toggle:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <HeaderBtn
        title={deviceInfo?.serverStatus ? 'Stop Stats' : 'Send Stats'}
        bgcolor={deviceInfo?.serverStatus ? '#FF5A5A' : 'green'}
        handleOnclick={handleConnectionToggle}
        buttonProps={{
          size:"medium"
        }}
        icon="save"
        sx={{
          color: '#fff',
          width: 'fit-content',
          marginLeft: 'auto',
        }}
        disabled={loading||!deviceInfo.primaryCcsMetadataIp}
        apiLoading={loading}
      />
    </div>
  );
};

export default ConnectServer;
