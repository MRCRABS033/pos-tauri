export type UserActivityType =
  | "ProductCreated"
  | "ProductUpdated"
  | "InventoryAdded"
  | "InventoryRemoved"
  | "CashEntry"
  | "CashExit"
  | "CashFlowUpdated"
  | "ShiftClosed"
  | string;

export type EmployeeShiftActivityDto = {
  id: string;
  userId: string;
  cashBoxId: string;
  productId: string | null;
  activityType: UserActivityType;
  quantityDelta: number | null;
  amount: number | null;
  description: string | null;
  createdAt: string;
};

export type EmployeeShiftSummaryDto = {
  cashBoxId: string;
  userId: string;
  totalActivities: number;
  productsCreated: number;
  productsUpdated: number;
  inventoryAddedTotal: number;
  inventoryRemovedTotal: number;
  cashEntriesCount: number;
  cashExitsCount: number;
  cashEntriesTotal: number;
  cashExitsTotal: number;
  activities: EmployeeShiftActivityDto[];
};
