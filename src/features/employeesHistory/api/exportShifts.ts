import { api } from "../../../shared/api/api";

export interface ExportShiftsParams {
  from: string; // YYYY-MM-DD
  to: string;   // YYYY-MM-DD
}

export async function downloadShiftsExcel({ from, to }: ExportShiftsParams): Promise<Blob> {
  const { data } = await api.get<Blob>("/shifts/export", { params: { from, to }, responseType: "blob"});
  return data;
}