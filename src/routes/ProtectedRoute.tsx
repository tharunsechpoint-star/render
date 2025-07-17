// src/components/ProtectedRoute.tsx
import type { PropsWithChildren} from "react"
import { Navigate, useLocation } from "react-router-dom";

const ProtectedRoute = ({ children }: PropsWithChildren) => {
  const location = useLocation();
  
  // const isAuthenticated = () => user !== "";
  const isLoggedIn = () =>
    sessionStorage.getItem("token") !== null &&
    sessionStorage.getItem("token") !== "";
  if (!isLoggedIn()) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
