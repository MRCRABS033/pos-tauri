import { CashBoxDto } from "./cash-box.schema";
import { CashFlowSummaryDto } from "../../cash-flows/dtos/cash-flow-summary.schema";
import { CashFlowResponseDto } from "../../cash-flows/dtos/cash-flow-response.schema";
import { SalesByDepartmentDto } from "./sales-by-department.schema";

export type CashBoxDashboardSummaryDto = {
  cashBox: CashBoxDto;
  cashFlowSummary: CashFlowSummaryDto;
  entries: CashFlowResponseDto[];
  exits: CashFlowResponseDto[];
  salesByDepartment: SalesByDepartmentDto[];
};
