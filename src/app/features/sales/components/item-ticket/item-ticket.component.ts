import { Component, HostBinding, Input } from "@angular/core";

@Component({
  selector: '[app-item-ticket]',
  standalone: true,
  imports: [],
  templateUrl: './item-ticket.component.html',
  styleUrl: './item-ticket.component.css'
})
export class ItemTicketComponent {
  @Input() item_name: string = "";
  @Input() item_category: string = "";
  @Input() item_price: number = 0
  @Input() item_stock: number = 0
  @Input() item_quantity: number = 1
  @Input() item_sku: string = ""
  @Input() quantity: number = 1
  @Input() active = false;

  @HostBinding("class.active") get isActive(): boolean {
    return this.active;
  }
}
