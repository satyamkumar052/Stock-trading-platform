import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import axios from "axios";
import AuthForm from "./landing_page/AuthForm";
import Navbar from "./landing_page/Navbar";
import SupportPage from "./landing_page/support/SupportPage";
import Brokerage from "./landing_page/pricing/Brokerage";
import Hero from "./landing_page/home/Hero";

jest.mock("axios", () => ({ post: jest.fn(), isCancel: () => false }));

test("menu opens and collapses after navigation and Escape", () => {
  render(<MemoryRouter><Navbar /></MemoryRouter>);
  const toggle = screen.getByRole("button", { name: "Open navigation" });
  fireEvent.click(toggle);
  expect(toggle).toHaveAttribute("aria-expanded", "true");
  fireEvent.click(screen.getByText("Support"));
  expect(toggle).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(toggle);
  fireEvent.keyDown(toggle, { key: "Escape" });
  expect(toggle).toHaveFocus();
  expect(toggle).toHaveAttribute("aria-expanded", "false");
});

test("login failure keeps the entered email and supports retries", async () => {
  axios.post.mockRejectedValueOnce({ response: { data: { message: "Try again." } } });
  render(<MemoryRouter><AuthForm backendReady /></MemoryRouter>);
  const email = screen.getByLabelText("Email");
  fireEvent.change(email, { target: { value: "user@example.com" } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: "test input" } });
  fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Try again.");
  expect(email).toHaveValue("user@example.com");
  expect(screen.getByRole("button", { name: "Sign in" })).toBeEnabled();
});

test("signup posts a code to the dashboard without sending account details in the redirect", async () => {
  const submit = jest.spyOn(HTMLFormElement.prototype, "submit").mockImplementation(() => {});
  axios.post.mockResolvedValueOnce({ data: { success: true, code: "only-once" } });
  render(<MemoryRouter><AuthForm signup backendReady /></MemoryRouter>);
  fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Guest" } });
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: "user@example.org" } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: "test input" } });
  fireEvent.click(screen.getByRole("button", { name: "Create account" }));
  await screen.findByText("Please wait…");
  expect(submit).toHaveBeenCalledTimes(1);
  const form = submit.mock.instances[0];
  expect(form.action).toMatch(/\/api\/session$/);
  expect(Array.from(new FormData(form))).toEqual([["code", "only-once"]]);
  submit.mockRestore();
});

test("search handles multiple words, no matches and clearing", () => {
  render(<MemoryRouter><SupportPage /></MemoryRouter>);
  const field = screen.getByRole("searchbox");
  fireEvent.change(field, { target: { value: "REJECTED sell" } });
  expect(screen.getByRole("status")).toHaveTextContent("1 topic");
  fireEvent.change(field, { target: { value: "xyzzy" } });
  expect(screen.getByRole("status")).toHaveTextContent("No topics");
  fireEvent.click(screen.getByText("Clear search"));
  expect(screen.getByRole("status")).toHaveTextContent("9 topics");
});

test("brokerage example handles fee cap, delivery and fractional shares", () => {
  render(<Brokerage />);
  expect(screen.getByRole("status")).toHaveTextContent("₹1.50");
  fireEvent.change(screen.getByLabelText("Quantity"), { target: { value: "500" } });
  expect(screen.getByRole("status")).toHaveTextContent("₹20.00");
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "delivery" } });
  expect(screen.getByRole("status")).toHaveTextContent("₹0.00");
  fireEvent.change(screen.getByLabelText("Quantity"), { target: { value: "1.5" } });
  expect(screen.getByRole("status")).toHaveTextContent("whole quantity");
});

test("sample stock selection changes the displayed price and chart", () => {
  render(<MemoryRouter><Hero /></MemoryRouter>);
  fireEvent.click(screen.getByText("INFY"));
  expect(screen.getByText("Infosys")).toBeInTheDocument();
  expect(screen.getByRole("img")).toHaveAccessibleName(/INFY/);
});
