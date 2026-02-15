import { AbstractControl, ValidationErrors } from "@angular/forms";

export function passwordValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value as string;
  if (!value) return null;

  if (value.trim().length < 8) {
    return { password: "La contraseña debe tener al menos 8 caracteres." };
  }

  return null;
}
