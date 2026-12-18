import { dashboard } from "../../config";
import OpenAccount from "../OpenAccount";
import Universe from "./Universe";

const products = [
  ["Kite", "kite.png", "A trading interface for following instruments, viewing charts and placing orders.", "https://kite.zerodha.com/"],
  ["Console", "console.png", "A dashboard for reviewing trades, investment reports and portfolio performance.", "https://console.zerodha.com/"],
  ["Coin", "coin.png", "A mutual fund platform for browsing investments and managing a portfolio.", "https://coin.zerodha.com/"],
  ["Kite Connect API", "apis.svg", "Developer tools for building trading and investment applications.", "https://kite.trade/"],
  ["Varsity", "varsity.png", "Stock market lessons and reading materials for learners at different levels.", "https://zerodha.com/varsity/"],
];

export default function ProductPage() {
  return <>
    <section className="page-title tint"><div className="wrap">
      <span className="eyebrow">Products</span>
      <h1>Explore the trading platform</h1>
      <p>Try the TradeNox paper trading dashboard, then explore the independent Zerodha products that inspired this project.</p>
      <a className="button" href={dashboard + "/?demo=1"}>Try TradeNox →</a>
    </div></section>
    <div className="wrap">
      {products.map(([title, image, description, url]) =>
        <section className="split product section" key={title}>
          <img alt={title + " preview"} src={"/media/" + image} loading="lazy" />
          <div><h2>{title}</h2><p>{description}</p><a href={url}>Visit {title} ↗</a></div>
        </section>)}
    </div>
    <Universe />
    <OpenAccount />
  </>;
}
