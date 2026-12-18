export interface ImportEmployeesRowError {
  row: number;
  message: string;
}

export interface ImportEmployeesResult {
  imported: number;
  total: number;
  errors?: ImportEmployeesRowError[];
}