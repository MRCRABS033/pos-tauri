import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";

import { ENDPOINTS } from "../config/endpoints";
import { CrudHttpService } from "./CrudHttpService";
import { SaleCreateDto } from "../../features/sales/dtos/sale-create.schema";
import { SaleResponseDto } from "../../features/sales/dtos/sale-response.schema";
import { SaleUpdateDto } from "../../features/sales/dtos/sale-update.schema";

@Injectable({ providedIn: "root" })
export class SaleService extends CrudHttpService<
  SaleResponseDto,
  string,
  SaleCreateDto,
  SaleUpdateDto
> {
  protected readonly url = ENDPOINTS.SALES;

  constructor(http: HttpClient) {
    super(http);
  }

  ListByUser(userId: string, page = 1, pageSize = 50): Observable<SaleResponseDto[]> {
    return this.GetAll({ userId, page, pageSize });
  }

  ListByDateRange(startDate: string, endDate: string, page = 1, pageSize = 50): Observable<SaleResponseDto[]> {
    return this.GetAll({ startDate, endDate, page, pageSize });
  }

  ListByCashBox(cashBoxId: string, page = 1, pageSize = 50): Observable<SaleResponseDto[]> {
    return this.GetAll({ cashBoxId, page, pageSize });
  }
}
