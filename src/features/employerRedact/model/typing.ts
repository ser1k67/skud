export type EmployerItem = {
  id: string | number;
  FirstName: string;
  LastName: string;
  StaffRole: string;
  photoUrl?: string;
};

export type EmployerEditDto = {
  id: string | number;
  FirstName: string;
  LastName: string;
  StaffRole: string;
  PhotoBytes?: File | null;
  ManagerNickname: string;
  ManagerPassword: string;
};