import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";

import { ENDPOINTS } from "../config/endpoints";
import { CrudHttpService } from "./CrudHttpService";
import { ProductCreateDto } from "../../features/product/dtos/product-create.schema";
import { ProductResponseDto } from "../../features/product/dtos/product-response.schema";
import { ProductUpdateDto } from "../../features/product/dtos/product-update.schema";

@Injectable({ providedIn: "root" })
export class ProductService extends CrudHttpService<
  ProductResponseDto,
  string,
  ProductCreateDto,
  ProductUpdateDto
> {
  protected readonly url = ENDPOINTS.PRODUCTS;

  constructor(http: HttpClient) {
    super(http);
  }

  Search(term: string, page = 1, pageSize = 50): Observable<ProductResponseDto[]> {
    return this.GetAll({ term, page, pageSize });
  }

  GetBySku(sku: string): Observable<ProductResponseDto> {
    return this.http.get<ProductResponseDto>(`${this.url}/sku/${sku}`);
  }
}
