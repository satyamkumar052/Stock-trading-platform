import { watchlist } from "./data/data";

const quotes = new Map(watchlist.map((quote) => [quote.name, quote]));
const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

export const money = (amount) => Number.isFinite(amount) ? currency.format(amount) : "—";
export const change = (amount) => Number.isFinite(amount)
  ? (amount > 0 ? "+" : "") + amount.toFixed(2) + "%" : "—";
export const tone = (value) => value > 0 ? "up" : value < 0 ? "down" : "";

export function portfolio(rows) {
  const stocks = rows.map((row) => {
    const quote = quotes.get(row.name);
    const price = quote?.price ?? row.price;
    const cost = row.costPaise ?? Math.round(row.avg * row.qty * 100);
    const value = Math.round(price * 100) * row.qty;
    const day = parseFloat(quote?.percent ?? row.day);
    return {
      ...row, price, day, cost, value, profit: value - cost,
      net: cost ? (value - cost) / Math.abs(cost) * 100 : null,
    };
  });
  const cost = stocks.reduce((total, stock) => total + stock.cost, 0);
  const value = stocks.reduce((total, stock) => total + stock.value, 0);
  return { stocks, cost, value, profit: value - cost, net: cost ? (value - cost) / cost * 100 : null };
}

export function applyDemoOrder(rows, order) {
  const previous = rows.find((row) => row.name === order.name);
  const oldQty = previous?.qty ?? 0;
  const cost = previous?.costPaise ?? Math.round((previous?.avg ?? 0) * oldQty * 100);
  const buy = order.mode === "BUY";
  const qty = oldQty + (buy ? order.qty : -order.qty);
  const remaining = rows.filter((row) => row.name !== order.name);
  if (qty < 0) throw new Error("Not enough shares to sell.");
  if (!qty) return remaining;
  const costPaise = buy ? cost + Math.round(order.price * 100) * order.qty : Math.round(cost * (qty / oldQty));
  if (!Number.isSafeInteger(costPaise) || !Number.isSafeInteger(qty)) throw new Error("Order is too large.");
  return [...remaining, { ...previous, name: order.name, qty, price: order.price, avg: costPaise / qty / 100, costPaise }];
}
