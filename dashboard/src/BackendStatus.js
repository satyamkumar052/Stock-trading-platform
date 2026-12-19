import { useEffect, useState } from "react";
import "./BackendStatus.css";

const noticeDelay = 600;
const retryDelay = 3000;
const waitLimit = 90000;

export function useBackendStatus(url, enabled = true) {
  const [status, setStatus] = useState("checking");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return;

    const controller = new AbortController();
    let retryTimer;
    setStatus("checking");
    const noticeTimer = setTimeout(() => setStatus("waking"), noticeDelay);
    const timeout = setTimeout(() => {
      controller.abort();
      clearTimeout(retryTimer);
      clearTimeout(noticeTimer);
      setStatus("unavailable");
    }, waitLimit);

    async function check() {
      try {
        const response = await fetch(url, {
          signal: controller.signal,
          cache: "no-store",
          credentials: "omit",
        });
        // A Render loading page or an app-shell rewrite isn't the API response.
        if (response.ok && (await response.text()).trim() === "TradeNox API") {
          if (controller.signal.aborted) return;
          clearTimeout(noticeTimer);
          clearTimeout(timeout);
          setStatus("ready");
          return;
        }
      } catch {
        // Cold starts can reject the first request. Try again only while waiting.
      }
      if (!controller.signal.aborted) retryTimer = setTimeout(check, retryDelay);
    }

    check();
    return () => {
      controller.abort();
      clearTimeout(noticeTimer);
      clearTimeout(retryTimer);
      clearTimeout(timeout);
    };
  }, [url, enabled, attempt]);

  return { status, retry: () => { setStatus("checking"); setAttempt((value) => value + 1); } };
}

export default function BackendStatus({ status, retry }) {
  const waking = status === "waking";
  const unavailable = status === "unavailable";

  return <>
    <div role="status" className={waking ? "backend-status" : undefined}>
      {waking && "Waking up backend, please wait a moment…"}
    </div>
    {unavailable && <div className="backend-status">
      <span role="alert">The backend is taking longer than expected.</span>
      <button type="button" onClick={retry}>Retry</button>
    </div>}
  </>;
}
