import { useState } from "react";
import { Link } from "react-router-dom";
import { dashboard } from "../../config";

const examples = [
  { symbol: "RELIANCE", company: "Reliance Industries", price: "2,112.40", change: "+1.44%",
    line: [130,122,126,111,118,113,104,91,88,96,86,103,99,101,89,76,83,71,68,74,67,60,49,55,43,49,47,62,54,67,61,42,37,46,34,39,25,30,18,21,12] },
  { symbol: "INFY", company: "Infosys", price: "1,555.45", change: "−1.60%",
    line: [21,27,24,29,38,27,34,46,35,39,35,27,31,44,60,64,52,60,54,76,70,81,66,80,78,88,95,86,101,98,105,91,85,98,110,118,110,107,120,130,125] },
  { symbol: "WIPRO", company: "Wipro", price: "577.75", change: "+0.32%",
    line: [103,98,116,117,101,90,99,83,78,92,82,64,56,69,77,70,68,85,100,90,108,117,110,106,98,81,86,89,80,64,57,69,48,61,52,45,50,48,33,49,40] },
];

export default function Hero() {
  const [selected, setSelected] = useState(examples[0]);
  const line = selected.line.map((y, i) => i * 12 + "," + y).join(" ");
  return <section className="hero">
    <div className="wrap split">
      <div>
        <span className="eyebrow">Paper trading simulator</span>
        <h1>Practice trading <em>at your pace.</em></h1>
        <p>Try stock orders, explore sample prices and track your portfolio without risking real money.</p>
        <div className="actions">
          <Link className="button" to="/signup">Get started free</Link>
          <a href={dashboard + "/?demo=1"}>Try the demo →</a>
        </div>
      </div>
      <div className="preview">
        <div className="preview-top"><strong>Market preview</strong><small>Sample data</small></div>
        <div className="symbols" aria-label="Sample stocks" role="group">
          {examples.map((example) =>
            <button key={example.symbol} aria-pressed={selected === example} onClick={() => setSelected(example)}>
              {example.symbol}
            </button>)}
        </div>
        <div aria-live="polite" className={selected.change.startsWith("+") ? "gain" : "loss"}>
          <small>{selected.company}</small>
          <div className="price">₹{selected.price} <span>{selected.change}</span></div>
          <svg viewBox="0 0 480 154" className="line-chart" role="img" aria-label={selected.symbol + " illustrative price movement"}>
            <defs>
              <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
                <stop stopColor="currentColor" stopOpacity=".24" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M0 18H480 M0 60H480 M0 102H480 M0 144H480" stroke="#dde5ef" strokeDasharray="5 5" />
            <polygon points={"0,154 " + line + " 480,154"} fill="url(#fill)" />
            <polyline points={line} stroke="currentColor" strokeWidth="3" fill="none" strokeLinejoin="round" />
            <circle cx="480" cy={selected.line[selected.line.length - 1]} r="5" fill="currentColor" />
          </svg>
          <div className="axis"><small>9:15</small><small>11:00</small><small>13:00</small><small>15:30</small></div>
        </div>
      </div>
    </div>
  </section>;
}
