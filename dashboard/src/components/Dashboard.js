import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { api } from "../api";
import { holdings } from "../data/data";
import { applyDemoOrder, portfolio } from "../portfolio";
import TopBar from "./TopBar";
import WatchList from "./WatchList";
import OrderDialog from "./OrderDialog";
import Summary from "./Summary";
import Orders from "./Orders";
import Holdings from "./Holdings";
import Positions from "./Positions";
import Funds from "./Funds";

export default function Dashboard({ account }) {
  const { demo } = account;
  const [rows, setRows] = useState(demo ? holdings : null);
  const [demoOrders, setDemoOrders] = useState([]);
  const [trade, setTrade] = useState(null);
  const [watchOpen, setWatchOpen] = useState(false);
  const [revision, setRevision] = useState(0);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    setWatchOpen(false);
    setNotice("");
  }, [pathname]);

  useEffect(() => {
    if (demo) return;
    const controller = new AbortController();
    api.get("/allHoldings", { signal: controller.signal }).then(({ data }) => {
      if (!Array.isArray(data)) throw new Error();
      setRows(data);
    }).catch(() => {
      if (!controller.signal.aborted) setError(true);
    });
    return () => controller.abort();
  }, [demo, revision]);

  function refresh() {
    setError(false);
    if (!demo) setRows(null);
    setRevision((value) => value + 1);
  }

  async function submit(order) {
    if (demo) {
      setRows(applyDemoOrder(rows, order));
      setDemoOrders([{ ...order, _id: order.requestId, createdAt: new Date() }, ...demoOrders]);
    } else {
      const { data } = await api.post("/newOrder", order);
      if (!data.success) throw new Error();
    }
    setTrade(null);
    setWatchOpen(false);
    setNotice((demo ? "Demo" : "Paper") + " order recorded · " + order.mode + " " + order.qty + " " + order.name);
    refresh();
  }

  const summary = portfolio(rows || []);
  const available = rows?.find((stock) => stock.name === trade?.stock.name)?.qty ?? 0;
  return <>
    <TopBar account={account} />
    <div className="workspace">
      <WatchList onTrade={setTrade} enabled={!!rows} open={watchOpen} setOpen={setWatchOpen} />
      <main>
        {demo && <p className="demo-note">Guest demo · Sample prices and holdings. Orders reset on reload.</p>}
        {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice("")} aria-label="Dismiss">×</button></div>}
        {error ? <div role="alert">Couldn’t load your holdings. <button onClick={refresh}>Retry</button></div>
          : !rows ? <p role="status">Loading holdings…</p> :
          <Routes>
            <Route path="/" element={<Summary user={account.user} summary={summary} />} />
            <Route path="/orders" element={<Orders demo={demo} demoOrders={demoOrders} />} />
            <Route path="/holdings" element={<Holdings summary={summary} onTrade={setTrade} />} />
            <Route path="/positions" element={<Positions demo={demo} />} />
            <Route path="/funds" element={<Funds summary={summary} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>}
      </main>
    </div>
    {trade && <OrderDialog trade={trade} available={available} submit={submit} close={() => setTrade(null)} />}
  </>;
}
