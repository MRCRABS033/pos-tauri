import { Injectable } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { BehaviorSubject, map, Observable, tap } from "rxjs";

import { ENDPOINTS } from "../config/endpoints";
import { CrudHttpService } from "./CrudHttpService";
import {
  CashBoxCreateDto,
  CashBoxDto,
  CashBoxUpdateDto,
} from "../../features/cash-reconciliation/dtos/cash-box.schema";
import { EmployeeShiftSummaryDto } from "../../features/cash-reconciliation/dtos/employee-shift-summary.schema";
import { ShiftCutSummaryDto } from "../../features/cash-reconciliation/dtos/shift-cut-summary.schema";

@Injectable({ providedIn: "root" })
export class CashBoxService extends CrudHttpService<
  CashBoxDto,
  string,
  CashBoxCreateDto,
  CashBoxUpdateDto
> {
  protected readonly url = ENDPOINTS.CASH_BOXES;
  private readonly currentCashBoxSubject = new BehaviorSubject<CashBoxDto | null>(null);
  readonly currentCashBox$ = this.currentCashBoxSubject.asObservable();

  constructor(http: HttpClient) {
    super(http);
  }

  override GetAll(params?: Record<string, string | number | boolean | null | undefined>): Observable<CashBoxDto[]> {
    return super.GetAll(params).pipe(map((items) => (items ?? []).map((item) => this.normalize(item))));
  }

  override GetById(id: string): Observable<CashBoxDto> {
    return super.GetById(id).pipe(map((item) => this.normalize(item)));
  }

  override Create(createDto: CashBoxCreateDto): Observable<CashBoxDto> {
    const payload = this.normalizeCreatePayload(createDto);
    return super.Create(payload).pipe(
      map((item) => this.normalize(item))
    );
  }

  override Update(id: string, updateDto: CashBoxUpdateDto): Observable<CashBoxDto> {
    const payload = this.normalizeUpdatePayload(updateDto);
    return super.Update(id, payload).pipe(
      map((item) => this.normalize(item)),
      tap((item) => this.setCurrentCashBox(item))
    );
  }

  GetLatestByUser(userId: string): Observable<CashBoxDto> {
    return this.http.get<CashBoxDto>(`${this.url}/latest`, {
      params: new HttpParams().set("userId", userId),
    }).pipe(
      map((item) => this.normalize(item)),
      tap((item) => this.setCurrentCashBox(item))
    );
  }

  setCurrentCashBox(cashBox: CashBoxDto | null): void {
    this.currentCashBoxSubject.next(cashBox);
  }

  GetByUser(userId: string, page = 1, pageSize = 50): Observable<CashBoxDto[]> {
    return this.http.get<CashBoxDto[]>(this.url, {
      params: new HttpParams()
        .set("userId", userId)
        .set("page", String(page))
        .set("pageSize", String(pageSize)),
    }).pipe(map((items) => (items ?? []).map((item) => this.normalize(item))));
  }

  GetByDate(date: string, page = 1, pageSize = 50): Observable<CashBoxDto[]> {
    return this.http.get<CashBoxDto[]>(`${this.url}/by-date`, {
      params: new HttpParams()
        .set("date", date)
        .set("page", String(page))
        .set("pageSize", String(pageSize)),
    }).pipe(map((items) => (items ?? []).map((item) => this.normalize(item))));
  }

  getEmployeeShiftSummary(cashBoxId: string, userId: string): Observable<EmployeeShiftSummaryDto> {
    return this.http
      .get<EmployeeShiftSummaryDto>(`${this.url}/${cashBoxId}/employees/${userId}/summary`)
      .pipe(map((summary) => this.normalizeEmployeeShiftSummary(summary)));
  }

  getShiftCutSummary(cashBoxId: string): Observable<ShiftCutSummaryDto> {
    return this.http
      .get<ShiftCutSummaryDto>(`${this.url}/${cashBoxId}/summary`)
      .pipe(map((summary) => this.normalizeShiftCutSummary(summary)));
  }

  private normalize(cashBox: CashBoxDto): CashBoxDto {
    const expectedBalance = Number(
      cashBox.expectedBalance ?? cashBox.expectatedBalance ?? 0
    );
    return {
      ...cashBox,
      expectedBalance,
      expectatedBalance: expectedBalance,
    };
  }

  private normalizeCreatePayload(dto: CashBoxCreateDto): CashBoxCreateDto {
    const expectedBalance = Number(dto.expectedBalance ?? dto.expectatedBalance ?? 0);
    return {
      ...dto,
      expectedBalance,
      expectatedBalance: expectedBalance,
    };
  }

  private normalizeUpdatePayload(dto: CashBoxUpdateDto): CashBoxUpdateDto {
    if (dto.expectedBalance == null && dto.expectatedBalance == null) {
      return dto;
    }
    const expectedBalance = Number(dto.expectedBalance ?? dto.expectatedBalance ?? 0);
    return {
      ...dto,
      expectedBalance,
      expectatedBalance: expectedBalance,
    };
  }

  private normalizeEmployeeShiftSummary(summary: EmployeeShiftSummaryDto): EmployeeShiftSummaryDto {
    return {
      ...summary,
      totalActivities: Number(summary.totalActivities ?? 0),
      productsCreated: Number(summary.productsCreated ?? 0),
      productsUpdated: Number(summary.productsUpdated ?? 0),
      inventoryAddedTotal: Number(summary.inventoryAddedTotal ?? 0),
      inventoryRemovedTotal: Number(summary.inventoryRemovedTotal ?? 0),
      cashEntriesCount: Number(summary.cashEntriesCount ?? 0),
      cashExitsCount: Number(summary.cashExitsCount ?? 0),
      cashEntriesTotal: Number(summary.cashEntriesTotal ?? 0),
      cashExitsTotal: Number(summary.cashExitsTotal ?? 0),
      activities: Array.isArray(summary.activities) ? summary.activities : [],
    };
  }

  private normalizeShiftCutSummary(summary: ShiftCutSummaryDto): ShiftCutSummaryDto {
    return {
      ...summary,
      openingBalance: Number(summary.openingBalance ?? 0),
      cashTotal: Number(summary.cashTotal ?? 0),
      cardTotal: Number(summary.cardTotal ?? 0),
      expectedBalance: Number(summary.expectedBalance ?? 0),
      actualBalance: Number(summary.actualBalance ?? 0),
      ticketsCount: Number(summary.ticketsCount ?? 0),
      users: Array.isArray(summary.users)
        ? summary.users.map((user) => ({
            ...user,
            totalActivities: Number(user.totalActivities ?? 0),
            productsCreated: Number(user.productsCreated ?? 0),
            productsUpdated: Number(user.productsUpdated ?? 0),
            inventoryAddedTotal: Number(user.inventoryAddedTotal ?? 0),
            inventoryRemovedTotal: Number(user.inventoryRemovedTotal ?? 0),
            cashEntriesTotal: Number(user.cashEntriesTotal ?? 0),
            cashExitsTotal: Number(user.cashExitsTotal ?? 0),
          }))
        : [],
    };
  }
}
