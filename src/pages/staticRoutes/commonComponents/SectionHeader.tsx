import { Box, Typography } from "@mui/material";
import SvgComponent from "../../../components/SvgComponent";

interface SectionHeaderProps {
  title: string;
  subtitle: string;
}

// Section Header component.
const SectionHeader: React.FC<SectionHeaderProps> = ({ title, subtitle }) => {
  return (
    <Box
      sx={{
        backgroundColor: "#fff",
        padding: "20px",
        borderTopLeftRadius: "10px",
        borderTopRightRadius: "10px",
        display: "flex",
      }}
    >
      <Box
        sx={{
          marginTop: "10px",
          marginRight: "5px",
        }}
      >
        <SvgComponent
          icon="radiobuttoncheckedDefault"
          style={{ fill: "#979797" }}
        />
      </Box>
      <Box>
        <Typography
          sx={{
            fontFamily: "Montserrat",
            fontWeight: 600,
            fontSize: "18px",
          }}
        >
          {title}
        </Typography>
        <Typography
          sx={{
            fontWeight: 400,
            fontSize: "14px",
            color: "#47546799",
          }}
        >
          {subtitle}
        </Typography>
      </Box>
    </Box>
  );
};

export default SectionHeader;
