import { api } from "../api/client";
import type { ArticuloDto } from "../types";

export async function buscarArticulos(busqueda?: string): Promise<ArticuloDto[]> {
  const { data } = await api.get<ArticuloDto[]>("/articulos", {
    params: busqueda ? { busqueda } : undefined,
  });
  return data;
}