import { Link } from "react-router-dom";

export default function Stats() {
  return <section className="wrap split section">
    <div>
      <span className="eyebrow">Portfolio insights</span>
      <h2>See where your money would go</h2>
      <p>Compare your simulated purchase costs with sample market prices. Check the allocation chart to see how much each holding contributes to your portfolio.</p>
      <Link to="/product">Explore products →</Link>
    </div>
    <img loading="lazy" alt="Example of an investment report" src="/media/console.png" />
  </section>;
}
