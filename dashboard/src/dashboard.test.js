import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { api } from "./api";
import Dashboard from "./components/Dashboard";
import Orders from "./components/Orders";
import OrderDialog from "./components/OrderDialog";
import { applyDemoOrder, portfolio } from "./portfolio";
import { holdings, watchlist } from "./data/data";

jest.mock("./api", () => ({ api: { get: jest.fn(), post: jest.fn() }, platform: "https://example.org" }));
jest.mock("./components/VerticalGraph", () => ({ VerticalGraph: () => null }));
jest.mock("./components/DoughnutChart", () => ({ DoughnutChart: () => null }));

beforeAll(() => {
  window.scrollTo = jest.fn();
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
  Object.defineProperty(window, "crypto", { value: { randomUUID: require("crypto").randomUUID } });
});

test("orders fetch once and load older records only on request", async () => {
  api.get.mockResolvedValueOnce({ data: {
    orders: [{ _id: "1", name: "ABC", price: 1, qty: 2, mode: "BUY" }], next: "cursor",
  } }).mockResolvedValueOnce({ data: {
    orders: [{ _id: "2", name: "DEF", price: 2, qty: 3, mode: "BUY" }], next: null,
  } });
  render(<Orders demo={false} />);
  expect(await screen.findByText("ABC")).toBeInTheDocument();
  expect(api.get).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByText("Load older orders"));
  expect(await screen.findByText("DEF")).toBeInTheDocument();
  expect(api.get).toHaveBeenCalledTimes(2);
  expect(api.get.mock.calls[1][1].params.before).toBe("cursor");
});

test("guest search, buy and history work without account requests", async () => {
  render(<MemoryRouter><Dashboard account={{ user: "Guest", demo: true }} /></MemoryRouter>);
  fireEvent.click(screen.getByRole("button", { name: /Search & trade/ }));
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: " ongc " } });
  expect(screen.queryByRole("button", { name: "BUY INFY" })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "BUY ONGC" }));
  fireEvent.change(screen.getByLabelText("Quantity"), { target: { value: "2" } });
  expect(screen.getByText("₹233.60")).toBeInTheDocument();
  fireEvent.click(screen.getByText("Confirm buy"));
  expect(await screen.findByRole("status")).toHaveTextContent("BUY 2 ONGC");
  fireEvent.click(screen.getByText("Orders"));
  expect(screen.getByRole("cell", { name: "₹233.60" })).toBeInTheDocument();
  expect(api.post).not.toHaveBeenCalled();
  expect(api.get).not.toHaveBeenCalled();
});

test("dialog prevents overselling and fractional quantities", () => {
  render(<OrderDialog trade={{ mode: "SELL", stock: watchlist[0] }} available={1} />);
  const button = screen.getByText("Confirm sell");
  fireEvent.change(screen.getByLabelText("Quantity"), { target: { value: "2" } });
  expect(button).toBeDisabled();
  expect(screen.getByRole("alert")).toHaveTextContent("Not enough");
  fireEvent.change(screen.getByLabelText("Quantity"), { target: { value: "0.5" } });
  expect(button).toBeDisabled();
  fireEvent.change(screen.getByLabelText("Quantity"), { target: { value: "1" } });
  expect(button).toBeEnabled();
});

test("failed submissions remain open and use the same request ID on retry", async () => {
  const submit = jest.fn().mockRejectedValueOnce(new Error()).mockResolvedValueOnce({});
  render(<OrderDialog trade={{ mode: "BUY", stock: watchlist[0] }} available={1} submit={submit} />);
  fireEvent.click(screen.getByText("Confirm buy"));
  expect(await screen.findByRole("alert")).toHaveTextContent("Retry");
  fireEvent.click(screen.getByText("Confirm buy"));
  await waitFor(() => expect(submit).toHaveBeenCalledTimes(2));
  expect(submit.mock.calls[0][0].requestId).toBe(submit.mock.calls[1][0].requestId);
});

test("portfolio uses integer paise and the remaining cost basis after a sale", () => {
  expect(portfolio(holdings)).toMatchObject({ cost: 2987555, value: 3142895, profit: 155340 });
  const buy = { name: "INFY", price: 1350.5, qty: 4, mode: "BUY" };
  const rows = applyDemoOrder([], buy);
  const sell = { ...buy, mode: "SELL" };
  const partial = applyDemoOrder(rows, { ...sell, qty: 3 });
  expect(portfolio(partial)).toMatchObject({ cost: 135050, value: 155545, profit: 20495 });
  expect(applyDemoOrder(rows, sell)).toEqual([]);
  expect(() => applyDemoOrder(partial, sell)).toThrow("Not enough");
});
