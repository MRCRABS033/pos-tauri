import { Component, OnDestroy, OnInit, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { MatCheckboxModule } from "@angular/material/checkbox";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { MatSelectModule } from "@angular/material/select";

import { CategoryResponseDto } from "../../../categories/dtos/category-response.schema";
import { ProductResponseDto } from "../../dtos/product-response.schema";
import { ProductUpdateDto } from "../../dtos/product-update.schema";
import { CategoryService } from "../../../../core/services/category.service";
import { ProductService } from "../../../../core/services/product.service";
import { skuValidator } from "../../validators/shared/fields/sku.validator";
import { productFormValidators } from "../../validators/forms/product-form.validator";
import { SearchBarComponent } from "../../../../shared/components/search-bar/search-bar.component";
import { ProductSearchModalComponent } from "../../../sales/components/product-search-modal/product-search-modal.component";
import { KeyboardShortcutsService } from "../../../../core/services/keyboard-shortcuts.service";

@Component({
  selector: "app-update-form",
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    SearchBarComponent,
    ProductSearchModalComponent,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatButtonModule,
  ],
  templateUrl: "./update-form.component.html",
  styleUrl: "./update-form.component.css",
})
export class UpdateFormComponent implements OnInit, OnDestroy {
  searchForm!: FormGroup;
  form!: FormGroup;
  categories: CategoryResponseDto[] = [];
  showForm = false;
  errorMessage = "";
  successMessage = "";
  showProductSearch = signal(false);
  private modalFocusOrigin: HTMLElement | null = null;
  private unsubscribeShortcuts: (() => void) | null = null;

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private fb: FormBuilder,
    private shortcuts: KeyboardShortcutsService
  ) {}

  ngOnInit(): void {
    this.searchForm = this.fb.group({
      sku: ["", [Validators.required, skuValidator]],
    });

    this.form = this.fb.group({
      id: [""],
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
    this.unsubscribeShortcuts = this.shortcuts.listen({
      priority: 160,
      handler: (event) => this.handleKeydown(event),
    });
  }

  private handleKeydown(event: KeyboardEvent): boolean {
    if (event.key === "F10" || event.code === "F10") {
      event.preventDefault();
      event.stopPropagation();
      this.openProductSearch();
      return true;
    }

    if ((event.key === "Escape" || event.code === "Escape") && this.showProductSearch()) {
      event.preventDefault();
      event.stopPropagation();
      this.onCloseProductSearch();
      return true;
    }
    return false;
  }

  onSearch(): void {
    this.resetMessages();
    if (this.searchForm.invalid) {
      this.showForm = false;
      return;
    }

    const sku = this.searchForm.value.sku;
    this.productService.GetBySku(sku).subscribe({
      next: (product) => this.loadProduct(product),
      error: () => {
        this.errorMessage = "Producto no existe.";
        this.showForm = false;
      },
    });
  }

  onSelectProduct(product: ProductResponseDto): void {
    this.onCloseProductSearch();
    this.resetMessages();
    this.searchForm.patchValue({ sku: product.sku });
    this.loadProduct(product);
  }

  onSubmit(): void {
    this.resetMessages();
    if (this.form.invalid) {
      this.errorMessage = "Completa los campos requeridos.";
      return;
    }

    const value = this.form.value;
    const selectedCategory = this.categories.find(
      (category) => category.id === value.categoryId
    ) ?? null;
    const dto: ProductUpdateDto = {
      id: value.id,
      name: (value.name || "").trim(),
      sku: (value.sku || "").trim(),
      priceCost: Number(value.priceCost),
      priceSell: Number(value.priceSell),
      stock: Number(value.stock),
      isActive: !!value.isActive,
      isAvailable: !!value.isAvailable,
      categoryId: value.categoryId ? value.categoryId : null,
      category: selectedCategory,
    };

    this.productService.Update(dto.id, dto).subscribe({
      next: () => {
        this.successMessage = "Producto actualizado.";
        this.showForm = false;
        this.form.reset({
          id: "",
          name: "",
          sku: "",
          priceCost: "",
          priceSell: "",
          stock: "",
          categoryId: "",
          isActive: true,
          isAvailable: true,
        });
        this.searchForm.reset({ sku: "" });
      },
      error: () => {
        this.errorMessage = "No se pudo actualizar el producto.";
      },
    });
  }

  private loadProduct(product: ProductResponseDto): void {
    this.showForm = true;
    this.form.reset({
      id: product.id,
      name: product.name,
      sku: product.sku,
      priceCost: product.priceCost,
      priceSell: product.priceSell,
      stock: product.stock,
      categoryId: product.category?.id ?? "",
      isActive: product.isActive,
      isAvailable: product.isAvailable,
    });
  }

  private resetMessages(): void {
    this.errorMessage = "";
    this.successMessage = "";
  }

  onCloseProductSearch(): void {
    this.showProductSearch.set(false);
    this.restoreModalFocus();
  }

  private openProductSearch(): void {
    this.captureModalFocus();
    this.showProductSearch.set(true);
  }

  private captureModalFocus(): void {
    const active = document.activeElement;
    if (!(active instanceof HTMLElement)) return;
    this.modalFocusOrigin = active;
  }

  private restoreModalFocus(): void {
    if (!this.modalFocusOrigin) return;
    this.modalFocusOrigin.focus();
    this.modalFocusOrigin = null;
  }

  ngOnDestroy(): void {
    this.unsubscribeShortcuts?.();
  }
}
