import { useQuery } from "@tanstack/react-query";
import { useToast } from "../../../shared/Toaster/ui/Toaster";
import { api } from "../../../shared/api/api";
import { useEffect } from "react";
import { EmployerDTO } from "../model/types";

export function useEmployersGet() {
  const toast = useToast()
  const query = useQuery<EmployerDTO>({
    queryKey: ["employers"],
    queryFn: async () => (await api.get<EmployerDTO>("/table/employees")).data,
  })
  useEffect(() => {
    console.log("isError:", query.isError);
    if (query.isError) {
      toast.error("Не удалось загрузить сотрудников")
      console.log("toaster activated")
    } 
  }, [query.isError])
  
  return query
}