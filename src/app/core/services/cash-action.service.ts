import { Injectable } from "@angular/core";
import { BehaviorSubject } from "rxjs";

export type CashActionType = "cash-in" | "cash-out";

@Injectable({ providedIn: "root" })
export class CashActionService {
  private readonly action$ = new BehaviorSubject<CashActionType | null>(null);

  get current$() {
    return this.action$.asObservable();
  }

  request(action: CashActionType): void {
    this.action$.next(action);
  }

  clear(): void {
    this.action$.next(null);
  }
}
