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
      formData.append("FirstName", dto.FirstName.trim());
      formData.append("LastName", dto.LastName.trim());
      formData.append("StaffRole", dto.StaffRole.trim());
      formData.append("ManagerNickname", dto.ManagerNickname.trim());
      formData.append("ManagerPassword", dto.ManagerPassword);

      if (dto.PhotoBytes instanceof File) {
        formData.append("PhotoBytes", dto.PhotoBytes, dto.PhotoBytes.name);
      }

      const { data } = await api.put(`/employee/edit/${dto.id}`, formData);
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