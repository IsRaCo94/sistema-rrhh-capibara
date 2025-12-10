import { Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS, Tooltip, Legend, ArcElement } from 'chart.js'

ChartJS.register(Tooltip, Legend, ArcElement)
interface DatosType {
  nombre: string
  datos: Array<number>
  color: string
}

interface DoughnutType {
  titulo?: string
  cantidades?: Array<string>
  etiquetas?: Array<string>
  colores?: Array<string>
  datos?: Array<DatosType>
  labelsX?: boolean
  labelsY?: boolean
}

export const DoughnutChart = ({
  titulo,
  cantidades,
  etiquetas,
  colores,
}: DoughnutType) => {
  const options = {
    responsive: true,
    layout: { padding: 0 },
    plugins: {
      legend: {
        display: false,
        position: 'right' as const,
      },
      title: {
        display: true,
        text: titulo,
        size: 25,
      },
    },
  }

  /* const options = {
  // animation: false,
  // cutoutPercentage: 80,
  // layout: { padding: 0 },
  legend: {
    display: false,
    position: 'right'
  },
  // maintainAspectRatio: false,
  responsive: true,
}; */

  const data = {
    labels: etiquetas,
    datasets: [
      {
        label: '# de permisos',
        data: cantidades,
        backgroundColor: colores,
        /* borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)',
          'rgba(255, 159, 64, 1)',
        ], */
        borderWidth: 1,
      },
    ],
  }

  return <Doughnut options={options} data={data} />
}
