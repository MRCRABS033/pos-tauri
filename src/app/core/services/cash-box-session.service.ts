import { Injectable } from "@angular/core";
import { HttpErrorResponse } from "@angular/common/http";
import { BehaviorSubject, Observable, of, tap } from "rxjs";
import { catchError, map } from "rxjs/operators";

import { AuthService } from "./auth.service";
import { CashBoxService } from "./cash-box.service";
import { CashBoxDto, CashBoxStatus } from "../../features/cash-reconciliation/dtos/cash-box.schema";

@Injectable({ providedIn: "root" })
export class CashBoxSessionService {
  private readonly hasOpenCashBoxSubject = new BehaviorSubject(false);
  readonly hasOpenCashBox$ = this.hasOpenCashBoxSubject.asObservable();

  constructor(
    private readonly auth: AuthService,
    private readonly cashBoxService: CashBoxService
  ) {}

  isOpenStatus(status?: CashBoxStatus | null): boolean {
    if (status === "Open") return true;
    if (status === "Closed") return false;
    return Number(status) === 0;
  }

  hasOpenCashBoxSnapshot(): boolean {
    return this.hasOpenCashBoxSubject.value;
  }

  setFromCashBox(cashBox: CashBoxDto | null): void {
    const open = this.isOpenStatus(cashBox?.status);
    this.hasOpenCashBoxSubject.next(open);
    this.cashBoxService.setCurrentCashBox(open ? cashBox : null);
  }

  refreshFromServer(): Observable<CashBoxDto | null> {
    const userId = this.auth.getUserId();
    if (!this.auth.isAuthenticated() || !userId) {
      this.setFromCashBox(null);
      return of(null);
    }

    return this.cashBoxService.GetLatestByUser(userId).pipe(
      map((cashBox) => (this.isOpenStatus(cashBox?.status) ? cashBox : null)),
      tap((cashBox) => this.setFromCashBox(cashBox)),
      catchError((error: HttpErrorResponse) => {
        if (error.status !== 401 && error.status !== 403) {
          this.setFromCashBox(null);
        }
        return of(null);
      })
    );
  }
}
