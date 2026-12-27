import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAuth } from "./auth";

const user = { name: "Ada", email: "ada@x.com", phone: "" };
const answer = (body: object, status = 200) =>
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json(body, { status })),
  );

beforeEach(() => {
  useAuth.setState({ user: null, addresses: [] });
  localStorage.clear();
});
afterEach(() => vi.unstubAllGlobals());

describe("auth store", () => {
  it("shows the account the server answers with, and remembers no address", async () => {
    answer({ user, addresses: [{ id: "a1", line: "Gizli Sokak" }] });
    expect(await useAuth.getState().act("giris", {})).toBeUndefined();
    expect(useAuth.getState().user?.name).toBe("Ada");
    expect(useAuth.getState().addresses).toHaveLength(1);
    expect(localStorage.getItem("cybers-uye")).toContain("ada@x.com");
    expect(localStorage.getItem("cybers-uye")).not.toContain("Gizli");
  });
  it("returns the server's problem and stays signed out", async () => {
    answer({ error: "E-posta veya şifre yanlış." }, 401);
    expect(await useAuth.getState().act("giris", {})).toMatch("yanlış");
    expect(useAuth.getState().user).toBeNull();
  });
  it("signs out when the session ended, not when the connection fails", async () => {
    useAuth.setState({ user });
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    await useAuth.getState().refresh();
    expect(useAuth.getState().user).toEqual(user);
    answer({ error: "x" }, 401);
    await useAuth.getState().refresh();
    expect(useAuth.getState().user).toBeNull();
  });
});
