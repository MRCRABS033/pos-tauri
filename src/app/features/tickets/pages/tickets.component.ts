import { Component, OnDestroy, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { A11yModule } from "@angular/cdk/a11y";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { MatButtonModule } from "@angular/material/button";
import { SaleService } from "../../../core/services/sale.service";
import { CashBoxService } from "../../../core/services/cash-box.service";
import { CashBoxSessionService } from "../../../core/services/cash-box-session.service";
import { AuthService } from "../../../core/services/auth.service";
import { SaleResponseDto } from "../../sales/dtos/sale-response.schema";
import { TicketListComponent } from "../components/ticket-list/ticket-list.component";
import { CashBoxDto } from "../../cash-reconciliation/dtos/cash-box.schema";
import { UserService } from "../../../core/services/user.service";
import { ReturnService } from "../../../core/services/return.service";
import { ReturnCreateDto } from "../../returns/dtos/return.schema";
import { HttpErrorResponse } from "@angular/common/http";
import { KeyboardShortcutsService } from "../../../core/services/keyboard-shortcuts.service";
import { resolveProblemMessage } from "../../../core/interceptors/problem-details.util";
import { TicketsViewFacade } from "../state/tickets-view.facade";

@Component({
  selector: "app-tickets",
  standalone: true,
  imports: [CommonModule, FormsModule, A11yModule, MatFormFieldModule, MatInputModule, MatButtonModule, TicketListComponent],
  providers: [TicketsViewFacade],
  templateUrl: "./tickets.component.html",
  styleUrl: "./tickets.component.css",
})
export class TicketsComponent implements OnDestroy {
  tickets = signal<SaleResponseDto[]>([]);
  loading = signal(true);
  errorMessage = signal("");
  cashBoxId = signal<string | null>(null);
  userName = signal("");
  selectedTicket = signal<SaleResponseDto | null>(null);
  detailsLoading = signal(false);
  detailsError = signal("");
  showReturnModal = this.viewFacade.showReturnModal;
  returnReason = signal("");
  returnSubmitting = signal(false);
  returnError = signal("");
  returnSelections = signal<Record<string, number>>({});
  returnedByItemId = signal<Record<string, number>>({});
  cashBoxes = signal<CashBoxDto[]>([]);
  cashBoxesLoading = signal(false);
  cashBoxesError = signal("");
  selectedDate = this.viewFacade.selectedDate;
  selectedCashBoxId = this.viewFacade.selectedCashBoxId;
  private userCache = new Map<string, string>();
  private modalFocusOrigin: HTMLElement | null = null;
  private unsubscribeShortcuts: (() => void) | null = null;

  constructor(
    private saleService: SaleService,
    private cashBoxService: CashBoxService,
    private cashBoxSession: CashBoxSessionService,
    private auth: AuthService,
    private users: UserService,
    private returns: ReturnService,
    private shortcuts: KeyboardShortcutsService,
    private viewFacade: TicketsViewFacade
  ) {
    const name = this.auth.getUserName();
    if (name) {
      this.userName.set(name);
    }
    this.loadTickets();
    this.unsubscribeShortcuts = this.shortcuts.listen({
      priority: 170,
      handler: (event) => this.handleKeydown(event),
    });
  }

  openDetails(ticket: SaleResponseDto): void {
    this.captureModalFocus();
    this.detailsError.set("");
    this.detailsLoading.set(true);
    this.saleService.GetById(ticket.id).subscribe({
      next: (detail) => {
        this.selectedTicket.set(detail);
        this.resetReturnState();
        this.loadReturns(detail.id);
        this.detailsLoading.set(false);
      },
      error: () => {
        this.detailsError.set("No se pudieron cargar los detalles del ticket.");
        this.detailsLoading.set(false);
      },
    });
  }

  closeDetails(): void {
    this.selectedTicket.set(null);
    this.detailsError.set("");
    this.viewFacade.closeReturnModal();
    this.returnedByItemId.set({});
    this.restoreModalFocus();
  }

  private handleKeydown(event: KeyboardEvent): boolean {
    if (event.key !== "Escape") return false;
    if (this.showReturnModal()) {
      event.preventDefault();
      event.stopPropagation();
      this.closeReturn();
      return true;
    }
    if (this.selectedTicket() || this.detailsLoading()) {
      event.preventDefault();
      event.stopPropagation();
      this.closeDetails();
      return true;
    }
    return false;
  }

  lineTotal(quantity: number, unitPrice: number): number {
    return quantity * unitPrice;
  }

  saleTotal(ticket: SaleResponseDto | null): number {
    if (!ticket?.items?.length) return 0;
    return ticket.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  }

  openReturn(): void {
    this.resetReturnState();
    this.viewFacade.openReturnModal();
  }

  closeReturn(): void {
    this.viewFacade.closeReturnModal();
  }

  updateReturnQuantity(saleItemId: string, value: string): void {
    const qty = Number(value);
    const ticket = this.selectedTicket();
    const maxQty =
      ticket?.items?.find((item) => item.id === saleItemId)?.quantity ?? 0;
    const next = { ...this.returnSelections() };
    if (!Number.isFinite(qty) || qty <= 0) {
      delete next[saleItemId];
    } else {
      const safeQty = Math.min(Math.floor(qty), maxQty);
      next[saleItemId] = safeQty;
    }
    this.returnSelections.set(next);
  }

  onReturnQuantityInput(saleItemId: string, event: Event): void {
    const input = event.target as HTMLInputElement | null;
    this.updateReturnQuantity(saleItemId, input?.value ?? "");
  }

  submitReturn(): void {
    const ticket = this.selectedTicket();
    if (!ticket) return;
    const items = Object.entries(this.returnSelections())
      .map(([saleItemId, quantity]) => ({ saleItemId, quantity }))
      .filter((item) => item.quantity > 0);
    if (!items.length) {
      this.returnError.set("Selecciona al menos un producto para devolver.");
      return;
    }
    const reason = this.returnReason().trim();
    if (!reason) {
      this.returnError.set("Ingresa el motivo de la devolucion.");
      return;
    }
    const dto: ReturnCreateDto = {
      items,
      reason,
    };
    this.returnSubmitting.set(true);
    this.returnError.set("");
    this.returns.Create(ticket.id, dto).subscribe({
      next: () => {
        this.returnSubmitting.set(false);
        this.viewFacade.closeReturnModal();
        this.loadReturns(ticket.id);
      },
      error: (error) => {
        const message =
          error instanceof HttpErrorResponse
            ? resolveProblemMessage(error, "No se pudo registrar la devolución.")
            : "No se pudo registrar la devolución.";
        this.returnError.set(message);
        this.returnSubmitting.set(false);
      },
    });
  }

  returnAll(): void {
    const ticket = this.selectedTicket();
    if (!ticket?.items?.length) {
      this.returnError.set("No hay productos para devolver.");
      return;
    }
    const next: Record<string, number> = {};
    ticket.items.forEach((item) => {
      next[item.id] = item.quantity;
    });
    this.returnSelections.set(next);
    this.submitReturn();
  }

  private resetReturnState(): void {
    this.returnReason.set("");
    this.returnSelections.set({});
    this.returnError.set("");
    this.returnSubmitting.set(false);
  }

  private loadReturns(saleId: string): void {
    this.returns.ListBySaleId(saleId).subscribe({
      next: (returns) => {
        const map: Record<string, number> = {};
        (returns ?? []).forEach((ret) => {
          ret.items?.forEach((item) => {
            map[item.saleItemId] = (map[item.saleItemId] ?? 0) + item.quantity;
          });
        });
        this.returnedByItemId.set(map);
      },
      error: () => {
        this.returnedByItemId.set({});
      },
    });
  }

  onDateChange(date: string): void {
    this.viewFacade.setSelectedDate(date);
    if (!date) {
      this.cashBoxes.set([]);
      this.cashBoxesError.set("");
      return;
    }
    this.loadCashBoxesByDate(date);
  }

  userLabel(userId: string): string {
    return this.userCache.get(userId) ?? "—";
  }

  isCashBoxOpen(box: CashBoxDto): boolean {
    return this.cashBoxSession.isOpenStatus(box.status);
  }

  private loadCashBoxesByDate(date: string): void {
    this.cashBoxesLoading.set(true);
    this.cashBoxesError.set("");
    this.cashBoxService.GetByDate(date).subscribe({
      next: (boxes) => {
        const list = Array.isArray(boxes) ? boxes : [];
        this.cashBoxes.set(list);
        this.cashBoxesLoading.set(false);
        this.populateUsers(list);
      },
      error: (error: HttpErrorResponse) => {
        if (error.status === 404) {
          this.cashBoxes.set([]);
          this.cashBoxesError.set("");
          this.cashBoxesLoading.set(false);
          return;
        }
        this.cashBoxesError.set("No se pudieron cargar las sesiones del día.");
        this.cashBoxesLoading.set(false);
      },
    });
  }

  private populateUsers(boxes: CashBoxDto[]): void {
    const uniqueUserIds = Array.from(new Set(boxes.map((b) => b.userId)));
    uniqueUserIds.forEach((userId) => {
      if (this.userCache.has(userId)) return;
      this.users.GetById(userId).subscribe({
        next: (user) => {
          const fullName = [user.name, user.lastName].filter(Boolean).join(" ");
          this.userCache.set(userId, fullName || userId);
        },
        error: () => {
          this.userCache.set(userId, userId);
        },
      });
    });
  }

  private loadTickets(): void {
    const userId = this.auth.getUserId();
    if (!userId) {
      this.loading.set(false);
      this.errorMessage.set("No se pudo identificar al usuario.");
      return;
    }

    this.cashBoxService.GetLatestByUser(userId).subscribe({
      next: (cashBox) => {
        const id = cashBox?.id ?? null;
        this.cashBoxId.set(id);
        this.viewFacade.setSelectedCashBoxId(id);
        if (!cashBox?.id) {
          this.loading.set(false);
          return;
        }
        this.loadTicketsByCashBox(cashBox.id);
      },
      error: () => {
        this.errorMessage.set("No se pudo cargar la sesión de caja.");
        this.loading.set(false);
      },
    });
  }

  selectCashBox(box: CashBoxDto): void {
    this.viewFacade.setSelectedCashBoxId(box.id);
    this.cashBoxId.set(box.id);
    this.loadTicketsByCashBox(box.id);
  }

  private loadTicketsByCashBox(cashBoxId: string): void {
    this.loading.set(true);
    this.errorMessage.set("");
    this.saleService.ListByCashBox(cashBoxId).subscribe({
          next: (tickets) => {
            const ordered = [...(tickets ?? [])].sort(
              (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            );
            this.tickets.set(ordered);
            this.loading.set(false);
          },
          error: () => {
            this.errorMessage.set("No se pudieron cargar los tickets.");
            this.loading.set(false);
          },
        });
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
