import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";

import { ENDPOINTS } from "../config/endpoints";
import { CrudHttpService } from "./CrudHttpService";
import { CategoryCreateDto } from "../../features/categories/dtos/category-create.schema";
import { CategoryResponseDto } from "../../features/categories/dtos/category-response.schema";
import { CategoryUpdateDto } from "../../features/categories/dtos/category-update.schema";

@Injectable({ providedIn: "root" })
export class CategoryService extends CrudHttpService<
  CategoryResponseDto,
  string,
  CategoryCreateDto,
  CategoryUpdateDto
> {
  protected readonly url = ENDPOINTS.CATEGORIES;

  constructor(http: HttpClient) {
    super(http);
  }

  SearchByName(name: string, page = 1, pageSize = 50): Observable<CategoryResponseDto[]> {
    return this.GetAll({ name, page, pageSize });
  }
}
