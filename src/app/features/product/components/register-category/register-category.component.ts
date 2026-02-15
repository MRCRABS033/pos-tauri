import { Component, OnInit, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormBuilder, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { CategoryService } from "../../../../core/services/category.service";
import { CategoryCreateDto } from "../../dtos/category-create.schema";
import { categoryFormValidators } from "../../validators/forms/categoryFormValidators";

@Component({
  selector: "app-register-category",
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  templateUrl: "./register-category.component.html",
  styleUrl: "./register-category.component.css",
})
export class RegisterCategoryComponent implements OnInit {
  form!: FormGroup;
  errorMessage = signal<string>("");
  successMessage = signal<string>("");
  constructor(private categoryService: CategoryService, private fb: FormBuilder) {}

  ngOnInit(): void {
    this.form = this.fb.nonNullable.group({
      name: ["", { validators: categoryFormValidators.name }],
    });
  }

  onSubmit(): void {
    this.errorMessage.set("");
    this.successMessage.set("");

    if (this.form.invalid) {
      this.errorMessage.set("Completa todos los campos requeridos");
      return;
    }

    const values = this.form.value;
    const dto: CategoryCreateDto = {
      name: (values.name || "").trim(),
    };

    this.createCategory(dto);
  }

  private createCategory(dto: CategoryCreateDto): void {
    this.categoryService.Create(dto).subscribe({
      next: () => {
        this.successMessage.set("Categoría registrada.");
        this.form.reset({ name: "" });
      },
      error: () => {
        this.errorMessage.set("No se pudo registrar la categoría.");
      },
    });
  }
}
