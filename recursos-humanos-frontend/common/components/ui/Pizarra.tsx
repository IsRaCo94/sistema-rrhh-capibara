import { useCallback, useEffect, useState } from 'react'
import Tree, { RawNodeDatum } from 'react-d3-tree'
import { Typography } from '@mui/material'
interface UnidadOrganizacionalType {
  id: string
  nombre: string
  sigla: string
  nivel: number
  hijos: UnidadOrganizacionalType[]
}
interface PropsPizarra {
  data: UnidadOrganizacionalType[]
  onNodeClick: Function
}
export const Pizarra = ({ data, onNodeClick }: PropsPizarra) => {
  const styles = {
    marginTop: '80px',
    background: 'white',
    borderRadius: '6px 6px 0px 0px',
    padding: '15px',
  }

  const formatearOneRawNoeDatum = useCallback(
    (unidadOrganizacional: UnidadOrganizacionalType): RawNodeDatum => {
      let response: RawNodeDatum = { name: '', attributes: {}, children: [] }
      if (unidadOrganizacional) {
        response = {
          name: unidadOrganizacional.nombre,
          attributes: {
            sigla: unidadOrganizacional.sigla,
            nombre: unidadOrganizacional.nombre,
            nivel: unidadOrganizacional.nivel,
          },
          children: [],
        }
      }
      return response
    },
    []
  )

  const [root, setRoot] = useState<RawNodeDatum>(
    formatearOneRawNoeDatum(data[0])
  )

  const formatearRawNodeDatum = useCallback(
    (unidadOrganizacional: UnidadOrganizacionalType): RawNodeDatum => {
      let orgChart: RawNodeDatum = formatearOneRawNoeDatum(unidadOrganizacional)
      if (unidadOrganizacional.hijos) {
        orgChart.children = unidadOrganizacional.hijos.map((hijo) =>
          formatearRawNodeDatum(hijo)
        )
      }
      return orgChart
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  useEffect(() => {
    data.splice(1, data.length - 1)
    const hijos = data[0].hijos.map((element) => {
      return formatearRawNodeDatum(element)
    })
    setRoot({
      ...root,
      children: hijos,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, formatearRawNodeDatum])

  return (
    <>
      <Typography
        variant={'h5'}
        sx={{ fontWeight: 'medium', pl: 1, ...styles }}
      >
        {`Unidades Organizacionales`}
      </Typography>
      <div style={{ background: 'white', height: '100%', borderRadius: '8px' }}>
        <Tree
          data={root}
          orientation="vertical"
          separation={{ siblings: 2 }}
          translate={{
            x: 450,
            y: 100,
          }}
          collapsible={false}
          centeringTransitionDuration={800}
          renderCustomNodeElement={({ nodeDatum, toggleNode }) => {
            //#255ea6
            return (
              <>
                <g
                  transform="translate(-60, -25)"
                  onClick={() => onNodeClick(nodeDatum.attributes)}
                >
                  <rect
                    width={200}
                    height={40}
                    rx={8}
                    ry={8}
                    x={-40}
                    y={-8}
                    onClick={toggleNode}
                    fill="#f0f2f5"
                    stroke="#255ea6"
                    strokeWidth={2}
                  />
                  <foreignObject x={-30} width={180} height={20}>
                    <div
                      onClick={() => onNodeClick(nodeDatum.attributes)}
                      style={{
                        width: '100%*',
                        height: '100%',
                        color: '#255ea6',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {nodeDatum.name}
                    </div>
                  </foreignObject>
                </g>
              </>
            )
          }}
        />
      </div>
    </>
  )
}

export default Pizarra
