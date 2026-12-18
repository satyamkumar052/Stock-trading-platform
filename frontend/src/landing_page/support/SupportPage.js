import { useState } from "react";
import { Link } from "react-router-dom";
import { dashboard } from "../../config";

const topics = [
  ["Account", "How do I create an account?", "Choose Sign up free, enter your name and email, and choose a unique password. Use this account only for the simulator.", "/signup", "Sign up"],
  ["Account", "Why can’t I sign in?", "Check your email spelling and password. If your session expired, sign in again. If the service is unavailable, wait a moment and retry.", "/login", "Sign in"],
  ["Account", "Can I try the dashboard as a guest?", "Yes. Guest mode starts with sample holdings. It keeps your practice orders in memory until you reload the dashboard.", dashboard + "/?demo=1", "Open demo"],
  ["Trading", "How do I buy a stock?", "Open Watchlist, search for a symbol and select Buy. Enter a whole number of shares and a positive price. Review the order value and confirm your paper order."],
  ["Trading", "Why was my sell order rejected?", "Check the available shares before selling. The simulator won’t let you sell more than you hold. Reload the page to refresh your saved holdings."],
  ["Trading", "Where can I find my orders?", "Open Orders in the dashboard. You can see the side, quantity, price and total of each paper order. The latest orders appear first.", dashboard + "/orders", "View orders"],
  ["Portfolio", "How is profit and loss calculated?", "The dashboard subtracts your remaining purchase cost from the current value of your shares. Sample prices are fixed. The calculation excludes charges and taxes."],
  ["Portfolio", "Can I add or withdraw funds?", "TradeNox is a simulation. The Funds page shows the cost of the shares you hold. Bank transfers, deposits and withdrawals are unavailable."],
  ["Portfolio", "Are quotes live?", "The watchlist uses a fixed set of sample prices and daily changes. The preview on the home page illustrates a trading day."],
];

export default function SupportPage() {
  const [query, setQuery] = useState("");
  const terms = query.trim().toLowerCase().split(/\s+/);
  const matches = topics.filter((topic) => terms.every((word) =>
    topic.slice(0, 3).join(" ").toLowerCase().includes(word)));

  return <>
    <section className="page-title tint">
      <div className="wrap">
        <span className="eyebrow">Support</span>
        <h1>How can we help?</h1>
        <input type="search" aria-label="Search help topics" placeholder="Search help topics" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
    </section>
    <section className="wrap help section">
      <p role="status">{matches.length ? matches.length + (matches.length === 1 ? " topic" : " topics") : "No topics found."}
        {query && <button onClick={() => setQuery("")}>Clear search</button>}
      </p>
      {matches.map(([category, title, answer, url, text]) =>
        <details key={title}>
          <summary><span>{category}</span>{title}</summary>
          <p>{answer}</p>
          {url && (url.startsWith("/") ? <Link to={url}>{text} →</Link> : <a href={url}>{text} →</a>)}
        </details>)}
    </section>
  </>;
}
