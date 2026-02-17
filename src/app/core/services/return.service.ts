import { Injectable } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";

import { ENDPOINTS } from "../config/endpoints";
import { ReturnCreateDto, ReturnResponseDto, ReturnSummaryDto } from "../../features/returns/dtos/return.schema";

@Injectable({ providedIn: "root" })
export class ReturnService {
  private readonly url = ENDPOINTS.SALES;
  private readonly returnsUrl = ENDPOINTS.RETURNS;

  constructor(private http: HttpClient) {}

  Create(saleId: string, dto: ReturnCreateDto): Observable<ReturnResponseDto> {
    return this.http.post<ReturnResponseDto>(`${this.url}/${saleId}/returns`, dto);
  }

  ListBySaleId(saleId: string, page = 1, pageSize = 50): Observable<ReturnResponseDto[]> {
    return this.http.get<ReturnResponseDto[]>(`${this.url}/${saleId}/returns`, {
      params: new HttpParams()
        .set("page", String(page))
        .set("pageSize", String(pageSize)),
    });
  }

  ListByCashBox(cashBoxId: string, page = 1, pageSize = 50): Observable<ReturnResponseDto[]> {
    return this.http.get<ReturnResponseDto[]>(this.returnsUrl, {
      params: new HttpParams()
        .set("cashBoxId", cashBoxId)
        .set("page", String(page))
        .set("pageSize", String(pageSize)),
    });
  }

  SummaryByCashBox(cashBoxId: string): Observable<ReturnSummaryDto> {
    return this.http.get<ReturnSummaryDto>(`${this.returnsUrl}/summary`, {
      params: { cashBoxId },
    });
  }
}
