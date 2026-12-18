const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID, randomBytes, createHash } = require("node:crypto");
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");

process.env.NODE_ENV = "test";
process.env.TOKEN_KEY = randomBytes(32).toString("hex");
const app = require("../app");
const User = require("../models/UserModel");
const { OrderModel } = require("../models/OrderModel");
const { HoldingModel } = require("../models/HoldingModel");
const { PositionModel } = require("../models/PosititonModel");
const { frontend, dashboard } = require("../config");
const { createSecretToken } = require("../utils/secretToken");
const { validOrder, nextHolding } = require("../utils/orders");

const user = { _id: new mongoose.Types.ObjectId(), username: "Tester" };
const cookie = "token=" + createSecretToken(user._id);
const order = { name: "M&M", mode: "BUY", qty: 3, price: 12.35, requestId: randomUUID() };
let server;
let url;

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", resolve);
  });
  url = "http://127.0.0.1:" + server.address().port;
});
after(() => server.close());

function query(value) {
  return {
    select() { return this; }, sort() { return this; }, limit() { return this; },
    session() { return this; }, lean: async () => value,
  };
}

function authorize(t) {
  t.mock.method(User, "findById", (id) => query(id === String(user._id) ? user : null));
}

function post(path, body, headers = {}) {
  return fetch(url + path, {
    method: "POST", headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body), redirect: "manual",
  });
}

test("account routes reject missing or invalid sessions", async () => {
  for (const path of ["/verify", "/allOrders", "/allHoldings", "/allPositions", "/getQty/INFY"]) {
    assert.equal((await fetch(url + path)).status, 401);
  }
  assert.equal((await post("/verify", {}, { cookie: "token=bad" })).status, 401);
  assert.equal((await post("/newOrder", order)).status, 401);
});

test("invalid account data and untrusted origins are rejected before accessing storage", async () => {
  assert.equal((await post("/signup", { username: " ", email: "a@example.org" })).status, 400);
  assert.equal((await post("/login", { email: {}, password: "a" })).status, 400);
  assert.equal((await post("/session", {}, { Origin: dashboard })).status, 403);
  assert.equal((await post("/newOrder", order, { Origin: "https://other.example" })).status, 403);
});

test("login code can be used once, never exposes the password, and creates a verified session", async (t) => {
  const password = randomUUID();
  const digest = await bcrypt.hash(password, 4);
  t.mock.method(User, "findOne", () => ({ select: async () => ({ ...user, password: digest }) }));
  let saved;
  t.mock.method(User, "updateOne", async (filter, update) => { saved = update.$set; });
  t.mock.method(User, "findOneAndUpdate", async (filter, update) => {
    if (!saved || filter.loginCode !== saved.loginCode || saved.loginExpiry <= filter.loginExpiry.$gt) return null;
    assert.ok(update.$unset.loginCode);
    saved = null;
    return user;
  });
  authorize(t);
  const login = await post("/login", { email: "test@example.org", password });
  assert.equal(login.status, 200);
  const payload = await login.json();
  assert.deepEqual(Object.keys(payload).sort(), ["code", "success"]);
  assert.equal(saved.loginCode, createHash("sha256").update(payload.code).digest("hex"));
  const exchange = () => fetch(url + "/session", {
    method: "POST", headers: { Origin: frontend }, redirect: "manual",
    body: new URLSearchParams({ code: payload.code }),
  });
  const response = await exchange();
  assert.equal(response.status, 303);
  assert.equal(response.headers.get("location"), dashboard + "/");
  const session = response.headers.get("set-cookie");
  assert.match(session, /HttpOnly/);
  assert.match(session, /SameSite=Lax/);
  assert.equal((await exchange()).headers.get("set-cookie"), null);
  const verify = await fetch(url + "/verify", { headers: { cookie: session.split(";")[0] } });
  assert.deepEqual(await verify.json(), { status: true, user: user.username });
  const logout = await post("/logout", {}, { cookie });
  assert.match(logout.headers.get("set-cookie"), /1970/);
});

test("account reads are scoped to the signed-in ID and order pagination has a cursor", async (t) => {
  authorize(t);
  const rows = Array.from({ length: 51 }, () => ({ _id: new mongoose.Types.ObjectId() }));
  for (const [model, path] of [[OrderModel, "/allOrders"], [HoldingModel, "/allHoldings"], [PositionModel, "/allPositions"]]) {
    const read = t.mock.method(model, "find", () => query(rows));
    const response = await fetch(url + path, { headers: { cookie } });
    assert.equal(response.status, 200);
    assert.deepEqual(read.mock.calls[0].arguments[0].userId, user._id);
    if (model === OrderModel) {
      const result = await response.json();
      assert.equal(result.orders.length, 50);
      assert.equal(result.next, String(rows[49]._id));
    }
  }
});

test("retries cannot duplicate orders and overselling never changes the holding", async (t) => {
  authorize(t);
  let saved;
  let holding;
  const transaction = {};
  t.mock.method(mongoose.connection, "transaction", async (callback) => callback(transaction));
  t.mock.method(OrderModel, "findOne", (filter) => query(filter.requestId === saved?.requestId ? saved : null));
  t.mock.method(HoldingModel, "findOne", () => query(holding));
  const create = t.mock.method(OrderModel, "create", async ([input], options) => {
    assert.equal(options.session, transaction);
    saved = { ...input, _id: "1" };
    return [saved];
  });
  t.mock.method(HoldingModel, "updateOne", async (filter, update, options) => {
    assert.equal(options.session, transaction);
    assert.deepEqual(filter, { userId: user._id, name: order.name });
    holding = update.$set;
  });
  const send = (input) => post("/newOrder", input, { cookie });
  assert.equal((await send({ ...order, userId: "ignored" })).status, 201);
  assert.equal((await send(order)).status, 200);
  assert.equal((await send({ ...order, qty: 2 })).status, 409);
  assert.equal((await send({ ...order, mode: "SELL", qty: 4, requestId: randomUUID() })).status, 409);
  assert.equal((await send({ ...order, qty: 1.5 })).status, 400);
  assert.deepEqual(saved.userId, user._id);
  assert.equal(create.mock.callCount(), 1);
  assert.equal(holding.costPaise, 3705);
  assert.equal((await send({ ...order, mode: "SELL", qty: 1, requestId: randomUUID() })).status, 201);
  assert.equal(holding.qty, 2);
  assert.equal(holding.costPaise, 2470);
});

test("order validation and cost basis handle fractions and full exits", () => {
  for (const fields of [{ price: 0 }, { qty: NaN }, { qty: -1 }, { price: 0.001 }, { qty: "2" },
    { mode: "buy" }, { name: {} }, { price: Infinity }, { requestId: "" }]) {
    assert.equal(validOrder({ ...order, ...fields }), false);
  }
  const buy = nextHolding(null, order);
  const extra = nextHolding(buy, { ...order, qty: 1, price: 50 });
  assert.equal(extra.costPaise, 8705);
  assert.equal(nextHolding(extra, { ...order, qty: 4, mode: "SELL" }).costPaise, 0);
});
