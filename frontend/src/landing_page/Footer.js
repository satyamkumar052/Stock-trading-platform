import { Link } from "react-router-dom";
import { Brand } from "./Navbar";
import { dashboard } from "../config";

export default function Footer() {
  return <footer>
    <div className="wrap footer">
      <div>
        <Brand />
        <p>An independent paper trading project by Satyam Kumar, inspired by Zerodha.</p>
      </div>
      <div><strong>Platform</strong>
        <Link to="/about">About</Link>
        <Link to="/product">Products</Link>
        <Link to="/pricing">Pricing</Link>
      </div>
      <div><strong>Resources</strong>
        <Link to="/support">Support</Link>
        <a href="https://zerodha.com/varsity/">Varsity ↗</a>
        <a href="https://tradingqna.com/">Trading Q&amp;A ↗</a>
      </div>
      <div><strong>Account</strong>
        <Link to="/signup">Create account</Link>
        <Link to="/login">Sign in</Link>
        <a href={dashboard}>Dashboard</a>
      </div>
    </div>
    <p className="wrap disclaimer">TradeNox uses sample prices for educational simulations. No real securities or money are exchanged.</p>
  </footer>;
}
