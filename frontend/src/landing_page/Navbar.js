import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";

export function Brand() {
  return <Link className="brand" to="/"><img src="/mark.svg" width="35" height="35" alt="" />TradeNox</Link>;
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  const location = useLocation();
  useEffect(() => { setOpen(false); }, [location]);

  return <header onKeyDown={(event) => {
    if (event.key === "Escape" && open) {
      setOpen(false);
      toggle.current.focus();
    }
  }} onBlur={(event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }}>
    <a className="skip" href="#main">Skip to content</a>
    <div className="wrap topbar">
      <Brand />
      <button className="toggle" ref={toggle} onClick={() => setOpen(!open)}
        aria-expanded={open} aria-controls="navigation" aria-label={open ? "Close navigation" : "Open navigation"}>
        <svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d={open ? "M5 5L19 19 M5 19L19 5" : "M3 5H21 M3 12H21 M3 19H21"} />
        </svg>
      </button>
      <nav id="navigation" aria-label="Main" className={open ? "open" : ""}>
        <NavLink to="/about">About</NavLink>
        <NavLink to="/product">Products</NavLink>
        <NavLink to="/pricing">Pricing</NavLink>
        <NavLink to="/support">Support</NavLink>
        <NavLink className="login" to="/login">Sign in</NavLink>
        <NavLink className="button" to="/signup">Sign up free</NavLink>
      </nav>
    </div>
  </header>;
}
