import { Component, EffectRef, OnDestroy, effect, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { A11yModule } from "@angular/cdk/a11y";
import { TicketComponent } from "../components/ticket/ticket.component";
import { ProductResponseDto } from "../../product/dtos/product-response.schema";
import { ProductService } from "../../../core/services/product.service";
import { SaleService } from "../../../core/services/sale.service";
import { SaleCreateDto, SaleCreateSchema } from "../dtos/sale-create.schema";
import { SaleItemCreateDto } from "../dtos/sale-item-create.schema";
import { SearchBarComponent } from "../../../shared/components/search-bar/search-bar.component";
import { CashoutModalComponent } from "../components/cashout-modal/cashout-modal.component";
import { CashInModalComponent } from "../components/cash-in-modal/cash-in-modal.component";
import { CashBoxService } from "../../../core/services/cash-box.service";
import { AuthService } from "../../../core/services/auth.service";
import { ProductSearchModalComponent } from "../components/product-search-modal/product-search-modal.component";
import { MatButtonModule } from "@angular/material/button";
import { CashActionService } from "../../../core/services/cash-action.service";
import { Subscription } from "rxjs";
import { KeyboardShortcutsService } from "../../../core/services/keyboard-shortcuts.service";
import { SalesFacade, TicketItem } from "../state/sales.facade";

@Component({
  selector: "app-sales-page",
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TicketComponent,
    SearchBarComponent,
    CashoutModalComponent,
    CashInModalComponent,
    ProductSearchModalComponent,
    A11yModule,
    MatButtonModule,
  ],
  providers: [SalesFacade],
  templateUrl: "./sales.page.html",
  styleUrl: "./sales.page.css",
})
export class SalesPageComponent implements OnDestroy {
  private static readonly STORAGE_KEY = "pos.sales.ticket";

  barcode = signal("");
  showValidation = signal(false);
  shakeInput = signal(false);
  errorMessage = signal("");
  private errorTimeoutId: ReturnType<typeof setTimeout> | null = null;
  private cashActionSub?: Subscription;

  //modals
  showCheckout = signal(false);
  paymentType = signal<0 | 1>(0);
  showCashOut = signal(false);
  showCashIn = signal(false);
  showProductSearch = signal(false);
  cashBoxId = signal<string | null>(null);
  cashTotal = signal(0);
  private persistEffect?: EffectRef;
  private modalFocusOrigin: HTMLElement | null = null;
  private unsubscribeShortcuts: (() => void) | null = null;

  constructor(
    private productService: ProductService,
    private saleService: SaleService,
    private cashBoxService: CashBoxService,
    private auth: AuthService,
    private cashAction: CashActionService,
    private shortcuts: KeyboardShortcutsService,
    public facade: SalesFacade
  ) {
    this.loadTicketFromStorage();
    this.persistEffect = effect(() => {
      this.saveTicketToStorage(this.facade.productList());
    });
    this.reloadCashBox();
    this.cashActionSub = this.cashAction.current$.subscribe((action) => {
      if (action === "cash-in") {
        this.openCashIn();
        this.cashAction.clear();
      }
      if (action === "cash-out") {
        this.openCashOut();
        this.cashAction.clear();
      }
    });
    this.unsubscribeShortcuts = this.shortcuts.listen({
      priority: 200,
      handler: (event) => this.handleKeydown(event),
    });
  }

  onSearch(): void {
    if (this.showCheckout()) {
      return;
    }
    if (!this.barcode().trim()) {
      this.showValidation.set(true);
      this.shakeInput.set(true);
      this.barcode.set("");
      return;
    }

    this.showValidation.set(false);
    const sku = this.barcode();
    this.barcode.set("");
    this.productService.GetBySku(sku).subscribe({
      next: (item) => {
        this.addProductToList(item);
      },
      error: () => {
        this.showError("Producto no encontrado!");
      }
    })
  }
  onShakeEnd(): void {
    this.shakeInput.set(false);
  }

  onQuantityChange(payload: { sku: string; delta: number }): void {
    const result = this.facade.updateQuantity(payload);
    if (!result.ok) {
      this.showError(result.message);
    }
  }

  onCheckoutRequest(): void {
    if (this.facade.productList().length === 0) {
      return;
    }
    this.openCheckout();
  }

  private handleKeydown(event: KeyboardEvent): boolean {
    if (this.showCashOut() || this.showCashIn() || this.showProductSearch()) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        this.onCloseCashOut();
        this.onCloseCashIn();
        this.onCloseProductSearch();
        return true;
      }
      return false;
    }

    if (this.showCheckout()) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        this.showCheckout.set(false);
        this.restoreModalFocus();
        return true;
      }

      if (event.key === "F2" || event.code === "F2" || event.key === "Enter") {
        event.preventDefault();
        event.stopPropagation();
        this.onConfirmCheckout();
        return true;
      }

      if (event.key === "F1" || event.code === "F1") {
        // Mientras el modal de cobro está abierto, F1 no debe navegar.
        event.preventDefault();
        event.stopPropagation();
        return true;
      }
      return false;
    }

    if (event.key === "F12" || event.code === "F12") {
      event.preventDefault();
      event.stopPropagation();
      this.onCheckoutRequest();
      return true;
    }

    if (event.key === "F7" || event.code === "F7") {
      event.preventDefault();
      event.stopPropagation();
      this.openCashIn();
      return true;
    }

    if(event.key === "F8" || event.code === "F8") {
      event.preventDefault();
      event.stopPropagation();
      this.openCashOut();
      return true;
    }

    if (event.key === "F10" || event.code === "F10") {
      event.preventDefault();
      event.stopPropagation();
      this.openProductSearch();
      return true;
    }

    return false;
  }

  onConfirmCheckout(): void {
    this.showCheckout.set(false);
    this.restoreModalFocus();
    this.createSale();
  }

  onCancelCheckout(): void {
    this.showCheckout.set(false);
    this.paymentType.set(0);
    this.restoreModalFocus();
  }

  onCloseCashOut(): void {
    this.showCashOut.set(false);
    this.restoreModalFocus();
  }

  onCloseCashIn(): void {
    this.showCashIn.set(false);
    this.restoreModalFocus();
  }

  onCloseProductSearch(): void {
    this.showProductSearch.set(false);
    this.restoreModalFocus();
  }

  onSelectProduct(item: ProductResponseDto): void {
    if (this.showCheckout()) {
      return;
    }
    this.addProductToList(item);
    this.showProductSearch.set(false);
    this.restoreModalFocus();
  }

  private createSale(): void {
    const cashBoxId = this.cashBoxId();
    if (!cashBoxId) {
      this.showError("La caja no puede ser nula.");
      return;
    }
    const items: SaleItemCreateDto[] = this.facade.productList().map((entry) => ({
      productId: entry.item.id,
      quantity: entry.quantity,
      unitPrice: entry.item.priceSell,
    }));

    if (items.length === 0) {
      this.showError("Debe haber al menos un producto en la venta.");
      return;
    }

    const dto: SaleCreateDto = {
      items,
      cashBoxId,
      paymentType: this.paymentType(),
      discount: 0,
    };
    const validation = SaleCreateSchema.safeParse(dto);
    if (!validation.success) {
      this.showError("Datos de venta inválidos. Verifica cantidades y precios.");
      return;
    }
    this.saleService.Create(dto).subscribe({
      next: () => {
        this.facade.clearTicket();
        this.barcode.set("");
        this.paymentType.set(0);
        this.clearTicketStorage();
      },
      error: () => {
        this.showError("No se pudo registrar la venta.");
      },
    });
  }

  private addProductToList(item: ProductResponseDto): void {
    const result = this.facade.addProduct(item);
    if (!result.ok) {
      this.showError(result.message);
    }
  }

  ngOnDestroy(): void {
    if (this.errorTimeoutId) {
      clearTimeout(this.errorTimeoutId);
    }
    this.persistEffect?.destroy();
    this.cashActionSub?.unsubscribe();
    this.unsubscribeShortcuts?.();
  }

  private showError(message: string): void {
    this.errorMessage.set(message);
    if (this.errorTimeoutId) {
      clearTimeout(this.errorTimeoutId);
    }
    this.errorTimeoutId = setTimeout(() => {
      this.errorMessage.set("");
      this.errorTimeoutId = null;
    }, 2000);
  }

  reloadCashBox(): void {
    const userId = this.auth.getUserId();
    if (!userId) {
      return;
    }
    this.cashBoxService.GetLatestByUser(userId).subscribe({
      next: (cashBox) => {
        this.cashBoxId.set(cashBox?.id ?? null);
        this.cashTotal.set(cashBox?.cashTotal ?? 0);
      },
      error: () => {
        this.cashBoxId.set(null);
        this.cashTotal.set(0);
      },
    });
  }

  private loadTicketFromStorage(): void {
    try {
      const raw = localStorage.getItem(SalesPageComponent.STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { item: ProductResponseDto; quantity: number }[] | null;
      if (Array.isArray(parsed) && parsed.length > 0) {
        this.facade.setTicket(parsed);
      }
    } catch {
      this.clearTicketStorage();
    }
  }

  private saveTicketToStorage(list: TicketItem[]): void {
    try {
      if (!list.length) {
        this.clearTicketStorage();
        return;
      }
      localStorage.setItem(
        SalesPageComponent.STORAGE_KEY,
        JSON.stringify(list)
      );
    } catch {
      // No-op if storage is unavailable.
    }
  }

  private clearTicketStorage(): void {
    try {
      localStorage.removeItem(SalesPageComponent.STORAGE_KEY);
    } catch {
      // No-op if storage is unavailable.
    }
  }

  private openCheckout(): void {
    this.captureModalFocus();
    this.paymentType.set(0);
    this.showCheckout.set(true);
  }

  private openCashOut(): void {
    this.captureModalFocus();
    this.showCashOut.set(true);
  }

  private openCashIn(): void {
    this.captureModalFocus();
    this.showCashIn.set(true);
  }

  private openProductSearch(): void {
    this.captureModalFocus();
    this.showProductSearch.set(true);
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
}
