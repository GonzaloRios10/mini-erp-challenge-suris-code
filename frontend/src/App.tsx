import { Routes, Route, Navigate } from "react-router-dom";
import ListaPresupuestosPage from "./pages/ListaPresupuestosPage";
import AltaPresupuestoPage from "./pages/AltaPresupuestoPage";
import Header from "./components/Header";

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-6xl mx-auto px-6 py-8">
        <Routes>
          <Route path="/" element={<Navigate to="/presupuestos" replace />} />
          <Route path="/presupuestos" element={<ListaPresupuestosPage />} />
          <Route path="/presupuestos/nuevo" element={<AltaPresupuestoPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;