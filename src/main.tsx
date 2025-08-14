import ReactDOM from "react-dom/client";
import "./styles.css";

import App from "./App.tsx";
import Theme from "./theme/Theme.tsx";
import SnackBarComponent from "./components/snackBar/SnackBarComponent.tsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {ReactQueryDevtools} from "@tanstack/react-query-devtools"
import { RouterProvider } from "react-router-dom";
import router from "./App.tsx";

const queryClient = new QueryClient();
const root = ReactDOM.createRoot(
  document.getElementById("root") as HTMLElement
);
root.render(
  // <React.StrictMode>
  <QueryClientProvider client={queryClient}>
    <Theme>
      <SnackBarComponent>
        <RouterProvider router={router}/>
        {/* <App /> */}
        {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
      </SnackBarComponent>
    </Theme>
  </QueryClientProvider>
  // </React.StrictMode>
);
