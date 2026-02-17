import { CommonModule } from "@angular/common";
import { HttpErrorResponse } from "@angular/common/http";
import { Component, OnDestroy, OnInit, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { RouterLink, RouterLinkActive, RouterOutlet } from "@angular/router";
import { Subscription } from "rxjs";

import { AuthService } from "../../../core/services/auth.service";
import { CashBoxService } from "../../../core/services/cash-box.service";
import { CashBoxSessionService } from "../../../core/services/cash-box-session.service";
import { CashBoxDto } from "../dtos/cash-box.schema";
import { MatListItem, MatNavList } from "@angular/material/list";
import { MatButtonModule } from "@angular/material/button";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { UiModalShellComponent } from "../../../shared/components/ui-modal-shell/ui-modal-shell.component";

@Component({
  selector: "app-cash-reconciliation",
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatNavList,
    MatListItem,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    UiModalShellComponent,
  ],
  templateUrl: "./cash-reconciliation.component.html",
  styleUrl: "./cash-reconciliation.component.css",
})
export class CashReconciliationComponent implements OnInit, OnDestroy {
  readonly fragments = [
    { path: "resume", label: "Resumen" },
    { path: "activity", label: "Movimientos" },
    {path: "tickets", label: "Tickets" },
  ];

  readonly activeSection = signal<"reconciliation" | "movements" | "actions">("reconciliation");
  readonly loading = signal(true);
  readonly errorMessage = signal("");
  readonly cashBox = signal<CashBoxDto | null>(null);
  readonly hasOpenCashBox = signal(false);
  readonly countedBalance = signal<number | null>(null);
  readonly showOpenCashBoxModal = signal(false);
  readonly openingAmount = signal("");
  readonly openingErrorMessage = signal("");
  readonly openingSubmitting = signal(false);
  private cashBoxStateSub?: Subscription;

  constructor(
    private readonly auth: AuthService,
    private readonly cashBoxService: CashBoxService,
    private readonly cashBoxSession: CashBoxSessionService
  ) {}

  ngOnInit(): void {
    this.loadLatestCashBox();
    this.cashBoxStateSub = this.cashBoxService.currentCashBox$.subscribe((cashBox) => {
      if (this.loading()) return;
      if (!cashBox || !this.cashBoxSession.isOpenStatus(cashBox.status)) {
        this.cashBox.set(null);
        this.hasOpenCashBox.set(false);
        this.showOpenCashBoxModal.set(true);
        return;
      }
      this.cashBox.set(cashBox);
      this.hasOpenCashBox.set(true);
      this.showOpenCashBoxModal.set(false);
    });
  }

  ngOnDestroy(): void {
    this.cashBoxStateSub?.unsubscribe();
  }

  get sessionStatusLabel(): string {
    const status = this.cashBox()?.status;
    return this.cashBoxSession.isOpenStatus(status) ? "Abierta" : "Cerrada";
  }

  get hasSession(): boolean {
    return this.cashBox() !== null;
  }

  get balanceDifference(): number {
    const current = this.cashBox();
    if (!current) return 0;
    return (current.actualBalance ?? 0) - (current.expectedBalance ?? 0);
  }

  get expectedBalance(): number {
    return this.cashBox()?.expectedBalance ?? 0;
  }

  get countedDifference(): number {
    if (this.countedBalance() === null) return 0;
    return (this.countedBalance() ?? 0) - this.expectedBalance;
  }

  setSection(section: "reconciliation" | "movements" | "actions"): void {
    this.activeSection.set(section);
  }

  onCountedBalanceInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    if (!value.trim()) {
      this.countedBalance.set(null);
      return;
    }

    const parsed = Number(value);
    this.countedBalance.set(Number.isFinite(parsed) ? parsed : null);
  }

  onOpeningAmountInput(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    if (!input) {
      return;
    }
    const raw = input.value;
    const sanitized = raw.replace(/[^\d.]/g, "");
    if (!sanitized) {
      input.value = "";
      this.openingAmount.set("");
      return;
    }
    const parts = sanitized.split(".");
    const normalized = parts.length > 1 ? `${parts[0]}.${parts.slice(1).join("")}` : parts[0];
    input.value = normalized;
    this.openingAmount.set(normalized);
  }

  openCashBox(): void {
    this.openingErrorMessage.set("");
    const userId = this.auth.getUserId();
    if (!userId) {
      this.openingErrorMessage.set("No se encontró la sesión de usuario.");
      return;
    }

    const openingBalance = Number(this.openingAmount());
    if (!Number.isFinite(openingBalance) || openingBalance < 0) {
      this.openingErrorMessage.set("Ingresa un monto válido.");
      return;
    }

    this.openingSubmitting.set(true);
    this.cashBoxService
      .Create({
        status: 0,
        openingBalance,
        cashTotal: 0,
        cardTotal: 0,
        expectedBalance: openingBalance,
        actualBalance: openingBalance,
        ticketsCount: 0,
      })
      .subscribe({
        next: (cashBox) => {
          this.cashBoxSession.setFromCashBox(cashBox);
          this.cashBox.set(cashBox);
          this.hasOpenCashBox.set(true);
          this.showOpenCashBoxModal.set(false);
          this.openingAmount.set("");
          this.openingErrorMessage.set("");
          this.errorMessage.set("");
          this.openingSubmitting.set(false);
        },
        error: (error: HttpErrorResponse) => {
          const validationErrors = error?.error?.errors as Record<string, string[]> | undefined;
          const firstValidationMessage = validationErrors
            ? Object.values(validationErrors).flat().find((msg) => !!msg?.trim())
            : "";
          const message =
            firstValidationMessage ||
            (typeof error?.error === "string" ? error.error : "") ||
            error?.error?.detail ||
            error?.error?.title ||
            error?.error?.message ||
            "No se pudo abrir el corte.";
          this.openingErrorMessage.set(message);
          this.openingSubmitting.set(false);
        },
      });
  }

  private loadLatestCashBox(): void {
    this.loading.set(true);
    this.errorMessage.set("");

    const userId = this.auth.getUserId();
    if (!userId) {
      this.cashBox.set(null);
      this.cashBoxSession.setFromCashBox(null);
      this.loading.set(false);
      this.errorMessage.set("No se encontró la sesión de usuario.");
      return;
    }

    this.cashBoxService.GetLatestByUser(userId).subscribe({
      next: (cashBox) => {
        const open = this.cashBoxSession.isOpenStatus(cashBox?.status);
        if (open) {
          this.cashBoxSession.setFromCashBox(cashBox);
          this.cashBox.set(cashBox);
          this.hasOpenCashBox.set(true);
          this.showOpenCashBoxModal.set(false);
        } else {
          this.cashBoxSession.setFromCashBox(null);
          this.cashBox.set(null);
          this.hasOpenCashBox.set(false);
          this.showOpenCashBoxModal.set(true);
        }
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        if (error.status === 404) {
          this.cashBoxSession.setFromCashBox(null);
          this.cashBox.set(null);
          this.hasOpenCashBox.set(false);
          this.loading.set(false);
          this.showOpenCashBoxModal.set(true);
          return;
        }

        this.cashBoxSession.setFromCashBox(null);
        this.cashBox.set(null);
        this.hasOpenCashBox.set(false);
        this.loading.set(false);
        this.showOpenCashBoxModal.set(true);
        this.errorMessage.set("No se pudo cargar la sesión de caja.");
      },
    });
  }
}
