export type Employer = {
  id: string;
  firstName: string;
  lastName: string;
  staffRole: string;
  isShiftOpen: boolean;
  shiftStartedAt?: string;
}

export type EmployerDTO = {
  employers: Employer[]
}