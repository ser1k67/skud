import { z } from "zod";

export const employerDeleteSchema = z.object({
  id: z.union([z.string(), z.number()]).refine((val) => String(val).trim().length > 0, {
    message: "Выберите сотрудника",
  }),
  ManagerNickname: z.string().trim().min(1, "Введите логин менеджера"),
  ManagerPassword: z.string().min(1, "Введите пароль менеджера"),
});