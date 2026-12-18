import { useState } from "react";
import { Link } from "react-router-dom";
import Menu from "./Menu";
import { api, platform } from "../api";

export default function TopBar({ account }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function logout() {
    setBusy(true);
    setError(false);
    try {
      await api.post("/logout");
      window.location.replace(platform + "/login");
    } catch {
      setError(true);
      setBusy(false);
    }
  }

  return <header>
    <div className="topbar">
      <Link className="brand" to="/"><img src="/mark.svg" alt="" />TradeNox</Link>
      <Menu />
      <div className="account">
        <span>{account.demo ? "Guest" : "Paper trading"}</span>
        {account.demo ? <a href={platform + "/login"}>Sign in</a> :
          <button onClick={logout} disabled={busy}>{busy ? "Signing out…" : "Sign out"}</button>}
      </div>
    </div>
    {error && <p className="error" role="alert">Sign out failed. Please retry.</p>}
  </header>;
}
