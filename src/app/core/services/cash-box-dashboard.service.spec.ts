import { TestBed } from "@angular/core/testing";
import { HttpClientTestingModule, HttpTestingController } from "@angular/common/http/testing";

import { CashBoxDashboardService } from "./cash-box-dashboard.service";
import { CashBoxService } from "./cash-box.service";
import { CashFlowService } from "./cash-flow.service";
import { ReportsService } from "./reports.service";
import { ENDPOINTS } from "../config/endpoints";
import { CashBoxDto } from "../../features/cash-reconciliation/dtos/cash-box.schema";
import { CashFlowSummaryDto } from "../../features/cash-flows/dtos/cash-flow-summary.schema";
import { CashFlowResponseDto } from "../../features/cash-flows/dtos/cash-flow-response.schema";

describe("CashBoxDashboardService", () => {
  let service: CashBoxDashboardService;
  let httpMock: HttpTestingController;

  const cashBox: CashBoxDto = {
    id: "cb1",
    userId: "u1",
    status: "Open",
    createdAt: "2026-02-14T10:00:00Z",
    updatedAt: "2026-02-14T11:00:00Z",
    openingBalance: 100,
    cashTotal: 300,
    cardTotal: 200,
    expectedBalance: 500,
    actualBalance: 490,
    ticketsCount: 3,
  };

  const cashFlowSummary: CashFlowSummaryDto = {
    cashBoxId: "cb1",
    entriesCount: 1,
    exitsCount: 1,
    entriesTotal: 50,
    exitsTotal: 20,
    total: 30,
  };

  const flows: CashFlowResponseDto[] = [
    {
      id: "11111111-1111-1111-1111-111111111111",
      motive: "Entrada",
      amount: 50,
      type: 1,
      userId: "22222222-2222-2222-2222-222222222222",
      cashBoxId: "cb1",
      createdAt: "2026-02-14T10:10:00Z",
      updatedAt: "2026-02-14T10:10:00Z",
    },
    {
      id: "33333333-3333-3333-3333-333333333333",
      motive: "Salida",
      amount: 20,
      type: 2,
      userId: "22222222-2222-2222-2222-222222222222",
      cashBoxId: "cb1",
      createdAt: "2026-02-14T10:20:00Z",
      updatedAt: "2026-02-14T10:20:00Z",
    },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CashBoxDashboardService, CashBoxService, CashFlowService, ReportsService],
    });

    service = TestBed.inject(CashBoxDashboardService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it("uses unified dashboard endpoint when available", () => {
    service.getDashboardSummary("cb1").subscribe((result) => {
      expect(result.cashBox.id).toBe("cb1");
      expect(result.entries.length).toBe(1);
      expect(result.exits.length).toBe(1);
      expect(result.salesByDepartment[0].departmentName).toBe("Abarrotes");
    });

    const req = httpMock.expectOne(`${ENDPOINTS.CASH_BOXES}/cb1/dashboard-summary`);
    expect(req.request.method).toBe("GET");
    req.flush({
      cashBox,
      cashFlowSummary,
      entries: [flows[0]],
      exits: [flows[1]],
      salesByDepartment: [
        {
          departmentId: null,
          departmentName: "Abarrotes",
          totalSales: 500,
          itemsCount: 5,
        },
      ],
    });
  });

  it("falls back to multi-endpoint strategy and splits entries/exits", () => {
    service.getDashboardSummary("cb1").subscribe((result) => {
      expect(result.entries.length).toBe(1);
      expect(result.exits.length).toBe(1);
      expect(result.entries[0].type).toBe(1);
      expect(result.exits[0].type).toBe(2);
      expect(result.salesByDepartment.length).toBe(1);
    });

    const unifiedReq = httpMock.expectOne(`${ENDPOINTS.CASH_BOXES}/cb1/dashboard-summary`);
    unifiedReq.flush({}, { status: 404, statusText: "Not Found" });

    const cashBoxReq = httpMock.expectOne(`${ENDPOINTS.CASH_BOXES}/cb1`);
    expect(cashBoxReq.request.method).toBe("GET");
    cashBoxReq.flush(cashBox);

    const summaryReq = httpMock.expectOne((request) =>
      request.url === `${ENDPOINTS.CASH_FLOWS}/summary` && request.params.get("cashBoxId") === "cb1"
    );
    summaryReq.flush(cashFlowSummary);

    const flowsReq = httpMock.expectOne((request) =>
      request.url === ENDPOINTS.CASH_FLOWS && request.params.get("cashBoxId") === "cb1"
    );
    flowsReq.flush(flows);

    const deptReq = httpMock.expectOne(`${ENDPOINTS.REPORTS}/cashboxes/cb1/sales-by-department`);
    deptReq.flush([
      {
        departmentId: null,
        departmentName: "Sin categoría",
        totalSales: 10,
        itemsCount: 1,
      },
    ]);
  });

  it("returns empty arrays on unified success with empty data", () => {
    service.getDashboardSummary("cb1").subscribe((result) => {
      expect(result.entries).toEqual([]);
      expect(result.exits).toEqual([]);
      expect(result.salesByDepartment.length).toBe(1);
      expect(result.salesByDepartment[0].departmentName).toBe("Abarrotes");
    });

    const req = httpMock.expectOne(`${ENDPOINTS.CASH_BOXES}/cb1/dashboard-summary`);
    req.flush({
      cashBox,
      cashFlowSummary,
      entries: [],
      exits: [],
      salesByDepartment: [],
    });

    const deptReq = httpMock.expectOne(`${ENDPOINTS.REPORTS}/cashboxes/cb1/sales-by-department`);
    deptReq.flush([
      {
        departmentId: null,
        departmentName: "Abarrotes",
        totalSales: 120,
        itemsCount: 2,
      },
    ]);
  });

  it("propagates 400 from unified endpoint", () => {
    let status = 0;
    service.getDashboardSummary("bad-id").subscribe({
      next: () => fail("should fail"),
      error: (error) => {
        status = error.status;
      },
    });

    const req = httpMock.expectOne(`${ENDPOINTS.CASH_BOXES}/bad-id/dashboard-summary`);
    req.flush({}, { status: 400, statusText: "Bad Request" });

    expect(status).toBe(400);
  });
});
