import { useEffect } from "react";
import { dashboard } from "../config";

export default function Home() {
  useEffect(() => { window.location.replace(dashboard); }, []);
  return <div className="wrap section"><a href={dashboard}>Continue to the dashboard →</a></div>;
}
