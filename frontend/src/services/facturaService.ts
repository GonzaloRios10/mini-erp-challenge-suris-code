import { api } from "../api/client";
import type { FacturaDto } from "../types";

export async function listarFacturas(): Promise<FacturaDto[]> {
  const { data } = await api.get<FacturaDto[]>("/facturas");
  return data;
}

export async function facturarPresupuesto(presupuestoId: number): Promise<FacturaDto> {
  const { data } = await api.post<FacturaDto>(`/facturas/facturar/${presupuestoId}`);
  return data;
}