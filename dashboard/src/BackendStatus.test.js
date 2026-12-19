import { act, fireEvent, render, screen } from "@testing-library/react";
import BackendStatus, { useBackendStatus } from "./BackendStatus";

const ready = { ok: true, text: async () => "TradeNox API" };
const originalFetch = global.fetch;

function Probe() {
  const backend = useBackendStatus("/api/");
  return <>
    <BackendStatus {...backend} />
    <button disabled={backend.status !== "ready"}>Sign in</button>
  </>;
}

function advance(ms) {
  return act(async () => { jest.advanceTimersByTime(ms); });
}

beforeEach(() => {
  jest.useFakeTimers();
  global.fetch = jest.fn();
});

afterEach(() => {
  jest.useRealTimers();
  global.fetch = originalFetch;
});

test("a warm API enables sign-in without showing a banner or polling", async () => {
  global.fetch.mockResolvedValue(ready);
  render(<Probe />);
  await advance(5000);
  expect(screen.getByRole("button", { name: "Sign in" })).toBeEnabled();
  expect(screen.queryByText(/Waking up backend/)).not.toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledTimes(1);
});

test("keeps the banner visible through a loading page and an API error", async () => {
  let respond;
  global.fetch.mockResolvedValueOnce({ ok: true, text: async () => "<html>Starting…</html>" })
    .mockResolvedValueOnce({ ok: false })
    .mockImplementationOnce(() => new Promise((resolve) => { respond = resolve; }));
  render(<Probe />);
  await advance(0);
  await advance(600);
  expect(screen.getByRole("status")).toHaveTextContent(/Waking up backend/);
  await advance(2400);
  await advance(3000);
  expect(screen.getByRole("button", { name: "Sign in" })).toBeDisabled();
  expect(screen.getByRole("status")).toHaveTextContent(/Waking up backend/);

  await act(async () => { respond(ready); });
  expect(screen.queryByText(/Waking up backend/)).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Sign in" })).toBeEnabled();
});

test("a stuck request is aborted and visitors can retry", async () => {
  global.fetch.mockImplementationOnce(() => new Promise(() => {})).mockResolvedValueOnce(ready);
  render(<Probe />);
  const [url, options] = global.fetch.mock.calls[0];
  expect(url).toBe("/api/");
  expect(options).toMatchObject({ cache: "no-store", credentials: "omit" });

  await advance(90000);
  expect(options.signal.aborted).toBe(true);
  expect(screen.getByRole("alert")).toHaveTextContent(/taking longer/);
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  await advance(0);
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Sign in" })).toBeEnabled();
});

test("leaving during startup cancels the request", async () => {
  global.fetch.mockImplementation(() => new Promise(() => {}));
  const { unmount } = render(<Probe />);
  const { signal } = global.fetch.mock.calls[0][1];
  unmount();
  await advance(90000);
  expect(signal.aborted).toBe(true);
  expect(global.fetch).toHaveBeenCalledTimes(1);
});
