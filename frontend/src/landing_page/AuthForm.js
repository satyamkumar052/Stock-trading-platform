import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import axios from "axios";
import { api, sessionUrl, dashboard } from "../config";

export default function AuthForm({ signup = false, backendReady }) {
  const [params] = useSearchParams();
  const [error, setError] = useState(params.has("expired") ? "Your sign-in link expired. Please try again." : "");
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const request = useRef(null);
  const exchange = useRef(null);
  const title = signup ? "Create account" : "Sign in";

  useEffect(() => {
    function restore() { setBusy(false); }
    window.addEventListener("pageshow", restore);
    return () => {
      request.current?.abort();
      window.removeEventListener("pageshow", restore);
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy || !backendReady) return;
    const body = Object.fromEntries(new FormData(event.currentTarget));
    body.email = body.email.trim();
    if (signup && !body.username.trim()) {
      setError("Enter your name.");
      return;
    }
    setBusy(true);
    setError("");
    request.current = new AbortController();
    try {
      const { data } = await axios.post(api + (signup ? "/signup" : "/login"), body, {
        timeout: 45000, signal: request.current.signal,
      });
      if (!data.success || !data.code) {
        setError(data.message || "Couldn’t start your session. Please try again.");
        setBusy(false);
        return;
      }
      exchange.current.elements.code.value = data.code;
      exchange.current.submit();
    } catch (err) {
      if (axios.isCancel(err)) return;
      setError(err.response?.data?.message || "Unable to reach the server. Check your connection and try again.");
      setBusy(false);
    }
  }

  return <section className="auth">
    <div className="auth-box">
      <img src="/mark.svg" alt="" width="40" />
      <h1>{signup ? "Start paper trading" : "Welcome back"}</h1>
      <p>{signup ? "Create a free TradeNox practice account." : "Sign in to your TradeNox dashboard."}</p>
      <form onSubmit={handleSubmit}>
        {signup && <label>Name<input name="username" autoComplete="name" maxLength={60} required /></label>}
        <label>Email<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
        <div>
          <label htmlFor="password">Password</label>
          <div className="password">
            <input id="password" name="password" type={show ? "text" : "password"}
              autoComplete={signup ? "new-password" : "current-password"}
              minLength={signup ? 8 : undefined} required />
            <button type="button" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button>
          </div>
          {signup && <small>Use at least 8 characters and a unique password.</small>}
        </div>
        {error && <p role="alert">{error}</p>}
        <button disabled={busy || !backendReady} className="button">{busy ? "Please wait…" : title}</button>
      </form>
      <form hidden ref={exchange} action={sessionUrl} method="post"><input type="hidden" name="code" /></form>
      <p>{signup ? "Already registered? " : "New to TradeNox? "}
        <Link to={signup ? "/login" : "/signup"}>{signup ? "Sign in" : "Create an account"}</Link>
      </p>
      <a href={dashboard + "/?demo=1"}>Explore the demo →</a>
    </div>
  </section>;
}
