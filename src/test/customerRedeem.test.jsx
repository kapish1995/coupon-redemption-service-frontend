import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { CustomerRedeem } from "../pages/CustomerRedeem.jsx";
import { Alert } from "../components/Common.jsx";
import { getErrorMessage } from "../api/client.js";

function renderRedeem() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter><CustomerRedeem /></MemoryRouter>
    </QueryClientProvider>
  );
}

describe("customer redemption form", () => {
  it("shows required field validation and does not submit invalid values", async () => {
    const user = userEvent.setup();
    renderRedeem();

    await user.click(screen.getByRole("button", { name: /check & redeem/i }));

    expect(await screen.findByText("Coupon code is required")).toBeInTheDocument();
    expect(screen.getByText("Order reference is required")).toBeInTheDocument();
  });

  it("renders a readable message for an API error", () => {
    const apiError = {
      response: { data: { error: { message: "Coupon has expired" } } },
    };
    render(<Alert>{getErrorMessage(apiError)}</Alert>);

    expect(screen.getByText("Coupon has expired")).toBeInTheDocument();
  });
});
