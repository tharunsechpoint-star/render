import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useIsFetching } from "@tanstack/react-query";
import { LinearProgress } from "@mui/material";

const GlobalLoader = () => {
  const location = useLocation(); // Detects route changes
  const isFetching = useIsFetching(); // Detects API calls
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Show the progress bar on location change or ongoing fetch
    setLoading(true);

    // Hide the progress bar after a short delay
    const timer = setTimeout(() => {
      if (isFetching === 0) setLoading(false);
    }, 300);

    // Cleanup timer on unmount
    return () => clearTimeout(timer);
  }, [location, isFetching]);

  if (!loading) return null;

  return (
    <LinearProgress
      color="primary"
      sx={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        zIndex: 1100, // Above most UI elements
      }}
    />
  );
};

export default GlobalLoader;
