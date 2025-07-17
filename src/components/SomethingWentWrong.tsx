import { Box, Typography, useTheme } from "@mui/material";
import HeaderBtn from "./header/HeaderBtn";

type Props = {
    onRetry?: () => void;
    isLoading?:boolean
}

const SomethingWentWrong = ({onRetry,isLoading}:Props) => {
  const theme = useTheme();
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        gap: "12px",
        backgroundColor: "#fff",
      }}
    >
      <img
        src={"/something_went_wrong.png"}
        alt="Something Went Wrong"
        style={{ height: "212px", objectFit: "contain" }}
        loading="lazy"
      />
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: "24px",
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: "12px",
            alignItems: "center",
            justifyContent:'start'
          }}
        >
          <Typography
            variant="h1"
            sx={{
              fontSize: "24px",
              color: "text.primary",
              fontWeight: 600,
              textTransform: "capitalize",
              lineHeight: "30px",
            }}
          >
            Oops! Something Went Wrong
          </Typography>
          <Typography component={"p"}>
            It looks like we’ve hit a snag. Don’t worry, we’re on it..!
            <br />
            Please try again later
            <Typography
              sx={{
                color: theme.palette.primary.light,
                fontSize: "13px",
                fontWeight: 500,
                opacity: 0.54,
              }}
              component={"span"}
            ></Typography>
          </Typography>
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: "24px" }}>
          <HeaderBtn
            title={"Retry"}
            handleOnclick={onRetry}
            buttonProps={{ size: "large" }}
            icon={"refresh"}
            disabled={isLoading}
            apiLoading={isLoading}
          />
          {/* <HeaderBtn
            title={"Contact us"}
            buttonProps={{ variant: "outlined", size: "large" }}
          /> */}
        </Box>
      </Box>
    </Box>
  );
};

export default SomethingWentWrong;
