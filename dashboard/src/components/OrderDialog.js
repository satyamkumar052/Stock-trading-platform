import { useEffect, useRef, useState } from "react";
import { money } from "../portfolio";

export default function OrderDialog({ trade, available, submit, close }) {
  const { mode, stock } = trade;
  const selling = mode === "SELL";
  const label = selling ? "Sell" : "Buy";
  const [quantity, setQuantity] = useState("1");
  const [price, setPrice] = useState(String(stock.price));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const dialog = useRef(null);
  const request = useRef(null);
  const qty = Number(quantity);
  const paise = Math.round(Number(price) * 100);
  const oversell = selling && qty > available;
  const valid = Number.isSafeInteger(qty) && qty > 0 && paise > 0 &&
    paise / 100 === Number(price) && Number.isSafeInteger(qty * paise);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  async function place(e) {
    e.preventDefault();
    if (busy || !valid || oversell) return;
    setBusy(true);
    setError("");
    // Keep the same ID when retrying a request whose response was lost.
    const key = qty + "/" + paise;
    try {
      if (request.current?.key !== key) request.current = { key, id: crypto.randomUUID() };
      await submit({ name: stock.name, qty, price: Number(price), mode, requestId: request.current.id });
    } catch (err) {
      setError(err.response?.data?.message || "Couldn’t confirm the order. Retry here or check Orders before placing it again.");
      setBusy(false);
    }
  }

  return <dialog ref={dialog} aria-labelledby="order-title" onCancel={(e) => {
    e.preventDefault();
    if (!busy) close();
  }}>
    <form onSubmit={place}>
      <h2 id="order-title">{label} {stock.name}</h2>
      <p>Paper order · {available} {available === 1 ? "share" : "shares"} available</p>
      <div className="order-inputs">
        <label>Quantity<input type="number" min="1" step="1" required value={quantity} disabled={busy}
          onChange={(e) => { setQuantity(e.target.value); setError(""); }} /></label>
        <label>Price (₹)<input type="number" min="0.01" step="0.01" required value={price} disabled={busy}
          onChange={(e) => { setPrice(e.target.value); setError(""); }} /></label>
      </div>
      <p className="section-title">Order value <strong>{valid ? money(qty * paise / 100) : "—"}</strong></p>
      {(!valid || oversell || error) && <p className="error" role="alert">{error ||
        (oversell ? "Not enough shares to sell." : "Enter a positive whole quantity and a price with up to two decimals.")}</p>}
      <div className="actions">
        <button type="button" onClick={close} disabled={busy}>Cancel</button>
        <button className={selling ? "danger" : "primary"} disabled={!valid || oversell || busy}>
          {busy ? "Submitting…" : "Confirm " + label.toLowerCase()}
        </button>
      </div>
    </form>
  </dialog>;
}
