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
  protected readonly Number = Number;
  @Output() totalChange = new EventEmitter<number>();
  @Output() quantityChange = new EventEmitter<{ sku: string; delta: number }>();
  selectedIndex = -1;

  emitTotal(): void {
    this.totalChange.emit(this.getTotal());
  }

  @HostListener("window:keydown", ["$event"])
  onKeydown(event: KeyboardEvent): void {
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

}
