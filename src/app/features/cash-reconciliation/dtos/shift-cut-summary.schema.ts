export type ShiftCutUserSummaryDto = {
  userId: string;
  userName: string;
  totalActivities: number;
  productsCreated: number;
  productsUpdated: number;
  inventoryAddedTotal: number;
  inventoryRemovedTotal: number;
  cashEntriesTotal: number;
  cashExitsTotal: number;
};

export type ShiftCutSummaryDto = {
  cashBoxId: string;
  ownerUserId: string;
  status: string | number;
  startedAt: string;
  updatedAt: string;
  openingBalance: number;
  cashTotal: number;
  cardTotal: number;
  expectedBalance: number;
  actualBalance: number;
  ticketsCount: number;
  users: ShiftCutUserSummaryDto[];
};
