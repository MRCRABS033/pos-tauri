import { Injectable } from "@angular/core";
import { HttpErrorResponse } from "@angular/common/http";
import { catchError, forkJoin, map, Observable, of, throwError } from "rxjs";

import { ENDPOINTS } from "../config/endpoints";
import { CashBoxService } from "./cash-box.service";
import { CashFlowService } from "./cash-flow.service";
import { ReportsService } from "./reports.service";
import { CashBoxDashboardSummaryDto } from "../../features/cash-reconciliation/dtos/cash-box-dashboard-summary.schema";
import { CashFlowResponseDto } from "../../features/cash-flows/dtos/cash-flow-response.schema";

@Injectable({ providedIn: "root" })
export class CashBoxDashboardService {
  constructor(
    private readonly cashBoxService: CashBoxService,
    private readonly cashFlowService: CashFlowService,
    private readonly reportsService: ReportsService
  ) {}

  getDashboardSummary(cashBoxId: string): Observable<CashBoxDashboardSummaryDto> {
    return this.getDashboardSummaryFallback(cashBoxId);
  }

  private getDashboardSummaryFallback(cashBoxId: string): Observable<CashBoxDashboardSummaryDto> {
    return forkJoin({
      cashBox: this.cashBoxService.GetById(cashBoxId),
      cashFlowSummary: this.cashFlowService.SummaryByCashBox(cashBoxId),
      cashFlows: this.cashFlowService.ListByCashBox(cashBoxId),
      salesByDepartment: this.reportsService
        .getSalesByDepartmentByCashBox(cashBoxId)
        .pipe(catchError((error: HttpErrorResponse) => (error.status === 404 ? of([]) : throwError(() => error)))),
    }).pipe(
      map(({ cashBox, cashFlowSummary, cashFlows, salesByDepartment }) => {
        const entries = (cashFlows ?? []).filter((flow) => flow.type === 1);
        const exits = (cashFlows ?? []).filter((flow) => flow.type === 2);

        return this.normalizeSummary({
          cashBox,
          cashFlowSummary,
          entries,
          exits,
          salesByDepartment,
        });
      })
    );
  }

  private normalizeSummary(summary: CashBoxDashboardSummaryDto): CashBoxDashboardSummaryDto {
    return {
      ...summary,
      entries: this.normalizeFlowArray(summary.entries),
      exits: this.normalizeFlowArray(summary.exits),
      salesByDepartment: Array.isArray(summary.salesByDepartment)
        ? summary.salesByDepartment.map((row) => {
            const departmentId = row.departmentId ?? null;
            const departmentName = row.departmentName || "Sin categoría";
            const totalSales = Number(row.totalSales ?? 0);
            const itemsCount = Number(row.itemsCount ?? 0);
            return { departmentId, departmentName, totalSales, itemsCount };
          })
        : [],
      cashFlowSummary: {
        ...summary.cashFlowSummary,
        entriesCount: Number(summary.cashFlowSummary?.entriesCount ?? 0),
        exitsCount: Number(summary.cashFlowSummary?.exitsCount ?? 0),
        entriesTotal: Number(summary.cashFlowSummary?.entriesTotal ?? 0),
        exitsTotal: Number(summary.cashFlowSummary?.exitsTotal ?? 0),
        total: Number(summary.cashFlowSummary?.total ?? 0),
      },
    };
  }

  private normalizeFlowArray(flows: CashFlowResponseDto[] | null | undefined): CashFlowResponseDto[] {
    if (!Array.isArray(flows)) {
      return [];
    }
    return flows.map((flow) => ({
      ...flow,
      amount: Number(flow.amount ?? 0),
      type: flow.type,
    }));
  }
}
