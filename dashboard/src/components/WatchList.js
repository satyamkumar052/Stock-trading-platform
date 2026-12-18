import { useState } from "react";
import { watchlist } from "../data/data";
import { money, change, tone } from "../portfolio";

export default function WatchList({ onTrade, enabled, open, setOpen }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("");
  const stocks = watchlist.filter(({ name }) => name.includes(query.trim().toUpperCase()));
  if (sort === "name") stocks.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "change") stocks.sort((a, b) => parseFloat(b.percent) - parseFloat(a.percent));
  if (sort === "price") stocks.sort((a, b) => b.price - a.price);

  return <aside aria-label="Market watch">
    <button className="watch-toggle" aria-expanded={open} aria-controls="quotes" onClick={() => setOpen(!open)}>
      Watchlist ({watchlist.length}) <span>{open ? "Close −" : "Search & trade +"}</span>
    </button>
    <section id="quotes" className={open ? "expanded" : ""}>
      <div className="section-title"><h2>Watchlist</h2><small>Sample prices</small></div>
      <div className="search">
        <input aria-label="Search watchlist" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" />
        <select aria-label="Sort watchlist" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="">Sort by</option><option value="name">A–Z</option>
          <option value="change">Gainers</option><option value="price">Price ↓</option>
        </select>
      </div>
      {!stocks.length && <p role="status">No matching symbols. <button onClick={() => setQuery("")}>Clear</button></p>}
      <ul>{stocks.map((stock) => {
        const day = parseFloat(stock.percent);
        return <li key={stock.name}>
          <div className="quote"><strong>{stock.name}</strong><small className={tone(day)}>{change(day)}</small></div>
          <div className="quote"><span>{money(stock.price)}</span>
            <div className="trade-buttons">
              {["BUY", "SELL"].map((mode) =>
                <button key={mode} disabled={!enabled} className={mode.toLowerCase()}
                  aria-label={mode + " " + stock.name} onClick={() => onTrade({ stock, mode })}>
                  {mode === "BUY" ? "Buy" : "Sell"}
                </button>)}
            </div>
          </div>
        </li>;
      })}</ul>
    </section>
  </aside>;
}
