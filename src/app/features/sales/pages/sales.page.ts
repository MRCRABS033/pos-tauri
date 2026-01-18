import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import {TicketComponent} from "../components/ticket/ticket.component";

@Component({
  selector: "app-sales-page",
  standalone: true,
  imports: [CommonModule, TicketComponent],
  templateUrl: "./sales.page.html",
  styleUrl: "./sales.page.css",
})
export class SalesPageComponent {}
