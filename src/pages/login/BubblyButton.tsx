import React from "react";
import { keyframes } from "@mui/system";
import { Button, useTheme } from "@mui/material";
import type { ButtonProps } from "@mui/material";

type Props = {};

const topBubbles = keyframes`
  0% {
    background-position: 5% 90%, 10% 90%, 10% 90%, 15% 90%, 25% 90%, 25% 90%, 40% 90%, 55% 90%, 70% 90%;
  }
  50% {
    background-position: 0% 80%, 0% 20%, 10% 40%, 20% 0%, 30% 30%, 22% 50%, 50% 50%, 65% 20%, 90% 30%;
  }
  100% {
    background-position: 0% 70%, 0% 10%, 10% 30%, 20% -10%, 30% 20%, 22% 40%, 50% 40%, 65% 10%, 90% 20%;
    background-size: 0% 0%, 0% 0%, 0% 0%, 0% 0%, 0% 0%, 0% 0%;
  }
`;

const bottomBubbles = keyframes`
  0% {
    background-position: 10% -10%, 30% 10%, 55% -10%, 70% -10%, 85% -10%, 70% -10%, 70% 0%;
  }
  50% {
    background-position: 0% 80%, 20% 80%, 45% 60%, 60% 100%, 75% 70%, 95% 60%, 105% 0%;
  }
  100% {
    background-position: 0% 90%, 20% 90%, 45% 70%, 60% 110%, 75% 80%, 95% 70%, 110% 10%;
    background-size: 0% 0%, 0% 0%, 0% 0%, 0% 0%, 0% 0%, 0% 0%;
  }
`;
interface BubblyButtonProps extends ButtonProps {
  children: React.ReactNode;
}

const BubblyButton = ({ children, onClick, ...props }: BubblyButtonProps) => {
  const theme = useTheme();
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const button = e.currentTarget;
    button.classList.remove("animate");
    void button.offsetWidth; // Trigger reflow to restart the animation
    button.classList.add("animate");

    if (onClick) {
      onClick(e);
    }
  };
  return (
    <Button
      size="large"
      onClick={handleClick}
      className="bubbly-button"
      variant="contained"
      color="primary"
      sx={{
        // color: theme.palette.primary.contrastText,
        padding: "10px 16px",
        lineHeight: "24px",
        fontFamily: "Montserrat",
        fontSize: "16px",
        fontWeight: "600",
        border: "none",
        cursor: "pointer",
        position: "relative",
        zIndex: 10,
      }}
      {...props}
    >
      {children}
    </Button>
  );
};

export default BubblyButton;
