import { TestBed } from "@angular/core/testing";
import { HttpClientTestingModule, HttpTestingController } from "@angular/common/http/testing";

import { CashBoxService } from "./cash-box.service";
import { ENDPOINTS } from "../config/endpoints";
import { ShiftCutSummaryDto } from "../../features/cash-reconciliation/dtos/shift-cut-summary.schema";
import { EmployeeShiftSummaryDto } from "../../features/cash-reconciliation/dtos/employee-shift-summary.schema";

describe("CashBoxService", () => {
  let service: CashBoxService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CashBoxService],
    });
    service = TestBed.inject(CashBoxService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it("calls shift cut summary endpoint", () => {
    const response: ShiftCutSummaryDto = {
      cashBoxId: "cb1",
      ownerUserId: "owner1",
      status: "Open",
      startedAt: "2026-02-08T10:00:00Z",
      updatedAt: "2026-02-08T11:00:00Z",
      openingBalance: 100,
      cashTotal: 300,
      cardTotal: 200,
      expectedBalance: 400,
      actualBalance: 390,
      ticketsCount: 8,
      users: [],
    };

    service.getShiftCutSummary("cb1").subscribe((dto) => {
      expect(dto.cashBoxId).toBe("cb1");
      expect(dto.ownerUserId).toBe("owner1");
    });

    const req = httpMock.expectOne(`${ENDPOINTS.CASH_BOXES}/cb1/summary`);
    expect(req.request.method).toBe("GET");
    req.flush(response);
  });

  it("calls employee shift summary endpoint", () => {
    const response: EmployeeShiftSummaryDto = {
      cashBoxId: "cb1",
      userId: "u1",
      totalActivities: 1,
      productsCreated: 0,
      productsUpdated: 1,
      inventoryAddedTotal: 0,
      inventoryRemovedTotal: 0,
      cashEntriesCount: 0,
      cashExitsCount: 0,
      cashEntriesTotal: 0,
      cashExitsTotal: 0,
      activities: [],
    };

    service.getEmployeeShiftSummary("cb1", "u1").subscribe((dto) => {
      expect(dto.userId).toBe("u1");
      expect(dto.totalActivities).toBe(1);
    });

    const req = httpMock.expectOne(`${ENDPOINTS.CASH_BOXES}/cb1/employees/u1/summary`);
    expect(req.request.method).toBe("GET");
    req.flush(response);
  });

  it("propagates backend error on employee summary", () => {
    let status = 0;
    service.getEmployeeShiftSummary("cb1", "u2").subscribe({
      next: () => fail("should fail"),
      error: (error) => {
        status = error.status;
      },
    });

    const req = httpMock.expectOne(`${ENDPOINTS.CASH_BOXES}/cb1/employees/u2/summary`);
    req.flush({ detail: "forbidden" }, { status: 403, statusText: "Forbidden" });
    expect(status).toBe(403);
  });
});
