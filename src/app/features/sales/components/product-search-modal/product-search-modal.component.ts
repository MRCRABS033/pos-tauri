import { Component, EventEmitter, OnDestroy, Output, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { A11yModule } from "@angular/cdk/a11y";
import { MatButtonModule } from "@angular/material/button";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { ProductService } from "../../../../core/services/product.service";
import { ProductResponseDto } from "../../../product/dtos/product-response.schema";
import { KeyboardShortcutsService } from "../../../../core/services/keyboard-shortcuts.service";

@Component({
  selector: "app-product-search-modal",
  standalone: true,
  imports: [CommonModule, FormsModule, A11yModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  templateUrl: "./product-search-modal.component.html",
  styleUrl: "./product-search-modal.component.css",
})
export class ProductSearchModalComponent implements OnDestroy {
  @Output() close = new EventEmitter<void>();
  @Output() selectProduct = new EventEmitter<ProductResponseDto>();

  term = signal("");
  results = signal<ProductResponseDto[]>([]);
  loading = signal(false);
  errorMessage = signal("");
  hasSearched = signal(false);
  private unsubscribeShortcuts: (() => void) | null = null;

  constructor(
    private productService: ProductService,
    private shortcuts: KeyboardShortcutsService
  ) {
    this.unsubscribeShortcuts = this.shortcuts.listen({
      priority: 300,
      handler: (event) => {
        if (event.key !== "Escape") return false;
        event.preventDefault();
        event.stopPropagation();
        this.close.emit();
        return true;
      },
    });
  }

  onSearch(): void {
    const value = this.term().trim();
    if (!value) {
      this.results.set([]);
      this.hasSearched.set(false);
      return;
    }
    this.hasSearched.set(true);
    this.loading.set(true);
    this.errorMessage.set("");
    this.productService.Search(value).subscribe({
      next: (items) => {
        this.results.set(items ?? []);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set("No se pudo buscar el producto.");
        this.loading.set(false);
      },
    });
  }

  onSelect(item: ProductResponseDto): void {
    this.selectProduct.emit(item);
    this.term.set("");
    this.results.set([]);
    this.hasSearched.set(false);
  }

  ngOnDestroy(): void {
    this.unsubscribeShortcuts?.();
  }
}
