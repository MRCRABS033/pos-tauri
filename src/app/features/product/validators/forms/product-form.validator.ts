import { Validators } from "@angular/forms";
import { nameValidator, skuValidator, priceValidator, stockValidator } from "../shared/fields";

export const productFormValidators = {
  name: [Validators.required, nameValidator],
  sku: [Validators.required, skuValidator],
  priceCost: [Validators.required, priceValidator],
  priceSell: [Validators.required, priceValidator],
  stock: [Validators.required, stockValidator],
};
