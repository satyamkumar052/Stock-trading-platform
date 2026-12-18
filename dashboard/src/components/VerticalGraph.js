import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip } from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

const options = {
  responsive: true, maintainAspectRatio: false, animation: false,
  plugins: { legend: { display: false } },
};

export function VerticalGraph({ data }) {
  return <Bar aria-label="Profit and loss in rupees" options={options} data={data} />;
}
