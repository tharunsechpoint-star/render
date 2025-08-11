import { Box, Button, Stack, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";

const NotFound = () => {
  const navigate = useNavigate();
  const handleGoBack = () => {
    navigate(-1);
  };
  return (
    <Box
      sx={{
        height: "100vh",
        width: "100vw",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Stack alignItems={"center"}>
        <Typography
          sx={{
            fontSize: "32px",
            fontWeight: 500,
          }}
        >
          Oops Page Not Found
        </Typography>
        <Button onClick={handleGoBack} variant="contained">
          back
        </Button>
      </Stack>
    </Box>
  );
};

export default NotFound;
