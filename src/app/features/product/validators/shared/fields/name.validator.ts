import { AbstractControl, ValidationErrors } from "@angular/forms";

export function nameValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value as string;
  if (!value) return null;

  const nameRegex = /^[a-zA-ZÀ-ÿ0-9\s]+$/;
  if (!nameRegex.test(value)) {
    return { name: "No uses caracteres inválidos." };
  }

  if (value.trim().length < 2) {
    return { name: "El nombre debe tener mínimo 2 caracteres." };
  }

  return null;
}
