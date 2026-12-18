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

      formData.append("firstName", dto.FirstName);
      formData.append("lastName", dto.LastName);
      formData.append("staffRole", dto.StaffRole);
      formData.append("adminLogin", dto.ManagerNickname);
      formData.append("adminPassword", dto.ManagerPassword);

      if (dto.PhotoBytes) {
        formData.append("img", dto.PhotoBytes);
      }

      const { data } = await api.post("/employee/add", formData);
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