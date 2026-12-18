import { Link } from "react-router-dom";

export default function PageNotFound() {
  return <section className="wrap section center">
    <h1>Page not found</h1>
    <p>This address doesn’t match a TradeNox page.</p>
    <Link to="/" className="button">Back to home</Link>
  </section>;
}
