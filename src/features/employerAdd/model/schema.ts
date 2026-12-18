import { z } from "zod";

export const employerAddSchema = z.object({
  FirstName: z.string().trim().min(1, "Введите имя"),
  LastName: z.string().trim().min(1, "Введите фамилию"),
  StaffRole: z.string().trim().min(1, "Введите должность"),
  ManagerNickname: z.string().trim().min(1, "Введите логин менеджера"),
  ManagerPassword: z.string().min(1, "Введите пароль менеджера"),
  PhotoBytes: z.custom<File>(
    (val): val is File => val instanceof File && val.type.startsWith("image/"),
    { message: "Выберите файл изображения" }
  ),
});