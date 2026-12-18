import { useState } from "react";

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

export default function Brokerage() {
  const [qty, setQty] = useState("10");
  const [price, setPrice] = useState("500");
  const [delivery, setDelivery] = useState(false);
  const paise = Math.round(Number(price) * 100);
  const total = Number(qty) * paise;
  const valid = Number.isSafeInteger(Number(qty)) && Number(qty) > 0 &&
    paise > 0 && paise / 100 === Number(price) && Number.isSafeInteger(total);
  const fee = delivery ? 0 : Math.min(2000, Math.round(total * 0.0003));

  return <section className="wrap split section">
    <div>
      <h2>Brokerage calculator</h2>
      <p>This example uses ₹0 for delivery orders. For intraday orders, it uses 0.03% of order value, capped at ₹20.</p>
      <p>These illustrative rates exclude taxes and other costs. They do not affect your simulation.</p>
    </div>
    <div className="calculator">
      <label>Example order type
        <select value={delivery ? "delivery" : "intraday"} onChange={(e) => setDelivery(e.target.value === "delivery")}>
          <option value="intraday">Intraday</option><option value="delivery">Delivery</option>
        </select>
      </label>
      <label>Quantity<input type="number" min="1" step="1" value={qty} onChange={(e) => setQty(e.target.value)} /></label>
      <label>Price per share (₹)<input type="number" min="0.01" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} /></label>
      <div role="status">{valid ? <>
        <p>Order value <strong>{rupees.format(total / 100)}</strong></p>
        <p>Example fee <strong>{rupees.format(fee / 100)}</strong></p>
      </> : "Enter a positive whole quantity and a price with up to two decimals."}</div>
    </div>
  </section>;
}
