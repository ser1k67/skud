import { api } from "../../../shared/api/api";
import { ImportEmployeesResult } from "../../../features/employeesImport/model/types";

export async function importEmployeesExcel(
  file: File,
  managerNickname: string,
  managerPassword: string
): Promise<ImportEmployeesResult> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("manager_nickname", managerNickname.trim());
  formData.append("manager_password", managerPassword);

  const { data } = await api.post<ImportEmployeesResult>("/employees/import",formData);
  return data;
}