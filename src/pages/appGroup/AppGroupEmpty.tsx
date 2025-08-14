import { Box, Typography, Button } from "@mui/material";
import DefaultLogo from "../../assets/default-app-group-logo.svg";
import { useNavigate } from "react-router-dom";
import SvgComponent from "../../components/SvgComponent";

interface EmptyProps {
  disableCreate?: boolean;
}

const AppGroupEmpty = ({ disableCreate = false }: EmptyProps) => {
  const Navigate = useNavigate();
  const handleCreateButtonClick = () => {
    Navigate("/app-group/create");
  };
  return (
    <Box
      sx={{
        display: "flex",
        width: "100%",
        height: "100%",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Box>
        <Box
          sx={{
            marginBottom: "32px",
            textAlign: "center",
          }}
        >
          <img src={DefaultLogo} alt="Default Logo" width={100} height={100} />
        </Box>

        <Typography
          sx={{
            color: "text.primary",
            fontWeight: "bold",
            textAlign: "center",
          }}
          variant="h6"
        >
          Application Groups
        </Typography>
        <Typography
          sx={{
            margin: "12px 0px 24px 0px",
            fontSize: "14px",
            lineHeight: "normal",
          }}
        >
          Start creating Application Groups by mapping
          <br />
          applications, protocols, attribute to a group.
        </Typography>

        <Box sx={{ textAlign: "center" }}>
          <Button
            disabled={disableCreate}
            onClick={handleCreateButtonClick}
            sx={{
              padding: "10px 16px",
              width: "120px",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              margin: "auto",
              gap: 1,
            }}
            variant="contained"
            size="small"
          >
            <SvgComponent icon="add_circle" style={{ fill: "currentcolor" }} />
            Create
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default AppGroupEmpty;
