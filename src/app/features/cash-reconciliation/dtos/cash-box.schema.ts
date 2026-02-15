export type CashBoxStatus = "Open" | "Closed" | number;

export type CashBoxDto = {
  id: string;
  userId: string;
  status: CashBoxStatus;
  createdAt: string;
  updatedAt: string;
  openingBalance: number;
  cashTotal: number;
  cardTotal: number;
  expectedBalance: number;
  expectatedBalance?: number;
  actualBalance: number;
  ticketsCount: number;
};

export type CashBoxCreateDto = {
  status: CashBoxStatus;
  openingBalance: number;
  cashTotal: number;
  cardTotal: number;
  expectedBalance: number;
  expectatedBalance?: number;
  actualBalance: number;
  ticketsCount: number;
};

export type CashBoxUpdateDto = Partial<CashBoxCreateDto>;
