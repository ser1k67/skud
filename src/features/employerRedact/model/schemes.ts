import { z } from "zod";

export const employerEditSchema = z.object({
  id: z.union([z.string(), z.number()]),
  FirstName: z.string().trim().min(1, "Введите имя"),
  LastName: z.string().trim().min(1, "Введите фамилию"),
  StaffRole: z.string().trim().min(1, "Введите должность"),
  ManagerNickname: z.string().trim().min(1, "Введите логин менеджера"),
  ManagerPassword: z.string().min(1, "Введите пароль менеджера"),
  PhotoBytes: z
    .custom<File | null | undefined>(
      (val) =>
        val === undefined ||
        val === null ||
        (val instanceof File && val.type.startsWith("image/")),
      { message: "Выберите файл изображения" }
    )
    .optional(),
});