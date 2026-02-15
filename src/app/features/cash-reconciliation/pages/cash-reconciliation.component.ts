import { CommonModule } from "@angular/common";
import { HttpErrorResponse } from "@angular/common/http";
import { Component, OnInit, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { RouterLink, RouterLinkActive, RouterOutlet } from "@angular/router";

import { AuthService } from "../../../core/services/auth.service";
import { CashBoxService } from "../../../core/services/cash-box.service";
import { CashBoxDto, CashBoxStatus } from "../dtos/cash-box.schema";
import { MatListItem, MatNavList } from "@angular/material/list";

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
  ],
  templateUrl: "./cash-reconciliation.component.html",
  styleUrl: "./cash-reconciliation.component.css",
})
export class CashReconciliationComponent implements OnInit {
  readonly fragments = [
    { path: "resume", label: "Resumen" },
    { path: "activity", label: "Movimientos" },
  ];
  readonly activeSection = signal<"reconciliation" | "movements" | "actions">("reconciliation");
  readonly loading = signal(true);
  readonly errorMessage = signal("");
  readonly cashBox = signal<CashBoxDto | null>(null);
  readonly countedBalance = signal<number | null>(null);

  constructor(
    private readonly auth: AuthService,
    private readonly cashBoxService: CashBoxService
  ) {}

  ngOnInit(): void {
    this.loadLatestCashBox();
  }

  get sessionStatusLabel(): string {
    const status = this.cashBox()?.status;
    return this.isOpenStatus(status) ? "Abierta" : "Cerrada";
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

  private loadLatestCashBox(): void {
    this.loading.set(true);
    this.errorMessage.set("");

    const userId = this.auth.getUserId();
    if (!userId) {
      this.cashBox.set(null);
      this.loading.set(false);
      this.errorMessage.set("No se encontró la sesión de usuario.");
      return;
    }

    this.cashBoxService.GetLatestByUser(userId).subscribe({
      next: (cashBox) => {
        this.cashBox.set(cashBox);
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        if (error.status === 404) {
          this.cashBox.set(null);
          this.loading.set(false);
          return;
        }

        this.cashBox.set(null);
        this.loading.set(false);
        this.errorMessage.set("No se pudo cargar la sesión de caja.");
      },
    });
  }

  private isOpenStatus(status: CashBoxStatus | undefined): boolean {
    if (status === "Open") return true;
    if (status === "Closed") return false;
    return Number(status) === 1;
  }
}
