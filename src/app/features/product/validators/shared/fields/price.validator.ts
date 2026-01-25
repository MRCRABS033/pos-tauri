import { AbstractControl, ValidationErrors } from "@angular/forms";

export function priceValidator(control: AbstractControl): ValidationErrors | null {
  const value = Number(control.value);
  if (Number.isNaN(value)) return { price: "Precio inválido." };
  if (value < 0) return { price: "El precio no puede ser negativo." };
  return null;
}
