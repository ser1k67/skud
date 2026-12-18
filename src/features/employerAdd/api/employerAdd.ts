import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "../../../shared/Toaster/ui/Toaster";
import { EmployerAddDto } from "../model/typing";
import { api } from "../../../shared/api/api";

export function useEmployerAdd() {
  const toast = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (dto: EmployerAddDto) => {
      const formData = new FormData();

      formData.append("first_name", dto.FirstName.trim());
      formData.append("last_name", dto.LastName.trim());
      formData.append("staff_role", dto.StaffRole.trim());
      formData.append("manager_nickname", dto.ManagerNickname.trim());
      formData.append("manager_password", dto.ManagerPassword.trim());

      if (dto.PhotoBytes) {
        formData.append("photo", dto.PhotoBytes);
      }

      const { data } = await api.post("auth/employee/add", formData);
      return data;
    },
    onSuccess: () => {
      toast.success("Сотрудник добавлен");
      queryClient.invalidateQueries({ queryKey: ["employers"] });
    },
    onError: () => {
      toast.error("Не удалось добавить сотрудника");
    },
  });
}