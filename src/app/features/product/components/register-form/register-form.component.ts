import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormBuilder, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { MatCheckboxModule } from "@angular/material/checkbox";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { MatSelectModule } from "@angular/material/select";

import { CategoryResponseDto } from "../../../categories/dtos/category-response.schema";
import { ProductCreateDto } from "../../dtos/product-create.schema";
import { CategoryService } from "../../../../core/services/category.service";
import { ProductService } from "../../../../core/services/product.service";
import { productFormValidators } from "../../validators";

@Component({
  selector: "app-register-form",
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatButtonModule,
  ],
  templateUrl: "./register-form.component.html",
  styleUrl: "./register-form.component.css",
})
export class RegisterFormComponent implements OnInit {
  form!: FormGroup;
  categories: CategoryResponseDto[] = [];
  errorMessage = "";
  successMessage = "";

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ["", productFormValidators.name],
      sku: ["", productFormValidators.sku],
      priceCost: ["", productFormValidators.priceCost],
      priceSell: ["", productFormValidators.priceSell],
      stock: ["", productFormValidators.stock],
      categoryId: [""],
      isActive: [true],
      isAvailable: [true],
    });

    this.categoryService.GetAll().subscribe({
      next: (categories) => (this.categories = categories),
      error: () => (this.categories = []),
    });
  }

  onSubmit(): void {
    this.errorMessage = "";
    this.successMessage = "";

    if (this.form.invalid) {
      this.errorMessage = "Completa todos los campos requeridos.";
      return;
    }

    const value = this.form.value;
    const sku = (value.sku || "").trim();
    const dto: ProductCreateDto = {
      name: (value.name || "").trim(),
      sku,
      priceCost: Number(value.priceCost),
      priceSell: Number(value.priceSell),
      stock: Number(value.stock),
      isActive: !!value.isActive,
      isAvailable: !!value.isAvailable,
      categoryId: value.categoryId ? value.categoryId : null,
    };

    this.productService.GetBySku(sku).subscribe({
      next: () => {
        this.errorMessage = "Este producto ya existe.";
      },
      error: () => {
        this.createProduct(dto);
      },
    });
  }

  private createProduct(dto: ProductCreateDto): void {
    this.productService.Create(dto).subscribe({
      next: () => {
        this.successMessage = "Producto registrado.";
        this.form.reset({
          name: "",
          sku: "",
          priceCost: "",
          priceSell: "",
          stock: "",
          categoryId: "",
          isActive: true,
          isAvailable: true,
        });
      },
      error: () => {
        this.errorMessage = "No se pudo registrar el producto.";
      },
    });
  }
}
