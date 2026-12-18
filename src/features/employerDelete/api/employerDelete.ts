import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "../../../shared/Toaster/ui/Toaster";
import { api } from "../../../shared/api/api";
import { EmployerDeleteDto } from "../model/typing";

export function useEmployerDelete() {
  const toast = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (dto: EmployerDeleteDto) => {
      const { data } = await api.delete(`/employee/delete/${dto.id}`, {
        data: {
          ManagerNickname: dto.ManagerNickname.trim(),
          ManagerPassword: dto.ManagerPassword,
        },
      });
      return data;
    },
    onSuccess: () => {
      toast.success("Сотрудник удалён");
      queryClient.invalidateQueries({ queryKey: ["employers"] });
    },
    onError: () => {
      toast.error("Не удалось удалить сотрудника");
    },
  });
}