import { Component, computed, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { TicketComponent } from "../components/ticket/ticket.component";
import { ProductResponseDto } from "../../product/dtos/product-response.schema";
import { ProductService } from "../../../core/services/product.service";


type TicketItem = {
  item: ProductResponseDto;
  quantity: number;
};

@Component({
  selector: "app-sales-page",
  standalone: true,
  imports: [CommonModule, FormsModule, TicketComponent],
  templateUrl: "./sales.page.html",
  styleUrl: "./sales.page.css",
})
export class SalesPageComponent {

  barcode = signal("");
  showValidation = signal(false);
  shakeInput = signal(false);
  errorMessage = signal("");
  productList = signal<TicketItem[]>([]);
  total = computed(() =>
    this.productList().reduce(
      (sum, entry) => sum + entry.item.priceSell * entry.quantity,
      0
    )
  );
  constructor(private productService: ProductService) {}

  onSearch(): void {
    if (!this.barcode().trim()) {
      this.showValidation.set(true);
      this.shakeInput.set(true);
      this.barcode.set("");
      return;
    }

    this.showValidation.set(false);
    this.productService.GetBySku(this.barcode()).subscribe({
      next: (item) => {
        const list = this.productList();
        const existing = list.find((x) => x.item.sku === item.sku);
        if (existing) {
          existing.quantity += 1;
          this.barcode.set("");
          this.productList.set([...list]);
        } else {
          this.barcode.set("");
          this.productList.set([...list, { item, quantity: 1 }]);
        }
      },
      error: () => {
        this.errorMessage.set("Producto no encontrado!");
      }
    })
  }
  onShakeEnd(): void {
    this.shakeInput.set(false);
  }

  onQuantityChange(payload: { sku: string; delta: number }): void {
    const list = this.productList();
    const updated = list
      .map((entry) => {
        if (entry.item.sku !== payload.sku) {
          return entry;
        }
        return {
          ...entry,
          quantity: entry.quantity + payload.delta,
        };
      })
      .filter((entry) => entry.quantity > 0);

    this.productList.set(updated);
  }
}
