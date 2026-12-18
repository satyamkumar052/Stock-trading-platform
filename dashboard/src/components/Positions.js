import { useEffect, useState } from "react";
import { api } from "../api";
import { positions } from "../data/data";
import { portfolio } from "../portfolio";
import { StockTable } from "./Holdings";

export default function Positions({ demo }) {
  const [rows, setRows] = useState(demo ? positions : null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (demo) return;
    const controller = new AbortController();
    api.get("/allPositions", { signal: controller.signal }).then(({ data }) => {
      if (!Array.isArray(data)) throw new Error();
      setRows(data);
    }).catch(() => {
      if (!controller.signal.aborted) setFailed(true);
    });
    return () => controller.abort();
  }, [demo, attempt]);

  return <>
    <h1>Positions</h1>
    {failed ? <p role="alert">Couldn’t load positions. <button onClick={() => {
      setFailed(false);
      setAttempt(attempt + 1);
    }}>Retry</button></p> : !rows ? <p role="status">Loading positions…</p> :
      rows.length ? <StockTable stocks={portfolio(rows).stocks} /> :
      <p>No open positions. Your paper trades appear in Holdings.</p>}
  </>;
}
