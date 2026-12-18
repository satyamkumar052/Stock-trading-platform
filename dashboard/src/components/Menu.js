import { NavLink } from "react-router-dom";

export default function Menu() {
  return <nav aria-label="Dashboard">
    <NavLink to="/" end>Overview</NavLink>
    <NavLink to="/orders">Orders</NavLink>
    <NavLink to="/holdings">Holdings</NavLink>
    <NavLink to="/positions">Positions</NavLink>
    <NavLink to="/funds">Funds</NavLink>
  </nav>;
}
