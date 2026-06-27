import { api } from "../api/client";
import type { ClienteDto } from "../types";

export async function listarClientes(): Promise<ClienteDto[]> {
  const { data } = await api.get<ClienteDto[]>("/clientes");
  return data;
}