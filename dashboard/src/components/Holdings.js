import { change, money, tone } from "../portfolio";
import { Metrics } from "./Summary";
import { VerticalGraph } from "./VerticalGraph";

export function StockTable({ stocks, onTrade }) {
  return <div className="table-wrap instruments" role="region" aria-label="Portfolio details" tabIndex="0">
    <table>
      <thead><tr>
        <th>Symbol</th>{!onTrade && <th>Product</th>}<th>Qty</th><th>Avg. cost</th><th>Price</th>
        <th>Value</th><th>P&amp;L</th><th>Net</th><th>Day</th>{onTrade && <th>Trade</th>}
      </tr></thead>
      <tbody>{stocks.map((stock) =>
        <tr key={stock._id || stock.name}>
          <th scope="row">{stock.name}</th>{!onTrade && <td data-label="Product">{stock.product}</td>}
          <td data-label="Qty">{stock.qty}</td><td data-label="Avg. cost">{money(stock.avg)}</td><td data-label="Price">{money(stock.price)}</td>
          <td data-label="Value">{money(stock.value / 100)}</td><td data-label="P&L" className={tone(stock.profit)}>{money(stock.profit / 100)}</td>
          <td data-label="Net" className={tone(stock.net)}>{change(stock.net)}</td>
          <td data-label="Day" className={tone(stock.day)}>{change(stock.day)}</td>
          {onTrade && <td className="stock-action"><button className="sell" aria-label={"Sell " + stock.name}
            onClick={() => onTrade({ mode: "SELL", stock })}>Sell</button></td>}
        </tr>)}</tbody>
    </table>
  </div>;
}

export default function Holdings({ summary, onTrade }) {
  const { stocks } = summary;
  return <>
    <h1>Holdings ({stocks.length})</h1>
    <Metrics summary={summary} />
    {stocks.length ? <>
      <StockTable stocks={stocks} onTrade={onTrade} />
      <section className="panel">
        <h2>Profit and loss by symbol</h2>
        <div className="bars">
          <VerticalGraph data={{
            labels: stocks.map((s) => s.name),
            datasets: [{ label: "P&L (₹)", data: stocks.map((s) => s.profit / 100),
              backgroundColor: stocks.map((s) => s.profit < 0 ? "#ce4757" : "#11967d") }],
          }} />
        </div>
      </section>
    </> : <p>No holdings yet. Buy a symbol from the watchlist to get started.</p>}
  </>;
}
