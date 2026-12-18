import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ImportEmployeesResult } from "./types";
import { useToast } from "../../../shared/Toaster/ui/Toaster";
import { api } from "../../../shared/api/api";
import { importEmployeesExcel } from "../api/importEmployees";

const ACCEPTED_EXT = [".xlsx", ".xls", ".csv"];

export function useEmployeesImport() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<ImportEmployeesResult | null>(null);
  const [isDownloadingTemplate, setIsDownloadingTemplate] = useState(false);

  const selectFile = (nextFile: File | null) => {
    setResult(null);
    if (!nextFile) {
      setFile(null);
      return;
    }
    const lower = nextFile.name.toLowerCase();
    const valid = ACCEPTED_EXT.some((ext) => lower.endsWith(ext));
    if (!valid) {
      toast.error("Нужен файл .xlsx, .xls или .csv");
      return;
    }
    setFile(nextFile);
  };

  const importMutation = useMutation({
    mutationFn: (payload: {
      managerNickname: string;
      managerPassword: string;
    }) => {
      if (!file) {
        throw new Error("Файл не выбран");
      }
      return importEmployeesExcel(
        file,
        payload.managerNickname,
        payload.managerPassword
      );
    },
    onSuccess: (data) => {
      setResult(data);
      queryClient.invalidateQueries({ queryKey: ["employers"] });
      toast.success(`Импортировано ${data.imported} из ${data.total}`);
    },
    onError: () => {
      toast.error("Не удалось импортировать сотрудников");
    },
  });

  const handleDownloadTemplate = async () => {
    if (isDownloadingTemplate) return;
    setIsDownloadingTemplate(true);
    try {
      const { data: blob } = await api.get<Blob>("/employees/import/template", {responseType: "blob"});
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "employees_template.xlsx";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
        toast.error("Не удалось скачать шаблон");
    } finally {
        setIsDownloadingTemplate(false);
    }
  };

  const resetImport = () => {
    setFile(null);
    setResult(null);
    importMutation.reset();
  };

  return {
    file,
    selectFile,
    result,
    isDownloadingTemplate,
    isImporting: importMutation.isPending,
    importError: importMutation.isError,
    submitImport: importMutation.mutate,
    handleDownloadTemplate,
    resetImport,
  };
}