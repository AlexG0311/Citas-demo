import { Navigate, Outlet } from "react-router-dom";
import { useEffect, useState } from "react";
import { verificarToken } from "../services/auth";

const PrivateRoute = () => {
  const [isAuth, setIsAuth] = useState(null);

  useEffect(() => {
    const checkAuth = async () => {
      const valido = await verificarToken();
      setIsAuth(valido);
    };
    checkAuth();
  }, []);

  if (isAuth === null) return <p>Verificando token...</p>;
  return isAuth ? <Outlet /> : <Navigate to="/login" replace />;
};

export default PrivateRoute;
