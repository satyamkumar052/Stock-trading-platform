const tools = [
  ["Zerodha Fund House", "zerodhaFundhouse.png", "Index funds"],
  ["Sensibull", "sensibullLogo.svg", "Options strategies"],
  ["Tijori", "tijori.svg", "Investment research"],
  ["Streak", "streakLogo.png", "Strategy backtesting"],
  ["Smallcase", "smallcaseLogo.png", "Thematic investing"],
  ["Ditto", "dittoLogo.png", "Insurance guidance"],
];

export default function Universe() {
  return <section className="tint section center">
    <div className="wrap">
      <h2>The Zerodha universe</h2>
      <div className="grid">
        {tools.map(([name, image, description]) =>
          <div key={name}><img alt={name} src={"/media/" + image} loading="lazy" /><p>{description}</p></div>)}
      </div>
    </div>
  </section>;
}
