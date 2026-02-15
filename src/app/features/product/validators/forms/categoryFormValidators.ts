import { Validators} from "@angular/forms";
import {nameValidator} from "../shared/fields";

export const categoryFormValidators = {
    name: [Validators.required, nameValidator],
}