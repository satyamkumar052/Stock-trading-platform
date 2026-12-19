import { useEffect, useState } from "react";
import Dashboard from "./Dashboard";
import BackendStatus, { useBackendStatus } from "../BackendStatus";
import { api, platform } from "../api";

const demo = { user: "Guest", demo: true };

export default function Home() {
  const [account, setAccount] = useState(() =>
    new URLSearchParams(window.location.search).get("demo") === "1" ? demo : null);
  const [error, setError] = useState("");
  const backend = useBackendStatus(api.defaults.baseURL.replace(/\/$/, ""), !account?.demo);
  const backendReady = backend.status === "ready";

  useEffect(() => {
    if (account || error || !backendReady) return;
    const controller = new AbortController();
    api.get("/verify", { signal: controller.signal }).then(({ data }) => {
      if (!data.status || typeof data.user !== "string") throw new Error();
      setAccount({ user: data.user, demo: false });
    }).catch((err) => {
      if (controller.signal.aborted) return;
      if (err.response?.status === 401) setAccount(demo);
      else setError("We couldn’t verify your session. Check your connection and retry.");
    });
    return () => controller.abort();
  }, [account, error, backendReady]);

  useEffect(() => {
    const id = api.interceptors.response.use(undefined, (err) => {
      if (err.response?.status === 401 && account && !account.demo) {
        setError("Your session has expired. Sign in again to access your account.");
        setAccount(null);
      }
      return Promise.reject(err);
    });
    return () => api.interceptors.response.eject(id);
  }, [account]);

  if (account) return <Dashboard key={account.user} account={account} />;
  return (
    <main className="session">
      <h1>TradeNox</h1>
      <BackendStatus {...backend} />
      {error ? <>
        <p role="alert">{error}</p>
        <div className="actions">
          <a href={platform + "/login"}>Sign in</a>
          <button onClick={() => setError("")}>Retry</button>
        </div>
      </> : backendReady && <p role="status">Checking your session…</p>}
      <button className="primary" onClick={() => setAccount(demo)}>Explore guest demo</button>
    </main>
  );
}
