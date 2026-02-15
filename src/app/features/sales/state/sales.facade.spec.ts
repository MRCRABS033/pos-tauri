import { TestBed } from "@angular/core/testing";

import { SalesFacade } from "./sales.facade";
import { ProductResponseDto } from "../../product/dtos/product-response.schema";

describe("SalesFacade", () => {
  let facade: SalesFacade;

  const product = (stock: number): ProductResponseDto => ({
    id: "p1",
    name: "Producto",
    sku: "SKU-1",
    priceCost: 10,
    priceSell: 20,
    stock,
    isActive: true,
    isAvailable: true,
    category: null,
    createdAt: "2026-02-08T00:00:00Z",
    updatedAt: "2026-02-08T00:00:00Z",
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SalesFacade],
    });
    facade = TestBed.inject(SalesFacade);
  });

  it("adds product and computes total", () => {
    const result = facade.addProduct(product(5));
    expect(result.ok).toBeTrue();
    expect(facade.productList().length).toBe(1);
    expect(facade.total()).toBe(20);
  });

  it("prevents quantity overflow by stock", () => {
    facade.setTicket([{ item: product(1), quantity: 1 }]);
    const result = facade.updateQuantity({ sku: "SKU-1", delta: 1 });
    expect(result.ok).toBeFalse();
    expect(facade.productList()[0].quantity).toBe(1);
  });
});
