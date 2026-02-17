import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";

import { ENDPOINTS } from "../config/endpoints";
import { SalesByDepartmentDto } from "../../features/cash-reconciliation/dtos/sales-by-department.schema";

@Injectable({ providedIn: "root" })
export class ReportsService {
  private readonly url = ENDPOINTS.REPORTS;

  constructor(private http: HttpClient) {}

  getSalesByDepartmentByCashBox(cashBoxId: string): Observable<SalesByDepartmentDto[]> {
    return this.http.get<SalesByDepartmentDto[]>(`${this.url}/cashboxes/${cashBoxId}/sales-by-department`);
  }
}
