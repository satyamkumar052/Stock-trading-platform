function validOrder(input) {
  if (!input || typeof input !== "object") return false;
  const { name, qty, price, mode, requestId } = input;
  return typeof name === "string" && /^[A-Z0-9][A-Z0-9&.-]{0,29}$/.test(name)
    && ["BUY", "SELL"].includes(mode)
    && Number.isSafeInteger(qty) && qty > 0
    && Number.isFinite(price) && price > 0 && Math.round(price * 100) / 100 === price
    && Number.isSafeInteger(Math.round(price * 100) * qty)
    && typeof requestId === "string" && /^[a-f0-9-]{36}$/i.test(requestId);
}

function nextHolding(holding, order) {
  const previous = holding?.qty ?? 0;
  const cost = holding?.costPaise ?? Math.round((holding?.avg ?? 0) * previous * 100);
  const buying = order.mode === "BUY";
  const qty = previous + (buying ? order.qty : -order.qty);
  if (qty < 0) return { error: "Not enough shares to sell." };
  const costPaise = buying
    ? cost + Math.round(order.price * 100) * order.qty
    : Math.round(cost * (qty / previous));
  if (!Number.isSafeInteger(qty) || !Number.isSafeInteger(costPaise)) {
    return { error: "Order exceeds the supported portfolio size." };
  }
  return { qty, costPaise, avg: qty ? costPaise / qty / 100 : 0, price: order.price };
}

module.exports = { validOrder, nextHolding };
