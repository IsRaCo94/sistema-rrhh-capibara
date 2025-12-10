import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
)
interface DatosType {
  nombre: string
  datos: Array<number>
  color: string
  relleno?: boolean
}

interface LineChartType {
  titulo: string
  etiquetas: Array<string>
  datos: Array<DatosType>
}

export const LineChart = ({ titulo, etiquetas, datos }: LineChartType) => {
  const options = {
    scales: {
      x: {
        ticks: {
          // display: false, // Ocultar los labels del eje X
        },
      },
      y: {
        beginAtZero: true,
        ticks: {
          // display: false, // Ocultar los labels del eje Y
        },
      },
    },
    responsive: true,
    plugins: {
      legend: {
        display: true,
        position: 'bottom' as const,
      },
      title: {
        display: true,
        text: titulo,
      },
      labels: {
        font: {
          size: 14, // Tamaño de fuente de los labels de la leyenda
        },
      },
    },
  }

  const data = {
    labels: etiquetas.map((d: any) =>
      d.length > 40 ? d.substring(0, 40) + '...' : d
    ),
    datasets: datos.map((d: DatosType) => ({
      fill: d.relleno ?? false,
      label: d.nombre,
      // d.nombre.length > 10 ? d.nombre.substring(0, 10) + '...' : d.nombre,
      data: d.datos,
      backgroundColor: d.color,
      borderColor: d.color,
      lineTension: 0.3,
    })),
  }

  return <Line options={options} data={data} />
}
