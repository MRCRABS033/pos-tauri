export type ReturnItemCreateDto = {
  saleItemId: string;
  quantity: number;
};

export type ReturnCreateDto = {
  items: ReturnItemCreateDto[];
  reason: string;
};

export type ReturnItemResponseDto = {
  id: string;
  returnId: string;
  saleItemId: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
};

export type ReturnResponseDto = {
  id: string;
  saleId: string;
  userId: string;
  createdAt: string;
  reason: string;
  total: number;
  paymentType: "Cash" | "Card";
  items: ReturnItemResponseDto[];
};

export type ReturnSummaryDto = {
  cashBoxId: string;
  returnsCount: number;
  cashTotal: number;
  cardTotal: number;
  total: number;
};
