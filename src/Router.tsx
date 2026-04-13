import { Routes, Route } from "react-router-dom";
import { PrivateRoute } from "./components/privateRoute/PrivateRoute";
import { Login } from "./pages/Login";
import { AdminDashboard } from "./pages/AdminDashboard";
import { Home } from "./components/home";
import { Catalog } from "./pages/catalog";
import { RegisterRetailer } from "./pages/registerRetailer";
// import { RegisterAdmin } from "./pages/registerAdmin"; // 🔒 Ocultado por segurança
import { Checkout } from "./pages/checkout";
import { PaymentFeedback } from "./pages/PaymentFeedback"; // NOVA ROTA

export function Router() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/catalogo" element={<Catalog />} /> 
      <Route path="/login" element={<Login />} />
      <Route path="/seja-parceiro" element={<RegisterRetailer />} />
      <Route path="/checkout" element={<Checkout />} />
      
      {/* ROTAS DE RETORNO DO MERCADO PAGO */}
      <Route path="/sucesso" element={<PaymentFeedback />} />
      <Route path="/falha" element={<PaymentFeedback />} />
      <Route path="/pendente" element={<PaymentFeedback />} />

      <Route element={<PrivateRoute />}>
        <Route path="/admin" element={<AdminDashboard />} />
      </Route>
    </Routes>
  );
}