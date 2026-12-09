import { beforeEach, describe, expect, it } from "vitest";
import { useAccount } from "./account";
import { useAuth } from "./auth";

beforeEach(() => {
  useAuth.setState({ user: null });
  localStorage.clear();
});

describe("auth store", () => {
  it("logs in, updates and logs out", () => {
    useAuth.getState().login("ada@x.com");
    expect(useAuth.getState().user?.name).toBe("ada");
    useAuth.getState().update({ phone: "5551234567" });
    expect(useAuth.getState().user?.phone).toBe("5551234567");
    useAuth.getState().logout();
    expect(useAuth.getState().user).toBeNull();
  });
  it("persists the user to localStorage", () => {
    useAuth.getState().signup("Ada", "ada@x.com");
    expect(localStorage.getItem("cybers-auth")).toContain("ada@x.com");
  });
});

describe("account store", () => {
  it("keeps one default address and updates order status", () => {
    const a = { fullName: "A", phone: "1", city: "c", district: "d", line: "l", postalCode: "1" };
    useAccount.getState().saveAddress(a);
    useAccount.getState().saveAddress({ ...a, isDefault: true });
    expect(useAccount.getState().addresses.filter((x) => x.isDefault)).toHaveLength(1);
    useAccount.getState().setOrderStatus("o1", "delivered");
    expect(useAccount.getState().orders.find((o) => o.id === "o1")?.status).toBe("delivered");
  });
});
