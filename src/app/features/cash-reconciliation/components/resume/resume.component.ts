import { HttpErrorResponse } from "@angular/common/http";
import { CurrencyPipe, DatePipe } from "@angular/common";
import { Component, computed, OnInit, signal } from "@angular/core";
import { MatButtonModule } from "@angular/material/button";
import { CommonModule } from "@angular/common";
import { Router } from "@angular/router";

import { AuthService } from "../../../../core/services/auth.service";
import { CashBoxDashboardService } from "../../../../core/services/cash-box-dashboard.service";
import { CashBoxService } from "../../../../core/services/cash-box.service";
import { CashBoxSessionService } from "../../../../core/services/cash-box-session.service";
import { CashFlowResponseDto } from "../../../cash-flows/dtos/cash-flow-response.schema";
import { CashFlowSummaryDto } from "../../../cash-flows/dtos/cash-flow-summary.schema";
import { CashBoxDto } from "../../dtos/cash-box.schema";
import { CashBoxDashboardSummaryDto } from "../../dtos/cash-box-dashboard-summary.schema";
import { SalesByDepartmentDto } from "../../dtos/sales-by-department.schema";
import { UiModalShellComponent } from "../../../../shared/components/ui-modal-shell/ui-modal-shell.component";

type AuthUser = {
  userId?: string;
  name?: string;
  lastName?: string;
};

@Component({
  selector: "app-resume",
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DatePipe, MatButtonModule, UiModalShellComponent],
  templateUrl: "./resume.component.html",
  styleUrl: "./resume.component.css",
})
export class ResumeComponent implements OnInit {
  readonly username = signal("");
  readonly loading = signal(true);
  readonly notFound = signal(false);
  readonly invalidRequest = signal(false);
  readonly errorMessage = signal("");
  readonly closeErrorMessage = signal("");
  readonly closeSuccessMessage = signal("");
  readonly closing = signal(false);
  readonly showCloseShiftConfirmModal = signal(false);

  readonly summary = signal<CashBoxDashboardSummaryDto | null>(null);

  readonly cashBox = computed<CashBoxDto | null>(() => this.summary()?.cashBox ?? null);
  readonly cashFlowSummary = computed<CashFlowSummaryDto | null>(
    () => this.summary()?.cashFlowSummary ?? null
  );
  readonly cashFlowEntriesArray = computed<CashFlowResponseDto[]>(() => this.summary()?.entries ?? []);
  readonly cashFlowExitsArray = computed<CashFlowResponseDto[]>(() => this.summary()?.exits ?? []);
  readonly salesByDepartment = computed<SalesByDepartmentDto[]>(
    () => this.summary()?.salesByDepartment ?? []
  );

  readonly totalEntries = computed((): number => this.cashFlowSummary()?.entriesTotal ?? 0);
  readonly totalExits = computed((): number => this.cashFlowSummary()?.exitsTotal ?? 0);

  readonly totalSales = computed(() => {
    const box = this.cashBox();
    if (!box) return 0;
    return (box.cashTotal ?? 0) + (box.cardTotal ?? 0);
  });

  readonly totalInCashBox = computed(() => {
    const box = this.cashBox();
    if (!box) return 0;

    const opening = box.openingBalance ?? 0;
    const cashTotal = box.cashTotal ?? 0;
    const cardTotal = box.cardTotal ?? 0;

    return opening + cashTotal + cardTotal + this.totalEntries() - this.totalExits();
  });

  readonly canCloseShift = computed(() => {
    return this.cashBoxSession.isOpenStatus(this.cashBox()?.status);
  });

  constructor(
    private readonly cashBoxService: CashBoxService,
    private readonly cashBoxDashboardService: CashBoxDashboardService,
    private readonly authService: AuthService,
    private readonly cashBoxSession: CashBoxSessionService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    const user = this.getUserData();
    const fullName = [user?.name, user?.lastName].filter(Boolean).join(" ");
    this.username.set(fullName);

    const userId = this.authService.getUserId();
    if (!userId) {
      this.loading.set(false);
      this.errorMessage.set("No se encontró la sesión del usuario.");
      return;
    }

    this.cashBoxService.GetLatestByUser(userId).subscribe({
      next: (box) => {
        if (!this.cashBoxSession.isOpenStatus(box?.status)) {
          this.loading.set(false);
          this.summary.set(null);
          this.errorMessage.set("No existe corte abierto para mostrar.");
          return;
        }
        this.cashBoxDashboardService.getDashboardSummary(box.id).subscribe({
          next: (summary) => {
            this.summary.set(summary);
            this.loading.set(false);
          },
          error: (error: HttpErrorResponse) => this.handleError(error),
        });
      },
      error: (error: HttpErrorResponse) => this.handleError(error),
    });
  }

  requestCloseShiftAndSession(): void {
    this.closeErrorMessage.set("");
    this.closeSuccessMessage.set("");
    if (!this.canCloseShift()) {
      this.closeErrorMessage.set("No hay un turno abierto para cerrar.");
      return;
    }
    this.showCloseShiftConfirmModal.set(true);
  }

  cancelCloseShiftAndSession(): void {
    if (this.closing()) return;
    this.showCloseShiftConfirmModal.set(false);
  }

  confirmCloseShiftAndSession(): void {
    if (this.closing()) return;
    this.showCloseShiftConfirmModal.set(false);
    this.closeShift();
  }

  private closeShift(): void {
    this.closeErrorMessage.set("");
    this.closeSuccessMessage.set("");

    const box = this.cashBox();
    if (!box?.id) {
      this.closeErrorMessage.set("No hay corte activo para cerrar.");
      return;
    }

    if (!this.canCloseShift()) {
      this.closeErrorMessage.set("El corte ya está cerrado.");
      return;
    }

    this.closing.set(true);
    this.cashBoxService.Update(box.id, { status: 1 }).subscribe({
      next: (updatedBox) => {
        this.cashBoxSession.setFromCashBox(updatedBox);
        const current = this.summary();
        if (current) {
          this.summary.set({
            ...current,
            cashBox: updatedBox,
          });
        }
        this.closeSuccessMessage.set("Corte de turno cerrado.");
        this.closing.set(false);
        this.authService.logout();
        void this.router.navigate(["/login"]);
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
          "No se pudo cerrar el turno.";
        this.closeErrorMessage.set(message);
        this.closing.set(false);
      },
    });
  }

  private handleError(error: HttpErrorResponse): void {
    this.loading.set(false);
    this.summary.set(null);
    this.notFound.set(error.status === 404);
    this.invalidRequest.set(error.status === 400);

    if (error.status === 404) {
      this.errorMessage.set("No existe corte para mostrar.");
      return;
    }

    if (error.status === 400) {
      this.errorMessage.set("El identificador del corte es inválido.");
      return;
    }

    this.errorMessage.set("No se pudo cargar el resumen de corte.");
  }

  private getUserData(): AuthUser | null {
    try {
      const raw = localStorage.getItem("pos.auth.user");
      if (!raw) return null;
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  }

  protected readonly Number = Number;
}
