import { Link } from "react-router-dom";

export default function Pricing() {
  return <section className="tint"><div className="wrap compact">
    <div><h2>Free to practice</h2><p>Explore the dashboard as a guest or create an account to save your paper trades.</p></div>
    <Link to="/pricing">Explore pricing and fees →</Link>
  </div></section>;
}
