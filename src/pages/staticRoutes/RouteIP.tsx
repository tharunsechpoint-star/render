import { Box, Button, Typography, useTheme } from "@mui/material";
import { headerBoxStyle } from "../../utils/commonStyle";
import SvgComponent from "../../components/SvgComponent";
import IPTable from "./IPTable";
import { useNavigate } from "react-router-dom";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import type { StaticRouteRes, StaticRouteItem } from "./staticRoutesInterface";
import { getStaticRoutes } from "./staticRoutesServices";
import { useEffect, useState } from "react";

// Component for the Route IP.
const RouteIP = ({ ipVersion }: { ipVersion: string }) => {
  const theme = useTheme();
  const navigate = useNavigate();

  const [staticRouteTableData, setStaticRouteTableData] = useState<StaticRouteItem[]>([]);

  // Fetching the list of static routes.
  const {
    data: staticRoutesList = [],
    isLoading,
    error: staticRoutesError,
    isError,
  } = useQuery<StaticRouteRes, Error, StaticRouteItem[]>({
    queryKey: ["staticRoutes"],
    queryFn: getStaticRoutes,
    select: (response) => response.data,
    retry: (failureCount, error) => {
      if (!navigator.onLine) return false;
      return failureCount < 1;
    },
    refetchInterval: 10000,
    placeholderData: keepPreviousData,
  });

  useEffect(() => {
    const filterDataOnIPVersion = staticRoutesList.filter(
      (staticRoute) => staticRoute.ip_type === ipVersion.toLocaleLowerCase()
    )
    setStaticRouteTableData(filterDataOnIPVersion);
  }, [staticRoutesList, ipVersion]);

  return (
    <Box>
      <Box sx={headerBoxStyle(theme)}>
        <Box>
          <Typography
            sx={{
              fontSize: "20px",
              fontWeight: 600,
              fontFamily: "Montserrat",
              lineHeight: "30px",
              letterSpacing: "0.1%",
            }}
          >
            Static Routes - {ipVersion}
          </Typography>
        </Box>
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <Button
            variant="contained"
            startIcon={
              <SvgComponent
                icon="add_circle"
                style={{ fill: "currentcolor" }}
              />
            }
            sx={{
              marginRight: "16px",
              fontWeight: "600",
              letterSpacing: "0.4px",
            }}
            color="primary"
            onClick={() => {
              navigate(`/static-routes/create-${ipVersion}`);
            }}
          >
            Create
          </Button>
        </Box>
      </Box>

      <Box
        sx={{
          padding: "10px",
        }}
      >
        <IPTable 
        tableData = {staticRouteTableData}
        />
      </Box>
    </Box>
  );
};

export default RouteIP;
