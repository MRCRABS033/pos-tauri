import { Validators } from "@angular/forms";
import { emailValidator, passwordValidator } from "../shared/fields";

export const loginFormValidators = {
  email: [Validators.required, Validators.email, emailValidator],
  password: [Validators.required, passwordValidator],
};
