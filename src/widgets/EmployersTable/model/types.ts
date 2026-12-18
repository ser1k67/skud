export type Employer = {
  id: number;
  first_name: string;
  last_name: string;
  staff_role: string;
  is_active: boolean;
  created_at: string;
  on_shift: boolean;
  shift_started_at: string | null;
};

export type EmployerDTO = {
  employees: Employer[];
};