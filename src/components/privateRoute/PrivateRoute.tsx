import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function PrivateRoute() {
  const { isUserLoggedIn, loading, userData } = useAuth();

  if (loading) {
    return <div>Carregando...</div>;
  }

  // Se não tá logado -> Login
  if (!isUserLoggedIn) {
    return <Navigate to="/login" />;
  }

  // Se tá logado, mas NÃO É ADMIN -> Catálogo (Bloqueia Varejista)
  if (userData?.role !== 'admin') {
    return <Navigate to="/catalogo" />;
  }

  // Se é Admin -> Deixa passar
  return <Outlet />;
}