import { AbstractControl, ValidationErrors } from "@angular/forms";

export function stockValidator(control: AbstractControl): ValidationErrors | null {
  const value = Number(control.value);
  if (Number.isNaN(value)) return { stock: "Cantidad inválida." };
  if (value < 0) return { stock: "La cantidad no puede ser negativa." };
  return null;
}
