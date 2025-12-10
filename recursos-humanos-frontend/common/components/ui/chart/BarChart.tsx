import { Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  Title,
  Tooltip,
  Legend
)
interface DatosType {
  nombre: string
  datos: Array<number>
  color: string
}

interface BarChartType {
  titulo: string
  etiquetas: Array<string>
  datos: Array<DatosType>
  labelsX?: boolean
  labelsY?: boolean
}

export const BarChart = ({
  titulo,
  etiquetas,
  datos,
  labelsX,
  labelsY,
}: BarChartType) => {
  const options = {
    scales: {
      x: {
        ticks: {
          display: labelsX ?? false, // Ocultar los labels del eje X
        },
      },
      y: {
        ticks: {
          display: labelsY ?? false, // Ocultar los labels del eje X
        },
      },
    },
    responsive: true,
    plugins: {
      legend: {
        display: false, // Ocultar los labels del eje X
        position: 'top' as const,
      },
      title: {
        // display: true,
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
      label:
        d.nombre.length > 10 ? d.nombre.substring(0, 10) + '...' : d.nombre,
      data: d.datos,
      backgroundColor: d.color,
      borderColor: d.color,
    })),
  }

  return <Bar options={options} data={data} />
}
