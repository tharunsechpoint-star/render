import { useEffect, useState } from "react";
import { Button } from "@mui/material";
import SvgComponent from "../SvgComponent";
import { type IconName } from "../../utils/types";

interface tabbtnprops {
  text: any;
}

const TableButtons = ({ text }: tabbtnprops) => {
  const [bgcolor, setBgcolor] = useState<string>("");
  const [textcolor, setTextcolor] = useState<string>("");
  const [starticon, setStarticon] = useState<string>("verifiedUser");

  useEffect(() => {
    switch (text) {
      case "Permit":
        setBgcolor("#dae7da");
        setTextcolor("#388e3c");
        setStarticon("verifiedUser");
        break;
      case "Deny":
        setBgcolor("#f3d8d8");
        setTextcolor("#d32f2f");
        setStarticon("gppBad");
        break;
      case "Drop":
        setBgcolor("#ece8e7");
        setTextcolor("#5d4037");
        setStarticon("stepInto");
        break;
    }
  }, []);
  // console.log(bgcolor,textcolor,starticon)

  return (
    <Button
      startIcon={
        <SvgComponent
          icon={starticon as IconName}
          style={{ fill: "currentcolor" }}
        />
      }
      sx={{
        backgroundColor: bgcolor,
        color: textcolor,
        borderRadius: "100px",
        fontSize: "13px",
        width: "110px",
      }}
    >
      {text}
    </Button>
  );
};

export default TableButtons;
