import { AbstractControl, ValidationErrors } from "@angular/forms";

export function skuValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value as string;
  if (!value) return null;

  const skuRegex = /^[a-zA-Z0-9\-_.]+$/;
  if (!skuRegex.test(value)) {
    return { sku: "El SKU solo puede contener letras, números, guiones y puntos." };
  }

  return null;
}
