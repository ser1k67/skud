import { useQuery } from "@tanstack/react-query";
import { api } from "../../../shared/api/api";
import { EmployerDTO } from "../model/types";

export function useEmployersGet(options?: { enabled?: boolean }) {
  const query = useQuery<EmployerDTO>({
    queryKey: ["employers"],
    queryFn: async () => (await api.get<EmployerDTO>("/table/employees")).data,
    enabled: options?.enabled ?? true,
    staleTime: 60_000,
    retry: 1,
  })
  
  return query
}