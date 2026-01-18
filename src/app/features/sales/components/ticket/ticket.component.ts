import { Component } from '@angular/core';
import {ItemTicketComponent} from "../item-ticket/item-ticket.component";
var lista_items = [
  {
    'item_name': "Coca cola",
    'item_price': 20,
    'item_quantity': 20,
    'item_sku': "201231231112563"
  }
]
@Component({
  selector: 'app-ticket',
  standalone: true,
  imports: [ItemTicketComponent],
  templateUrl: './ticket.component.html',
  styleUrl: './ticket.component.css'
})
export class TicketComponent {

  protected readonly list = lista_items;
  protected readonly lista_items = lista_items;
  protected readonly Number = Number;
}
