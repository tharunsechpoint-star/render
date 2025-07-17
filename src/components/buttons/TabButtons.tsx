import { Button } from "@mui/material";

interface tabbtnprops {
  bgcolor: string;
  textcolor: string;
  text: string;
  starticon: any;
  endicon: any;
  active: boolean;
}

const TabButtons = ({
  bgcolor,
  textcolor,
  starticon,
  endicon,
  active,
}: tabbtnprops) => {
  return (
    <Button
      startIcon={starticon}
      endIcon={endicon}
      sx={{
        textTransform: "capitalize",
        backgroundColor: active ? bgcolor : "action.hover",
        borderBottom: `2px solid ${textcolor}`,
        borderRadius: "8px 8px 0px 0px",
        padding: "6px 16px",
        justifyContent: "space-between",
        "&:hover": { backgroundColor: bgcolor },
      }}
    />
    //   {text}
    // </Button>
  );
};

export default TabButtons;
