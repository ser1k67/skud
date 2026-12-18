import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "../../../shared/Toaster/ui/Toaster";
import { api } from "../../../shared/api/api";
import { EmployerEditDto } from "../model/typing";

export function useEmployerEdit() {
  const toast = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (dto: EmployerEditDto) => {
      const formData = new FormData();
      formData.append("first_name", dto.FirstName.trim());
      formData.append("last_name", dto.LastName.trim());
      formData.append("staff_role", dto.StaffRole.trim());
      formData.append("manager_nickname", dto.ManagerNickname.trim());
      formData.append("manager_password", dto.ManagerPassword);

      if (dto.PhotoBytes instanceof File) {
        formData.append("photo", dto.PhotoBytes, dto.PhotoBytes.name);
      }

      const { data } = await api.put(`/auth/employee/edit/${dto.id}`, formData);
      return data;
    },
    onSuccess: () => {
      toast.success("Сотрудник обновлён");
      queryClient.invalidateQueries({ queryKey: ["employers"] });
    },
    onError: () => {
      toast.error("Не удалось обновить сотрудника");
    },
  });
}