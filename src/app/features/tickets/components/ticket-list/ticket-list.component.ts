import { Component, EventEmitter, Input, Output } from "@angular/core";
import { CommonModule } from "@angular/common";
import { SaleResponseDto } from "../../../sales/dtos/sale-response.schema";

@Component({
  selector: "app-ticket-list",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./ticket-list.component.html",
  styleUrl: "./ticket-list.component.css",
})
export class TicketListComponent {
  @Input() tickets: SaleResponseDto[] = [];
  @Output() selectTicket = new EventEmitter<SaleResponseDto>();

  ticketNumber(index: number): number {
    return this.tickets.length - index;
  }
}
