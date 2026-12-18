export type Employer = {
  id: number;
  first_name: string;
  last_name: string;
  staff_role: string;
  is_active: boolean;
  created_at: string;
};

export type EmployerDTO = {
  employers: Employer[];
};
