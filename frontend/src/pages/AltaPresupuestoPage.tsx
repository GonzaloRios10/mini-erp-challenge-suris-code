import { useNavigate } from "react-router-dom";
import AltaPresupuesto from "../components/AltaPresupuesto";

export default function AltaPresupuestoPage() {
  const navigate = useNavigate();

  function handleCreado() {
    navigate("/presupuestos");
  }

  return <AltaPresupuesto onCreado={handleCreado} />;
}