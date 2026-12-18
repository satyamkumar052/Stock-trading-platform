import { Link } from "react-router-dom";
import { money } from "../portfolio";

export default function Funds({ summary }) {
  const sorted = [...summary.stocks].sort((a, b) => b.cost - a.cost);
  return <>
    <h1>Funds</h1>
    <p>Paper trading uses simulated funds. Deposits and withdrawals are unavailable.</p>
    <section className="panel">
      <div className="section-title"><h2>Capital invested</h2><strong>{money(summary.cost / 100)}</strong></div>
      <ul>{sorted.map((stock) => <li className="fund" key={stock.name}>
        <div className="section-title"><strong>{stock.name}</strong>{money(stock.cost / 100)}</div>
        <progress aria-label={stock.name + " share of investment"} max={summary.cost || 1} value={stock.cost} />
      </li>)}</ul>
      <Link to="/holdings">View holdings →</Link>
    </section>
  </>;
}
