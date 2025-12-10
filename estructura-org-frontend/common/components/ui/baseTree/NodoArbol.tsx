import { Box, Grid, Menu, MenuItem, Typography, useTheme } from '@mui/material'
import React, { useState } from 'react'
import { nodoType, puestoType } from './base-tree-types'
import { TreeNode } from 'react-organizational-chart'
import { Icono } from '../Icono'
import { delay } from '@/common/utils'
import { UnidadOrganizacionalEstado } from '@/modules/admin/unidades/types/unidadOrganizacionalCRUDType'
import NodoPuesto from './NodoPuesto'
import { TipoNodo } from '@/config'
import RenderUnidad from './renders/RenderUnidad'

interface nodoArbolProps {
  dependencias?: nodoType[]
  agregarDependencia?: (organismoPadre: nodoType) => void
  editarDependencia?: (organismo: nodoType) => void
  inactivarDependencia?: (organismo: nodoType) => void
  onClickItem?: (organismo: nodoType) => void
  idOrganismoSeleccionado?: string
}

const NodoArbol = ({
  dependencias,
  agregarDependencia,
  editarDependencia,
  inactivarDependencia,
  onClickItem,
  idOrganismoSeleccionado,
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

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)

  const [organismoSeleccionado, setOrganismoSeleccionado] =
    useState<nodoType | null>(null)

  const desplegarMenuOpciones = (event: React.MouseEvent<HTMLElement>) => {
    if (!agregarDependencia && !editarDependencia && !inactivarDependencia)
      return
    setAnchorEl(event.currentTarget)
  }

  const cerrarMenuOpciones = () => {
    setAnchorEl(null)
    setOrganismoSeleccionado(null)
  }

  const editarEstadoDependencias = (organismo: nodoType) => {
    inactivarDependencia && inactivarDependencia(organismo)
  }

  return dependencias ? (
    <>
      <Menu
        id={`basic-menu`}
        anchorEl={anchorEl}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        open={Boolean(anchorEl)}
        onClose={cerrarMenuOpciones}
        autoFocus={false}
      >
        <MenuItem
          id={`cargos-organismo`}
          sx={{
            p: 1,
            ml: 0,
            '&.MuiButtonBase-root:hover': {
              bgcolor: 'transparent',
            },
          }}
          onClick={async () => {
            if (onClickItem && organismoSeleccionado) {
              onClickItem(organismoSeleccionado)
              await delay(500)
              cerrarMenuOpciones()
            }
          }}
        >
          <Icono>badge</Icono>
          <Box width={'10px'} />
          <Typography variant={'subtitle2'}>Ver puestos</Typography>
        </MenuItem>
        {agregarDependencia &&
          organismoSeleccionado?.permisoAgregar &&
          organismoSeleccionado?.estado ===
            UnidadOrganizacionalEstado.ACTIVO && (
            <MenuItem
              id={`agregar-organismo`}
              sx={{
                p: 1,
                ml: 0,
                '&.MuiButtonBase-root:hover': {
                  bgcolor: 'transparent',
                },
              }}
              onClick={() => {
                agregarDependencia(organismoSeleccionado)
                cerrarMenuOpciones()
              }}
            >
              <Icono>add</Icono>
              <Box width={'10px'} />
              <Typography variant={'subtitle2'}>Agregar</Typography>
            </MenuItem>
          )}
        {editarDependencia &&
          organismoSeleccionado?.permisoEditar &&
          organismoSeleccionado?.estado ===
            UnidadOrganizacionalEstado.ACTIVO && (
            <MenuItem
              id={`editar-organismo`}
              sx={{
                p: 1,
                ml: 0,
                '&.MuiButtonBase-root:hover': {
                  bgcolor: 'transparent',
                },
              }}
              onClick={() => {
                editarDependencia(organismoSeleccionado)
                cerrarMenuOpciones()
              }}
            >
              <Icono>edit</Icono>
              <Box width={'10px'} />
              <Typography variant={'subtitle2'}>Editar </Typography>
            </MenuItem>
          )}
        {inactivarDependencia &&
          organismoSeleccionado?.permisoActualizarEstado && (
            <MenuItem
              id={`estado-organismo`}
              sx={{
                p: 1,
                ml: 0,
                '&.MuiButtonBase-root:hover': {
                  bgcolor: 'transparent',
                },
              }}
              onClick={() => {
                editarEstadoDependencias(organismoSeleccionado)
                cerrarMenuOpciones()
              }}
            >
              <Icono
                color={
                  organismoSeleccionado?.estado == 'ACTIVO'
                    ? 'success'
                    : 'error'
                }
              >
                {organismoSeleccionado?.estado == 'ACTIVO'
                  ? 'toggle_on'
                  : 'toggle_off'}
              </Icono>
              <Box width={'10px'} />
              <Typography variant={'subtitle2'}>
                {organismoSeleccionado?.estado == 'ACTIVO'
                  ? 'Inactivar'
                  : 'Activar'}
              </Typography>
            </MenuItem>
          )}
      </Menu>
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
                  agregarDependencia={agregarDependencia}
                  editarDependencia={editarDependencia}
                  inactivarDependencia={inactivarDependencia}
                  onClickItem={onClickItem}
                  idOrganismoSeleccionado={idOrganismoSeleccionado}
                />
              ) : null
            ) : (
              item.tipo === TipoNodo.PUESTO &&
              (item.puestos && item.puestos.length > 0 && contraerPuestos[index]
                ? item.puestos.map((puesto: puestoType, index: number) => (
                    <NodoPuesto puesto={puesto} key={index + 'puesto'} />
                  ))
                : null)
            )}
          </TreeNode>
        )
      })}
    </>
  ) : null
}
export default NodoArbol
