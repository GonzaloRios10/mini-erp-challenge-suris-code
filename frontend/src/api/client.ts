import axios, { AxiosError } from "axios";
import type { ApiErrorResponse } from "../types";

export const api = axios.create({
  baseURL: "http://localhost:5080/api",
});

/**
 * El backend devuelve errores de negocio como 400 con { error: string }.
 * Esta función extrae ese mensaje de forma consistente para mostrarlo en la UI.
 * La usan todos los services.
 */
export function getApiErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const axiosErr = err as AxiosError<ApiErrorResponse>;
    if (axiosErr.response?.data?.error) {
      return axiosErr.response.data.error;
    }
    if (axiosErr.code === "ERR_NETWORK") {
      return "No se pudo conectar con el servidor. ¿Está corriendo el backend?";
    }
  }
  return "Ocurrió un error inesperado.";
}