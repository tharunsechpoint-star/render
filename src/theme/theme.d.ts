// import { PaletteColorOptions } from "@mui/material/styles/createPalette";

// declare module "@mui/material/styles" {
//   interface TypeBackground {
//     bgColor: string;
//     contentBgColor: string;
//     voilet: string;
//   }
//   //   interface TypeText {
//   //     custom1: string;
//   //     custom2: string;
//   //   }

//   interface TypeShadows {
//     sm: string;
//     md: string;
//     lg: string;
//     xl: string;
//     xxl: string;
//     inner: string;
//     none: string;
//   }

//   interface Palette {
//     bgColor: PaletteColorOptions; // Define custom1 as PaletteColorOptions
//     contentBgColor: PaletteColorOptions;
//     voilet: PaletteColorOptions; // Define custom2 as PaletteColorOptions
//     tertiary: PaletteColorOptions;
//   }

//   interface PaletteOptions {
//     bgColor?: PaletteColorOptions; // Allow custom1 to be optional in PaletteOptions
//     contentBgColor?: PaletteColorOptions; // Allow custom2 to be optional in PaletteOptions
//     voilet?: PaletteColorOptions;
//     tertiary?: PaletteColorOptions;
//   }
// }


import { PaletteColorOptions, TypeBackground } from "@mui/material/styles";

declare module "@mui/material/Button" {
  interface ButtonPropsColorOverrides {
    tertiary: true;
  }
}

declare module "@mui/material/styles" {
  interface PaletteBackgroundOptions {
    bgColor: string;
    contentBgColor?: string;
    voilet?: string;
  }

  interface Palette {
    tertiary: PaletteColorOptions;
  }

  interface PaletteOptions {
    tertiary?: PaletteColorOptions;
  }

  interface PaletteBackground {
    bgColor: string;
    contentBgColor: string;
    voilet: string;
  }

  // Shadow extensions should actually be a part of the theme directly (not in Palette)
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
