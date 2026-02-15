import { Component, OnDestroy, OnInit, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";

import { ProductService } from "../../../core/services/product.service";
import { ProductResponseDto } from "../../product/dtos/product-response.schema";
import { ProductUpdateDto } from "../../product/dtos/product-update.schema";
import { SearchBarComponent } from "../../../shared/components/search-bar/search-bar.component";
import { ProductSearchModalComponent } from "../../sales/components/product-search-modal/product-search-modal.component";
import { KeyboardShortcutsService } from "../../../core/services/keyboard-shortcuts.service";

@Component({
  selector: "app-inventory-page",
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    SearchBarComponent,
    ProductSearchModalComponent,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
  ],
  templateUrl: "./inventory.page.html",
  styleUrl: "./inventory.page.css",
})
export class InventoryPageComponent implements OnInit, OnDestroy {
  searchForm!: FormGroup;
  stockForm!: FormGroup;
  product: ProductResponseDto | null = null;
  errorMessage = "";
  successMessage = "";
  showProductSearch = signal(false);
  mode = signal<"add" | "set">("add");
  private modalFocusOrigin: HTMLElement | null = null;
  private unsubscribeShortcuts: (() => void) | null = null;

  constructor(
    private productService: ProductService,
    private fb: FormBuilder,
    private shortcuts: KeyboardShortcutsService
  ) {}

  ngOnInit(): void {
    this.searchForm = this.fb.group({
      sku: ["", [Validators.required]],
    });

    this.stockForm = this.fb.group({
      stock: [0, [Validators.required]],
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
      this.product = null;
      return;
    }

    const sku = String(this.searchForm.value.sku).trim();
    this.productService.GetBySku(sku).subscribe({
      next: (product) => {
        this.product = product;
        this.resetStockInputForMode(product);
      },
      error: () => {
        this.product = null;
        this.errorMessage = "Producto no existe.";
      },
    });
  }

  onSelectProduct(product: ProductResponseDto): void {
    this.onCloseProductSearch();
    this.resetMessages();
    this.searchForm.patchValue({ sku: product.sku });
    this.product = product;
    this.resetStockInputForMode(product);
  }

  setMode(mode: "add" | "set"): void {
    this.mode.set(mode);
    if (this.product) {
      this.resetStockInputForMode(this.product);
    } else {
      this.stockForm.reset({ stock: 0 });
    }
  }

  onUpdateStock(): void {
    this.resetMessages();
    if (!this.product) {
      this.errorMessage = "Busca un producto primero.";
      return;
    }

    if (this.stockForm.invalid) {
      this.errorMessage = "Ingresa una cantidad válida.";
      return;
    }

    const inputValue = Number(this.stockForm.value.stock);
    let nextStock = 0;

    if (this.mode() === "add") {
      if (!Number.isFinite(inputValue) || inputValue <= 0) {
        this.errorMessage = "Ingresa una cantidad mayor a 0.";
        return;
      }
      if (!Number.isInteger(inputValue)) {
        this.errorMessage = "La cantidad a agregar debe ser un número entero.";
        return;
      }
      nextStock = Number(this.product.stock) + inputValue;
    } else {
      if (!Number.isFinite(inputValue) || inputValue < 0) {
        this.errorMessage = "El stock total debe ser 0 o mayor.";
        return;
      }
      if (!Number.isInteger(inputValue)) {
        this.errorMessage = "El stock total debe ser un número entero.";
        return;
      }
      nextStock = inputValue;
    }

    const dto: ProductUpdateDto = {
      id: this.product.id,
      name: this.product.name,
      sku: this.product.sku,
      priceCost: this.product.priceCost,
      priceSell: this.product.priceSell,
      stock: nextStock,
      isActive: this.product.isActive,
      isAvailable: this.product.isAvailable,
      category: this.product.category || null,
    };

    this.productService.Update(dto.id, dto).subscribe({
      next: () => {
        this.successMessage =
          this.mode() === "add"
            ? "Stock agregado correctamente."
            : "Stock total actualizado correctamente.";
        this.product = null;
        this.searchForm.reset({ sku: "" });
        this.stockForm.reset({ stock: 0 });
      },
      error: () => {
        this.errorMessage = "No se pudo actualizar el inventario.";
      },
    });
  }

  private resetMessages(): void {
    this.errorMessage = "";
    this.successMessage = "";
  }

  private resetStockInputForMode(product: ProductResponseDto): void {
    if (this.mode() === "set") {
      this.stockForm.reset({ stock: product.stock });
      return;
    }
    this.stockForm.reset({ stock: 0 });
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
