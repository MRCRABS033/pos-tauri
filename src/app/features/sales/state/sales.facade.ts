import { Injectable, computed, signal } from "@angular/core";

import { ProductResponseDto } from "../../product/dtos/product-response.schema";

export type TicketItem = {
  item: ProductResponseDto;
  quantity: number;
};

@Injectable()
export class SalesFacade {
  readonly productList = signal<TicketItem[]>([]);
  readonly total = computed(() =>
    this.productList().reduce((sum, entry) => sum + entry.item.priceSell * entry.quantity, 0)
  );

  setTicket(items: TicketItem[]): void {
    this.productList.set(items);
  }

  clearTicket(): void {
    this.productList.set([]);
  }

  addProduct(item: ProductResponseDto): { ok: true } | { ok: false; message: string } {
    const list = this.productList();
    const existing = list.find((x) => x.item.sku === item.sku);
    if (existing) {
      if (existing.quantity + 1 > item.stock) {
        return { ok: false, message: "Stock insuficiente." };
      }
      existing.quantity += 1;
      this.productList.set([...list]);
      return { ok: true };
    }
    if (item.stock < 1) {
      return { ok: false, message: "Stock insuficiente." };
    }
    this.productList.set([...list, { item, quantity: 1 }]);
    return { ok: true };
  }

  updateQuantity(payload: { sku: string; delta: number }): { ok: true } | { ok: false; message: string } {
    let stockError = false;
    const list = this.productList();
    const updated = list
      .map((entry) => {
        if (entry.item.sku !== payload.sku) {
          return entry;
        }
        const nextQty = entry.quantity + payload.delta;
        if (nextQty > entry.item.stock) {
          stockError = true;
          return entry;
        }
        return {
          ...entry,
          quantity: nextQty,
        };
      })
      .filter((entry) => entry.quantity > 0);

    this.productList.set(updated);
    if (stockError) {
      return { ok: false, message: "Stock insuficiente." };
    }
    return { ok: true };
  }
}
