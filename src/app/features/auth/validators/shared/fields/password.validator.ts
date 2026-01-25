import { AbstractControl, ValidationErrors } from "@angular/forms";

export function passwordValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value as string;
  if (!value) return null;

  if (value.trim().length < 6) {
    return { password: "La contraseña debe tener al menos 6 caracteres." };
  }

  return null;
}
