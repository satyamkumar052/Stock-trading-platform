import { Link } from "react-router-dom";
import { change, money, tone } from "../portfolio";
import { DoughnutChart } from "./DoughnutChart";

export function Metrics({ summary }) {
  return <dl className="metrics">
    <div><dt>Current value</dt><dd>{money(summary.value / 100)}</dd></div>
    <div><dt>Invested</dt><dd>{money(summary.cost / 100)}</dd></div>
    <div><dt>Total P&amp;L</dt><dd className={tone(summary.profit)}>{money(summary.profit / 100)}
      {summary.net !== null && <small> {change(summary.net)}</small>}</dd></div>
  </dl>;
}

export default function Summary({ user, summary }) {
  const sorted = [...summary.stocks].sort((a, b) => b.value - a.value);
  const colors = ["#285cea", "#11a58b", "#8563df", "#f2ad4a", "#56b4ec", "#ced7e7"];
  const slices = sorted.slice(0, 5);
  if (sorted.length > 5) {
    slices.push({ name: "Other holdings", value: sorted.slice(5).reduce((total, row) => total + row.value, 0) });
  }
  return <>
    <div className="section-title"><h1>Hello, {user}</h1><Link to="/orders">View orders →</Link></div>
    <Metrics summary={summary} />
    <section className="panel">
      <div className="section-title"><h2>Portfolio allocation</h2><Link to="/holdings">All holdings →</Link></div>
      {summary.value > 0 ? <div className="allocation">
        <div className="chart">
          <DoughnutChart data={{
            labels: slices.map((s) => s.name),
            datasets: [{ data: slices.map((s) => s.value / 100), backgroundColor: colors }],
          }} />
          <div><strong>{sorted.length}</strong><small>Holdings</small></div>
        </div>
        <ul className="legend">{slices.map((stock, i) =>
          <li key={stock.name}>
            <span style={{ backgroundColor: colors[i] }} />
            <strong>{stock.name}</strong>
            <span>{(100 * stock.value / summary.value).toFixed(1)}%</span>
          </li>)}</ul>
      </div> : <p>Your portfolio is empty. Choose Buy in the watchlist to record your first paper trade.</p>}
    </section>
    {sorted.length > 0 && <section className="panel">
      <div className="section-title"><h2>Largest holdings</h2><small>By current value</small></div>
      <div className="table-wrap" tabIndex="0" role="region" aria-label="Largest holdings">
        <table>
          <thead><tr><th>Symbol</th><th>Shares</th><th>Value</th><th>P&amp;L</th></tr></thead>
          <tbody>{sorted.slice(0, 5).map((stock) => <tr key={stock.name}>
            <th scope="row">{stock.name}</th><td>{stock.qty}</td><td>{money(stock.value / 100)}</td>
            <td className={tone(stock.profit)}>{money(stock.profit / 100)}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </section>}
  </>;
}
