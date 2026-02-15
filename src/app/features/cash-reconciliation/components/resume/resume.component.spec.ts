import { ComponentFixture, TestBed } from "@angular/core/testing";
import { HttpErrorResponse } from "@angular/common/http";
import { of, throwError } from "rxjs";

import { ResumeComponent } from "./resume.component";
import { CashBoxService } from "../../../../core/services/cash-box.service";
import { AuthService } from "../../../../core/services/auth.service";
import { CashBoxDashboardService } from "../../../../core/services/cash-box-dashboard.service";

describe("ResumeComponent", () => {
  let component: ResumeComponent;
  let fixture: ComponentFixture<ResumeComponent>;

  const cashBoxServiceMock = {
    GetLatestByUser: jasmine.createSpy("GetLatestByUser"),
  };

  const authServiceMock = {
    getUserId: jasmine.createSpy("getUserId"),
  };

  const dashboardServiceMock = {
    getDashboardSummary: jasmine.createSpy("getDashboardSummary"),
  };

  beforeEach(async () => {
    cashBoxServiceMock.GetLatestByUser.calls.reset();
    authServiceMock.getUserId.calls.reset();
    dashboardServiceMock.getDashboardSummary.calls.reset();

    await TestBed.configureTestingModule({
      imports: [ResumeComponent],
      providers: [
        { provide: CashBoxService, useValue: cashBoxServiceMock },
        { provide: AuthService, useValue: authServiceMock },
        { provide: CashBoxDashboardService, useValue: dashboardServiceMock },
      ],
    }).compileComponents();

    localStorage.setItem(
      "pos.auth.user",
      JSON.stringify({ userId: "u1", name: "Miguel", lastName: "Ramos" })
    );
  });

  afterEach(() => {
    localStorage.removeItem("pos.auth.user");
  });

  it("renders sales by department from dashboard summary", () => {
    authServiceMock.getUserId.and.returnValue("u1");
    cashBoxServiceMock.GetLatestByUser.and.returnValue(
      of({ id: "cb1", createdAt: "2026-02-14T10:00:00Z", updatedAt: "2026-02-14T11:00:00Z" })
    );
    dashboardServiceMock.getDashboardSummary.and.returnValue(
      of({
        cashBox: {
          id: "cb1",
          userId: "u1",
          status: "Open",
          createdAt: "2026-02-14T10:00:00Z",
          updatedAt: "2026-02-14T11:00:00Z",
          openingBalance: 100,
          cashTotal: 200,
          cardTotal: 50,
          expectedBalance: 350,
          actualBalance: 340,
          ticketsCount: 2,
        },
        cashFlowSummary: {
          cashBoxId: "cb1",
          entriesCount: 1,
          exitsCount: 0,
          entriesTotal: 30,
          exitsTotal: 0,
          total: 30,
        },
        entries: [],
        exits: [],
        salesByDepartment: [
          {
            departmentId: null,
            departmentName: "Abarrotes",
            totalSales: 999,
            itemsCount: 3,
          },
        ],
      })
    );

    fixture = TestBed.createComponent(ResumeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.salesByDepartment().length).toBe(1);
    expect(fixture.nativeElement.textContent).toContain("Abarrotes");
  });

  it("shows friendly message for not found", () => {
    authServiceMock.getUserId.and.returnValue("u1");
    cashBoxServiceMock.GetLatestByUser.and.returnValue(
      of({ id: "cb1", createdAt: "2026-02-14T10:00:00Z", updatedAt: "2026-02-14T11:00:00Z" })
    );
    dashboardServiceMock.getDashboardSummary.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 404, statusText: "Not Found" }))
    );

    fixture = TestBed.createComponent(ResumeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.notFound()).toBeTrue();
    expect(fixture.nativeElement.textContent).toContain("No existe corte");
  });

  it("renders empty-state messages when dashboard has no lists", () => {
    authServiceMock.getUserId.and.returnValue("u1");
    cashBoxServiceMock.GetLatestByUser.and.returnValue(
      of({ id: "cb1", createdAt: "2026-02-14T10:00:00Z", updatedAt: "2026-02-14T11:00:00Z" })
    );
    dashboardServiceMock.getDashboardSummary.and.returnValue(
      of({
        cashBox: {
          id: "cb1",
          userId: "u1",
          status: "Open",
          createdAt: "2026-02-14T10:00:00Z",
          updatedAt: "2026-02-14T11:00:00Z",
          openingBalance: 100,
          cashTotal: 0,
          cardTotal: 0,
          expectedBalance: 100,
          actualBalance: 100,
          ticketsCount: 0,
        },
        cashFlowSummary: {
          cashBoxId: "cb1",
          entriesCount: 0,
          exitsCount: 0,
          entriesTotal: 0,
          exitsTotal: 0,
          total: 0,
        },
        entries: [],
        exits: [],
        salesByDepartment: [],
      })
    );

    fixture = TestBed.createComponent(ResumeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain("No hay entradas de efectivo.");
    expect(fixture.nativeElement.textContent).toContain("No hay salidas de efectivo.");
    expect(fixture.nativeElement.textContent).toContain("No hay ventas por departamento.");
  });
});
