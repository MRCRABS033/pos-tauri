import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";

import { ENDPOINTS } from "../config/endpoints";
import { CrudHttpService } from "./CrudHttpService";
import { CashFlowCreateDto } from "../../features/cash-flows/dtos/cash-flow-create.schema";
import { CashFlowResponseDto } from "../../features/cash-flows/dtos/cash-flow-response.schema";
import { CashFlowUpdateDto } from "../../features/cash-flows/dtos/cash-flow-update.schema";
import { CashFlowSummaryDto } from "../../features/cash-flows/dtos/cash-flow-summary.schema";

@Injectable({ providedIn: "root" })
export class CashFlowService extends CrudHttpService<
  CashFlowResponseDto,
  string,
  CashFlowCreateDto,
  CashFlowUpdateDto
> {
  protected readonly url = ENDPOINTS.CASH_FLOWS;

  constructor(http: HttpClient) {
    super(http);
  }

  ListByUser(userId: string, page = 1, pageSize = 50): Observable<CashFlowResponseDto[]> {
    return this.GetAll({ userId, page, pageSize });
  }

  ListByDateRange(startDate: string, endDate: string, page = 1, pageSize = 50): Observable<CashFlowResponseDto[]> {
    return this.GetAll({ startDate, endDate, page, pageSize });
  }

  ListByCashBox(cashBoxId: string, page = 1, pageSize = 1000): Observable<CashFlowResponseDto[]> {
    return this.GetAll({ cashBoxId, page, pageSize });
  }

  SummaryByCashBox(cashBoxId: string): Observable<CashFlowSummaryDto> {
    return this.http.get<CashFlowSummaryDto>(`${this.url}/summary`, {
      params: { cashBoxId },
    });
  }
}
