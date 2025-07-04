
import { createTheme } from '@mui/material/styles';

export const SecondaryLightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#yourColorHere', // Example: '#ec407a'
    },
    secondary: {
      main: '#yourColorHere', // Example: '#ffca28'
    },
    // Define more color customizations if needed
  },
  // Other customizations can go here
});

const SecondaryDarkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#yourColorHere', // Example: '#ab47bc'
    },
    secondary: {
      main: '#yourColorHere', // Example: '#26a69a'
    },
    // Include other palette colors or customizations
  },
  // Add any additional custom theme properties here
});