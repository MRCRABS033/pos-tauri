import { HttpErrorResponse } from "@angular/common/http";

import { parseProblemDetails, resolveProblemMessage } from "./problem-details.util";

describe("problem-details util", () => {
  it("parses object problem details", () => {
    const error = new HttpErrorResponse({
      status: 409,
      error: { status: 409, title: "Conflict", detail: "Stock insuficiente" },
    });

    const parsed = parseProblemDetails(error);
    expect(parsed.detail).toBe("Stock insuficiente");
  });

  it("resolves fallback message by status", () => {
    const error = new HttpErrorResponse({
      status: 404,
      statusText: "Not Found",
      error: {},
    });

    expect(resolveProblemMessage(error)).toBe("No encontrado.");
  });
});
