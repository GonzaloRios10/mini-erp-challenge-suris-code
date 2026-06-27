import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import type { ArticuloDto, ClienteDto, CrearPresupuestoRequest } from "../types";
import { listarClientes } from "../services/clienteService";
import { crearPresupuesto } from "../services/presupuestoService";
import { getApiErrorMessage } from "../api/client";
import { calcularTotales } from "../lib/totales";
import BuscadorArticulos from "./BuscadorArticulos";

interface Props {
  onCreado: () => void;
}

interface LineaEditable {
  articulo: ArticuloDto;
  cantidad: number;
  descuentoPct: number;
}

function formatMoneda(valor: number): string {
  return valor.toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function AltaPresupuesto({ onCreado }: Props) {
  const [clientes, setClientes] = useState<ClienteDto[]>([]);
  const [clienteId, setClienteId] = useState<number | "">("");
  const [validezDias, setValidezDias] = useState(15);
  const [lineas, setLineas] = useState<LineaEditable[]>([]);

  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listarClientes()
      .then(setClientes)
      .catch((err) => setError(getApiErrorMessage(err)));
  }, []);

  function handleAgregarArticulo(articulo: ArticuloDto) {
    setLineas((prev) => {
      const existente = prev.find((l) => l.articulo.id === articulo.id);
      if (existente) {
        return prev.map((l) =>
          l.articulo.id === articulo.id ? { ...l, cantidad: l.cantidad + 1 } : l
        );
      }
      return [...prev, { articulo, cantidad: 1, descuentoPct: 0 }];
    });
  }

  function handleCambiarCantidad(articuloId: number, cantidad: number) {
    setLineas((prev) =>
      prev.map((l) => (l.articulo.id === articuloId ? { ...l, cantidad } : l))
    );
  }

  function handleCambiarDescuento(articuloId: number, valorCrudo: string) {
    const numero = parseInt(valorCrudo, 10);
    const descuentoPct = Math.min(100, Math.max(0, Number.isNaN(numero) ? 0 : numero));
    setLineas((prev) =>
      prev.map((l) => (l.articulo.id === articuloId ? { ...l, descuentoPct } : l))
    );
  }

  function handleQuitarLinea(articuloId: number) {
    setLineas((prev) => prev.filter((l) => l.articulo.id !== articuloId));
  }

  const totales = calcularTotales(
    lineas.map((l) => ({
      cantidad: l.cantidad,
      precioUnitario: l.articulo.precioUnitario,
      descuentoPct: l.descuentoPct,
      alicuotaIva: l.articulo.alicuotaIva,
    }))
  );

  function validarAntesDeEnviar(): string | null {
    if (clienteId === "") return "Elegí un cliente.";
    if (lineas.length === 0) return "Agregá al menos un artículo.";
    for (const l of lineas) {
      if (l.cantidad <= 0) return `La cantidad de "${l.articulo.descripcion}" debe ser mayor a cero.`;
      if (l.descuentoPct < 0 || l.descuentoPct > 100)
        return `El descuento de "${l.articulo.descripcion}" debe estar entre 0 y 100.`;
    }
    return null;
  }

  async function handleGuardar() {
    const errorValidacion = validarAntesDeEnviar();
    if (errorValidacion) {
      setError(errorValidacion);
      return;
    }

    setError(null);
    setGuardando(true);

    const request: CrearPresupuestoRequest = {
      clienteId: clienteId as number,
      validezDias,
      items: lineas.map((l) => ({
        articuloId: l.articulo.id,
        cantidad: l.cantidad,
        descuentoPct: l.descuentoPct,
      })),
    };

    try {
      await crearPresupuesto(request);
      toast.success("Presupuesto creado correctamente.");
      onCreado();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 p-5 space-y-4">
        <h2 className="text-base font-semibold text-gray-900">Datos del presupuesto</h2>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Cliente</label>
            <select
              value={clienteId}
              onChange={(e) => setClienteId(e.target.value ? Number(e.target.value) : "")}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Seleccionar...</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.razonSocial}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Validez (días)
            </label>
            <input
              type="number"
              min={1}
              value={validezDias}
              onChange={(e) => setValidezDias(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-5 space-y-4">
        <h2 className="text-base font-semibold text-gray-900">Artículos</h2>
        <BuscadorArticulos onAgregar={handleAgregarArticulo} />

        {lineas.length > 0 && (
          <table className="w-full text-sm mt-4">
            <thead className="text-left text-gray-500 text-xs">
              <tr>
                <th className="py-2">Artículo</th>
                <th className="py-2 text-right">Precio</th>
                <th className="py-2 text-center w-24">Cantidad</th>
                <th className="py-2 text-center w-24">Desc. %</th>
                <th className="py-2 text-right">Subtotal línea</th>
                <th className="py-2 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {lineas.map((l) => {
                const subtotalLinea =
                  l.cantidad * l.articulo.precioUnitario * (1 - l.descuentoPct / 100);
                return (
                  <tr key={l.articulo.id}>
                    <td className="py-2">
                      <div className="font-medium text-gray-900">{l.articulo.codigo}</div>
                      <div className="text-gray-500 text-xs">{l.articulo.descripcion}</div>
                    </td>
                    <td className="py-2 text-right text-gray-600">
                      $ {formatMoneda(l.articulo.precioUnitario)}
                    </td>
                    <td className="py-2">
                      <input
                        type="number"
                        min={1}
                        value={l.cantidad}
                        onChange={(e) =>
                          handleCambiarCantidad(l.articulo.id, Number(e.target.value))
                        }
                        className="w-full px-2 py-1 border border-gray-300 rounded-md text-sm text-center"
                      />
                    </td>
                    <td className="py-2">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={l.descuentoPct}
                        onChange={(e) =>
                          handleCambiarDescuento(l.articulo.id, e.target.value)
                        }
                        className="w-full px-2 py-1 border border-gray-300 rounded-md text-sm text-center"
                      />
                    </td>
                    <td className="py-2 text-right text-gray-900">
                      $ {formatMoneda(subtotalLinea)}
                    </td>
                    <td className="py-2 text-right">
                      <button
                        type="button"
                        onClick={() => handleQuitarLinea(l.articulo.id)}
                        className="text-gray-400 hover:text-red-600 text-xs"
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {lineas.length === 0 && (
          <p className="text-sm text-gray-400">Todavía no agregaste artículos.</p>
        )}
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-5">
        <div className="flex justify-end">
          <div className="w-56 space-y-1 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>$ {formatMoneda(totales.subtotal)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>IVA</span>
              <span>$ {formatMoneda(totales.iva)}</span>
            </div>
            <div className="flex justify-between font-semibold text-gray-900 border-t border-gray-200 pt-1">
              <span>Total</span>
              <span>$ {formatMoneda(totales.total)}</span>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-md p-3 text-sm">
          {error}
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleGuardar}
          disabled={guardando}
          className="px-5 py-2.5 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
        >
          {guardando ? "Guardando..." : "Guardar presupuesto"}
        </button>
      </div>
    </div>
  );
}