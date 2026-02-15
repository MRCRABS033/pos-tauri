import { Component, EventEmitter, HostListener, Input, Output } from "@angular/core";
import { ItemTicketComponent } from "../item-ticket/item-ticket.component";
import {ProductResponseDto} from "../../../product/dtos/product-response.schema";

@Component({
  selector: 'app-ticket',
  standalone: true,
  imports: [ItemTicketComponent],
  templateUrl: './ticket.component.html',
  styleUrl: './ticket.component.css'
})
export class TicketComponent {

  @Input() set items(value: { item: ProductResponseDto; quantity: number }[]) {
    this._items = value ?? [];
    if (this._items.length === 0) {
      this.selectedIndex = -1;
    } else if (this.selectedIndex < 0) {
      this.selectedIndex = 0;
    } else if (this.selectedIndex >= this._items.length) {
      this.selectedIndex = this._items.length - 1;
    }
    this.emitTotal();
  }
  get items(): { item: ProductResponseDto; quantity: number }[] {
    return this._items;
  }
  private _items: { item: ProductResponseDto; quantity: number }[] = [];
  @Input() blocked = false;
  protected readonly Number = Number;
  @Output() totalChange = new EventEmitter<number>();
  @Output() quantityChange = new EventEmitter<{ sku: string; delta: number }>();
  selectedIndex = -1;

  emitTotal(): void {
    this.totalChange.emit(this.getTotal());
  }

  @HostListener("document:keydown", ["$event"])
  onKeydown(event: KeyboardEvent): void {
    if (this.blocked) {
      return;
    }
    if (!this._items.length) {
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      this.selectedIndex = Math.min(
        this.selectedIndex + 1,
        this._items.length - 1
      );
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      this.selectedIndex = Math.max(this.selectedIndex - 1, 0);
    }

    if (event.key === "+" || event.key === "=") {
      event.preventDefault();
      const selected = this._items[this.selectedIndex];
      if (selected) {
        this.quantityChange.emit({ sku: selected.item.sku, delta: 1 });
      }
    }

    if (event.key === "-") {
      event.preventDefault();
      const selected = this._items[this.selectedIndex];
      if (selected) {
        this.quantityChange.emit({ sku: selected.item.sku, delta: -1 });
      }
    }
  }


  getTotal(): number {
    return this.items.reduce((sum, entry) => {
      return sum + entry.item.priceSell * entry.quantity;
    }, 0);
  }

  selectIndex(index: number): void {
    if (this.blocked) {
      return;
    }
    this.selectedIndex = index;
  }

  categoryLabel(product: ProductResponseDto): string {
    const fromCategory = this.readCategoryName(product);
    if (fromCategory) {
      return fromCategory;
    }

    if (this.hasCategoryName(product)) {
      const fromFlatField = product.categoryName.trim();
      if (fromFlatField) {
        return fromFlatField;
      }
    }

    return "Sin categoría";
  }

  private readCategoryName(product: ProductResponseDto): string | null {
    const source = product as unknown as { category?: unknown };
    const category = source.category;
    if (!category) {
      return null;
    }
    if (typeof category === "string") {
      const value = category.trim();
      return value || null;
    }
    if (typeof category === "object" && category !== null) {
      const maybeName = (category as { name?: unknown }).name;
      if (typeof maybeName === "string") {
        const value = maybeName.trim();
        return value || null;
      }
    }
    return null;
  }

  private hasCategoryName(product: ProductResponseDto): product is ProductResponseDto & { categoryName: string } {
    return "categoryName" in product && typeof (product as ProductResponseDto & { categoryName?: unknown }).categoryName === "string";
  }

}
