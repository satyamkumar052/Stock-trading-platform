import { Link } from "react-router-dom";

export default function OpenAccount() {
  return <section className="wrap cta">
    <div><h2>Build your practice portfolio</h2><p>Save your paper orders and track your holdings across sessions.</p></div>
    <Link to="/signup" className="button">Create free account →</Link>
  </section>;
}
