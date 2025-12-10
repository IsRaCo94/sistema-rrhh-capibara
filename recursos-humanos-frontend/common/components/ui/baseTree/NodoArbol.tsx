import { Box, Grid, useTheme } from '@mui/material'
import React from 'react'
import { PuestoSeleccionadoType, nodoType } from './base-tree-types'
import { TreeNode } from 'react-organizational-chart'
import { Icono } from '../Icono'
import NodoPuesto from './NodoPuesto'
import { TipoNodo } from '@/config'
import RenderUnidad from './renders/RenderUnidad'

interface nodoArbolProps {
  dependencias?: nodoType[]
  onClickItem?: (organismo: nodoType) => void
  verDetalleUnidadOrganizacional: (organismo: nodoType) => void
  verPuestoSeleccionado: (puesto: PuestoSeleccionadoType) => void
  idOrganismoSeleccionado?: string
  setOrganismoSeleccionado: React.Dispatch<
    React.SetStateAction<nodoType | null>
  >
  cerrarMenuOpciones: () => void
  anchorEl: null | HTMLElement
  desplegarMenuOpciones: (event: React.MouseEvent<HTMLElement>) => void
}

const NodoArbol = ({
  dependencias,
  onClickItem,
  verDetalleUnidadOrganizacional,
  verPuestoSeleccionado,
  idOrganismoSeleccionado,
  setOrganismoSeleccionado,
  cerrarMenuOpciones,
  anchorEl,
  desplegarMenuOpciones,
}: nodoArbolProps) => {
  const [contraer, setContraer] = React.useState<boolean[]>([false])
  const [contraerPuestos, setContraerPuestos] = React.useState<boolean[]>([
    false,
  ])
  const theme = useTheme()
  // verificar si se puede contraer una dependencia
  const puedeContraer = (dependencia: nodoType) => {
    let puede = true
    if (dependencia.dependencias?.length === 0) {
      puede = false
    }
    return puede
  }

  return dependencias ? (
    <>
      {dependencias?.map((item: nodoType, index: number) => {
        const colorFondoSigla =
          item.estado === 'INACTIVO'
            ? theme.palette.background.default
            : item.color
            ? item.color
            : theme.palette.primary.main
        const colorBordeSigla =
          item.estado === 'INACTIVO'
            ? theme.palette.divider
            : item.color
            ? item.color
            : theme.palette.primary.main
        const colorTextoSigla =
          item.estado === 'INACTIVO'
            ? theme.palette.text.disabled
            : theme.palette.getContrastText(colorFondoSigla)
        const colorFondoDescripcion = theme.palette.background.paper
        const colorTextoDescripcion =
          item.estado === 'INACTIVO'
            ? theme.palette.text.disabled
            : theme.palette.getContrastText(colorFondoDescripcion)
        const nodeRef = React.createRef<HTMLDivElement>()
        return (
          <TreeNode
            key={index}
            label={
              item.tipo === TipoNodo.UNIDAD ? (
                <RenderUnidad
                  colorBordeSigla={colorBordeSigla}
                  colorFondoSigla={colorFondoSigla}
                  colorTextoDescripcion={colorTextoDescripcion}
                  colorTextoSigla={colorTextoSigla}
                  item={item}
                  contraer={contraer}
                  index={index}
                  setContraer={setContraer}
                  desplegarMenuOpciones={desplegarMenuOpciones}
                  setOrganismoSeleccionado={setOrganismoSeleccionado}
                  puedeContraer={puedeContraer}
                  key={index + 'unidad-organigrama'}
                  idOrganismoSeleccionado={idOrganismoSeleccionado}
                  itemRef={nodeRef}
                />
              ) : item.tipo === TipoNodo.PUESTO ? (
                <Grid container justifyContent="center" alignItems="center">
                  <Box
                    onClick={() => {
                      setContraerPuestos((items) => {
                        const auxContraer = [...items]
                        auxContraer[index] = !auxContraer[index]
                        return auxContraer
                      })
                    }}
                    height={32}
                    width={32}
                  >
                    <Icono
                      sx={{
                        borderRadius: '50%',
                        boxSizing: 'border-box',
                        width: '24px',
                        height: '24px',
                        paddingTop: '1.4px',
                        backgroundColor: colorFondoSigla,
                        color: colorTextoSigla,
                      }}
                      fontSize="small"
                    >
                      {contraerPuestos[index] ? 'remove' : 'add'}
                    </Icono>
                  </Box>
                </Grid>
              ) : null
            }
          >
            {item.tipo === TipoNodo.UNIDAD ? (
              item.dependencias &&
              item.dependencias.length > 0 &&
              !contraer[index] ? (
                <NodoArbol
                  dependencias={item.dependencias as nodoType[]}
                  setOrganismoSeleccionado={setOrganismoSeleccionado}
                  onClickItem={onClickItem}
                  verDetalleUnidadOrganizacional={
                    verDetalleUnidadOrganizacional
                  }
                  verPuestoSeleccionado={verPuestoSeleccionado}
                  idOrganismoSeleccionado={idOrganismoSeleccionado}
                  cerrarMenuOpciones={cerrarMenuOpciones}
                  anchorEl={anchorEl}
                  desplegarMenuOpciones={desplegarMenuOpciones}
                />
              ) : null
            ) : (
              item.tipo === TipoNodo.PUESTO &&
              (item.puestos && item.puestos.length > 0 && contraerPuestos[index]
                ? item.puestos.map(
                    (puesto: PuestoSeleccionadoType, index: number) => (
                      <NodoPuesto
                        puesto={puesto}
                        verPuestoSeleccionado={verPuestoSeleccionado}
                        key={index + 'puesto'}
                      />
                    )
                  )
                : null)
            )}
          </TreeNode>
        )
      })}
    </>
  ) : null
}
export default NodoArbol
