import { Chart as ChartJS, ArcElement, Tooltip } from "chart.js";
import { Doughnut } from "react-chartjs-2";
import { money } from "../portfolio";

ChartJS.register(ArcElement, Tooltip);

const options = {
  cutout: "74%",
  animation: false,
  plugins: {
    legend: { display: false },
    tooltip: { callbacks: { label: (context) => money(context.raw) } },
  },
};

export function DoughnutChart({ data }) {
  return <Doughnut data={data} options={options} aria-label="Holdings by current value" />;
}
