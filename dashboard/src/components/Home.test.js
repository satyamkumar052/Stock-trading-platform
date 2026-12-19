import { act, render, screen } from "@testing-library/react";
import { api } from "../api";
import Home from "./Home";

jest.mock("./Dashboard", () => ({ account }) => <div>{account.user} dashboard</div>);
jest.mock("../api", () => ({
  api: {
    defaults: { baseURL: "/api" },
    get: jest.fn(),
    interceptors: { response: { use: jest.fn(), eject: jest.fn() } },
  },
  platform: "https://example.org",
}));

const originalFetch = global.fetch;

beforeEach(() => {
  jest.useFakeTimers();
  global.fetch = jest.fn();
  api.get.mockReset();
});

afterEach(() => {
  jest.useRealTimers();
  global.fetch = originalFetch;
  window.history.replaceState({}, "", "/");
});

test("checks the dashboard session only after a real backend response", async () => {
  let respond;
  global.fetch.mockImplementation(() => new Promise((resolve) => { respond = resolve; }));
  api.get.mockResolvedValueOnce({ data: { status: true, user: "Test account" } });
  render(<Home />);

  await act(async () => { jest.advanceTimersByTime(600); });
  expect(screen.getByRole("status")).toHaveTextContent(/Waking up backend/);
  expect(api.get).not.toHaveBeenCalled();
  expect(global.fetch).toHaveBeenCalledWith("/api", expect.anything());

  await act(async () => { respond({ ok: true, text: async () => "TradeNox API" }); });
  expect(api.get).toHaveBeenCalledWith("/verify", { signal: expect.anything() });
  expect(screen.getByText("Test account dashboard")).toBeInTheDocument();
});

test("the direct guest demo never needs the backend", () => {
  window.history.replaceState({}, "", "/?demo=1");
  render(<Home />);
  expect(screen.getByText("Guest dashboard")).toBeInTheDocument();
  expect(api.get).not.toHaveBeenCalled();
  expect(global.fetch).not.toHaveBeenCalled();
});
