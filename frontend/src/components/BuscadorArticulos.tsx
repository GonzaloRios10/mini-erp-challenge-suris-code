import { useEffect, useState } from "react";
import type { ArticuloDto } from "../types";
import { buscarArticulos } from "../services/articuloService";

interface Props {
  onAgregar: (articulo: ArticuloDto) => void;
}

export default function BuscadorArticulos({ onAgregar }: Props) {
  const [query, setQuery] = useState("");
  const [resultados, setResultados] = useState<ArticuloDto[]>([]);
  const [loading, setLoading] = useState(false);

  // Debounce simple: espera 300ms después de que el usuario deja de tipear
  // antes de pegarle a la API, para no disparar un request por cada letra.
  useEffect(() => {
    if (query.trim().length === 0) {
      setResultados([]);
      return;
    }

    setLoading(true);
    const timeoutId = setTimeout(async () => {
      try {
        const data = await buscarArticulos(query);
        setResultados(data);
      } catch {
        setResultados([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [query]);

  return (
    <div>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar artículo por código o descripción..."
        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      {loading && <p className="text-xs text-gray-400 mt-2">Buscando...</p>}

      {!loading && resultados.length > 0 && (
        <ul className="mt-2 border border-gray-200 rounded-md divide-y divide-gray-100 max-h-56 overflow-y-auto">
          {resultados.map((articulo) => (
            <li
              key={articulo.id}
              className="flex items-center justify-between px-3 py-2 hover:bg-gray-50 text-sm"
            >
              <div>
                <span className="font-medium text-gray-900">{articulo.codigo}</span>
                <span className="text-gray-500"> — {articulo.descripcion}</span>
                <span className="text-gray-400 text-xs ml-2">
                  Stock: {articulo.stockActual} · IVA {articulo.alicuotaIva}%
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onAgregar(articulo);
                  setQuery("");
                  setResultados([]);
                }}
                className="px-3 py-1 bg-blue-600 text-white rounded-md text-xs font-medium hover:bg-blue-700 ml-3 shrink-0"
              >
                Agregar
              </button>
            </li>
          ))}
        </ul>
      )}

      {!loading && query.trim().length > 0 && resultados.length === 0 && (
        <p className="text-xs text-gray-400 mt-2">Sin resultados para "{query}".</p>
      )}
    </div>
  );
}