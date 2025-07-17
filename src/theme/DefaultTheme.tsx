// import { createTheme} from "@mui/material/styles";

// const lightcolors = {
//   bgprimaryColor: "#f9f9f9",
//   bgSeconsdaryColor: "#ffff",
// };

// declare module '@mui/material/styles/createPalette' {
//   interface TypeBackground {
//     bgColor?: string;
//     contentBgColor?: string;
//     voilet?: string;
//   }
//   interface ThemeOptions{
//       sm: string;
//       md: string;
//       lg: string;
//       xl: string;
//       xxl: string;
//       inner: string;
//       none: string;
//   }
// }
import { colors } from "@mui/material";
import { alpha, createTheme } from "@mui/material/styles";
import type { PaletteColorOptions } from "@mui/material/styles";

declare module "@mui/material/styles" {
  interface TypeBackground {
    bgColor: string;
    contentBgColor: string;
    voilet?: string;
  }
  interface Palette{
    tertiary:PaletteColorOptions;
  }
  interface PaletteOptions{
    tertiary?:PaletteColorOptions;
  }

  // Extend the Theme interface to include customShadows
  interface Theme {
    customShadows: {
      sm: string;
      md: string;
      lg: string;
      xl: string;
      xxl: string;
      inner: string;
      none: string;
    };
  }

  // Extend ThemeOptions for setting the custom shadows when creating a theme
  interface ThemeOptions {
    customShadows?: {
      sm?: string;
      md?: string;
      lg?: string;
      xl?: string;
      xxl?: string;
      inner?: string;
      none?: string;
    };
  }
}
declare module "@mui/material/Button" {
  interface ButtonPropsColorOverrides {
    tertiary: true;
  }
}
const blueColor = "#00687A";
export const defaultLightTheme = createTheme({
  palette: {
    mode: "light",
    // Switch to 'dark' mode
    primary: {
      // main: "#1976D2",
      main: blueColor,
      // light: "#2196F3",
      // light: colors.green[500]
    },
    secondary: {
      main: "#F57C00",
    },
    tertiary: {
      main: "#2196f3",
      contrastText: "#ffffff", // White text for better contrast on the blue background
    },
    background: {
      bgColor: "#F8F8F8",
      // bgColor: "#FaFaFa",
      // contentBgColor: "#EAEAEA",

      //currently using color
      contentBgColor: "#f1f3f4",
      // contentBgColor: "#F1F4fa",

      voilet: "#7F56D9",
      // paper: "#fff",
    },
  },

  customShadows: {
    // Define custom shadows
    sm: "0 1px 0px 0 rgba(0, 0, 0, 0.05)",
    md: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)",
    lg: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)",
    xl: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)",
    xxl: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
    inner: "inset 0 2px 4px 0 rgba(0, 0, 0, 0.05)",
    none: "none",
  },

  components: {
    MuiPaper: {
      defaultProps: {
        elevation: 2,
      },
    },
    MuiButton: {
      variants: [
        {
          props: {
            variant: "contained",
          },
          style: {
            borderRadius: "8px",
            fontFamily: "Montserrat",
            fontWeight: "600",
          },
        },
        {
          props: {
            variant: "outlined",
          },
          style: {
            borderWidth: "1.5px",
            borderRadius: "8px",
            fontFamily: "Montserrat",
            fontWeight: "600",
          },
        },
        {
          props: {
            variant: "text",
          },
          style: {
            borderRadius: "8px",
            fontFamily: "Montserrat",
            display: "flex",
            gap: "8px",
            alignItems: "center",
            fontSize: "13px",
            fontWeight: 600,
            lineHeight: "20px",
          },
        },
      ],
    },
  },
  typography: {
    // fontFamily: montserrat.style.fontFamily,
    fontFamily: "Inter",
    h1: {
      fontSize: "32px",
      fontFamily: "Montserrat",
      fontWeight: "600",
    },
  },
  // You can customize other theme properties as needed
});

export const defaultDarkTheme = createTheme({
  palette: {
    mode: "dark", // Switch to 'dark' mode
    primary: {
      main: colors.green[700],
      // main: "#1976D2",
      // light: "#2196F3",
      light: colors.green[500]
    },
    secondary: {
      main: "#F57C00",
    },
    background: {
      contentBgColor: "#181818",
      bgColor: "#0C0C0C",
      voilet: "#7F56D9",
      // paper: "#2e333b",
    },
  },
  customShadows: {
    // Define custom shadows
    sm: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
    md: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)",
    lg: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)",
    xl: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)",
    xxl: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
    inner: "inset 0 2px 4px 0 rgba(0, 0, 0, 0.05)",
    none: "none",
  },
  components: {
    MuiPaper: {
      defaultProps: {
        elevation: 2,
      },
      variants: [
        {
          props: {
            variant: "elevation",
          },
          style: {
            backgroundColor: "#1A2027",
          },
        },
      ],
    },
    MuiButton: {
      variants: [
        {
          props: {
            variant: "contained",
          },
          style: {
            borderRadius: "8px",
            fontFamily: "Montserrat",
            fontWeight: "600",
          },
        },
        {
          props: {
            variant: "outlined",
          },
          style: {
            borderWidth: "2px",
            borderRadius: "8px",
            fontFamily: "Montserrat",
            fontWeight: "600",
          },
        },
      ],
    },
  },
  typography: {
    fontFamily: "Inter",
    h1: {
      fontSize: "32px",
      fontFamily: "Montserrat",
      fontWeight: "600",
    },
    // fontFamily: montserrat.style.fontFamily,
  },
  // You can customize other theme properties as needed
});
