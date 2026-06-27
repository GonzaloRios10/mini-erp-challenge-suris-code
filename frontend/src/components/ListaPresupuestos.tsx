import { Fragment, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import type { PresupuestoDto } from "../types";
import { listarPresupuestos, eliminarPresupuesto } from "../services/presupuestoService";
import { facturarPresupuesto } from "../services/facturaService";
import { getApiErrorMessage } from "../api/client";

function formatMoneda(valor: number): string {
  return valor.toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatFecha(iso: string): string {
  return new Date(iso).toLocaleDateString("es-AR");
}

export default function ListaPresupuestos() {
  const [presupuestos, setPresupuestos] = useState<PresupuestoDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [accionEnCurso, setAccionEnCurso] = useState<number | null>(null);
  const [errorFacturacion, setErrorFacturacion] = useState<{ id: number; mensaje: string } | null>(null);

  async function cargar() {
    setLoading(true);
    setError(null);
    try {
      const data = await listarPresupuestos();
      setPresupuestos(data);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    cargar();
  }, []);

  async function handleFacturar(id: number) {
    setAccionEnCurso(id);
    setErrorFacturacion(null);
    try {
      await facturarPresupuesto(id);
      toast.success("Presupuesto facturado correctamente.");
      await cargar();
    } catch (err) {
      setErrorFacturacion({ id, mensaje: getApiErrorMessage(err) });
    } finally {
      setAccionEnCurso(null);
    }
  }

  async function handleEliminar(id: number) {
    if (!confirm("¿Eliminar este presupuesto?")) return;
    setAccionEnCurso(id);
    try {
      await eliminarPresupuesto(id);
      toast.success("Presupuesto eliminado.");
      await cargar();
    } catch (err) {
      setErrorFacturacion({ id, mensaje: getApiErrorMessage(err) });
    } finally {
      setAccionEnCurso(null);
    }
  }

  if (loading) {
    return <p className="text-gray-500">Cargando presupuestos...</p>;
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 rounded-md p-4">
        {error}
      </div>
    );
  }

  if (presupuestos.length === 0) {
    return <p className="text-gray-500">Todavía no hay presupuestos creados.</p>;
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-gray-600 text-left">
          <tr>
            <th className="px-4 py-3 font-medium">Número</th>
            <th className="px-4 py-3 font-medium">Fecha</th>
            <th className="px-4 py-3 font-medium">Cliente</th>
            <th className="px-4 py-3 font-medium">Estado</th>
            <th className="px-4 py-3 font-medium text-right">Total</th>
            <th className="px-4 py-3 font-medium text-right">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {presupuestos.map((p) => (
            <Fragment key={p.id}>
              <tr className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">#{p.numero}</td>
                <td className="px-4 py-3 text-gray-600">{formatFecha(p.fecha)}</td>
                <td className="px-4 py-3 text-gray-600">{p.clienteRazonSocial}</td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      p.estado === "Facturado"
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {p.estado}
                  </span>
                </td>
                <td className="px-4 py-3 text-right text-gray-900">
                  $ {formatMoneda(p.total)}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex gap-2 justify-end">
                    {p.estado !== "Facturado" && (
                      <>
                        <button
                          onClick={() => handleFacturar(p.id)}
                          disabled={accionEnCurso === p.id}
                          className="px-3 py-1.5 bg-blue-600 text-white rounded-md text-xs font-medium hover:bg-blue-700 disabled:opacity-50"
                        >
                          {accionEnCurso === p.id ? "Facturando..." : "Facturar"}
                        </button>
                        <button
                          onClick={() => handleEliminar(p.id)}
                          disabled={accionEnCurso === p.id}
                          className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-md text-xs font-medium hover:bg-gray-200 disabled:opacity-50"
                        >
                          Eliminar
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
              {errorFacturacion?.id === p.id && (
                <tr>
                  <td colSpan={6} className="px-4 py-2 bg-red-50 text-red-700 text-xs border-t border-red-100">
                    {errorFacturacion.mensaje}
                  </td>
                </tr>
              )}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}