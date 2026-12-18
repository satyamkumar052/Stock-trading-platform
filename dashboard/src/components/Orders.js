import { useEffect, useState } from "react";
import { money } from "../portfolio";
import { api } from "../api";

export default function Orders({ demo, demoOrders }) {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState({ before: null });
  const [next, setNext] = useState(null);
  const [loading, setLoading] = useState(!demo);
  const [failed, setFailed] = useState(false);
  const orders = demo ? demoOrders : items;

  useEffect(() => {
    if (demo) return;
    const controller = new AbortController();
    setLoading(true);
    setFailed(false);
    api.get("/allOrders", { params: page, signal: controller.signal }).then(({ data }) => {
      if (!Array.isArray(data.orders)) throw new Error();
      setItems((previous) => page.before ? [...previous, ...data.orders] : data.orders);
      setNext(data.next);
    }).catch(() => {
      if (!controller.signal.aborted) setFailed(true);
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [demo, page]);

  return <>
    <h1>Orders</h1>
    {orders.length > 0 && <div className="table-wrap" tabIndex="0" role="region" aria-label="Order history">
      <table>
        <thead><tr><th>Symbol</th><th>Side</th><th>Qty</th><th>Price</th><th>Total</th><th>Date &amp; time</th></tr></thead>
        <tbody>{orders.map((order) => <tr key={order._id}>
          <th scope="row">{order.name}</th><td className={order.mode === "BUY" ? "up" : "down"}>{order.mode}</td>
          <td>{order.qty}</td><td>{money(order.price)}</td><td>{money(order.qty * order.price)}</td>
          <td>{order.createdAt ? new Date(order.createdAt).toLocaleString("en-IN") : "—"}</td>
        </tr>)}</tbody>
      </table>
    </div>}
    {loading ? <p role="status">Loading orders…</p> :
      failed ? <p role="alert">Couldn’t load orders. <button onClick={() => setPage({ ...page })}>Retry</button></p> :
      next ? <button onClick={() => setPage({ before: next })}>Load older orders</button> :
      !orders.length && <p>No orders yet. Choose Buy or Sell in the watchlist to place a paper order.</p>}
  </>;
}
