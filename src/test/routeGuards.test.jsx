import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, useLocation } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import App from "../App.jsx";

vi.mock("../auth/AuthContext.jsx", () => ({
  useAuth: vi.fn(),
}));

import { useAuth } from "../auth/AuthContext.jsx";

function CurrentPath() {
  const location = useLocation();
  return <output aria-label="current path">{location.pathname}</output>;
}

function renderAt(path, user) {
  useAuth.mockReturnValue({ user, loading: false });
  return render(
    <MemoryRouter initialEntries={[path]}>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <App />
      </QueryClientProvider>
      <CurrentPath />
    </MemoryRouter>
  );
}

describe("role route guards", () => {
  it("sends an unauthenticated visitor from an admin route to login", async () => {
    renderAt("/admin/home", null);
    expect(await screen.findByLabelText("current path")).toHaveTextContent("/login");
    expect(screen.getByRole("heading", { name: "Sign in to your account" })).toBeInTheDocument();
  });

  it("sends a customer away from admin routes to the customer portal", async () => {
    renderAt("/admin/home", { role: "Customer" });
    expect(await screen.findByLabelText("current path")).toHaveTextContent("/customer/redeem");
    expect(screen.getByRole("heading", { name: "Redeem a coupon" })).toBeInTheDocument();
  });

  it("sends an admin away from customer routes to the admin portal", async () => {
    renderAt("/customer/redeem", { role: "Admin" });
    expect(await screen.findByLabelText("current path")).toHaveTextContent("/admin/home");
  });
});
