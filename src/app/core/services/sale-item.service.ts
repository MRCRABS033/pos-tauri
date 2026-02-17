import { Injectable } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";

import { ENDPOINTS } from "../config/endpoints";
import { SaleItemCreateDto } from "../../features/sales/dtos/sale-item-create.schema";
import { SaleItemResponseDto } from "../../features/sales/dtos/sale-item-response.schema";
import { SaleItemUpdateDto } from "../../features/sales/dtos/sale-item-update.schema";

@Injectable({ providedIn: "root" })
export class SaleItemService {
  constructor(private http: HttpClient) {}

  List(params?: {
    saleId?: string;
    productId?: string;
    page?: number;
    pageSize?: number;
  }): Observable<SaleItemResponseDto[]> {
    let query = new HttpParams()
      .set("page", String(params?.page ?? 1))
      .set("pageSize", String(params?.pageSize ?? 50));

    if (params?.saleId) {
      query = query.set("saleId", params.saleId);
    }
    if (params?.productId) {
      query = query.set("productId", params.productId);
    }

    return this.http.get<SaleItemResponseDto[]>(ENDPOINTS.SALE_ITEMS, { params: query });
  }

  GetById(id: string): Observable<SaleItemResponseDto> {
    return this.http.get<SaleItemResponseDto>(`${ENDPOINTS.SALE_ITEMS}/${id}`);
  }

  Create(saleId: string, dto: SaleItemCreateDto): Observable<SaleItemResponseDto> {
    return this.http.post<SaleItemResponseDto>(ENDPOINTS.SALE_ITEMS, dto, {
      params: { saleId },
    });
  }

  Update(id: string, dto: SaleItemUpdateDto): Observable<SaleItemResponseDto> {
    return this.http.put<SaleItemResponseDto>(`${ENDPOINTS.SALE_ITEMS}/${id}`, dto);
  }

  Remove(id: string): Observable<void> {
    return this.http.delete<void>(`${ENDPOINTS.SALE_ITEMS}/${id}`);
  }
}
