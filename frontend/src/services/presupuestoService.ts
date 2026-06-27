import { api } from "../api/client";
import type { PresupuestoDto, CrearPresupuestoRequest } from "../types";

export async function listarPresupuestos(): Promise<PresupuestoDto[]> {
  const { data } = await api.get<PresupuestoDto[]>("/presupuestos");
  return data;
}

export async function obtenerPresupuesto(id: number): Promise<PresupuestoDto> {
  const { data } = await api.get<PresupuestoDto>(`/presupuestos/${id}`);
  return data;
}

export async function crearPresupuesto(
  request: CrearPresupuestoRequest
): Promise<PresupuestoDto> {
  const { data } = await api.post<PresupuestoDto>("/presupuestos", request);
  return data;
}

export async function eliminarPresupuesto(id: number): Promise<void> {
  await api.delete(`/presupuestos/${id}`);
}