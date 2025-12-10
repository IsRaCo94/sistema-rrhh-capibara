import {
  Box,
  Grid,
  List,
  ListItemButton,
  ListItemText,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { ReactElement, useContext, useEffect, useState } from 'react'
import { DatosLaborales } from './ficha-personal/datosLaborales/DatosLaborales'
import { EstudiosAcademicos } from './ficha-personal/EstudiosAcademicos/EstudiosAcademicos'
import { ExperienciaLaboral } from './ficha-personal/experienciaLaboral/ExperienciaLaboral'
import { Idiomas } from './ficha-personal/idiomas/Idiomas'
import { Cas } from './ficha-personal/CAS/CAS'
import { UsuarioCRUDType } from '../types/usuariosCRUDTypes'
import { MensajeSinAcceso } from './ficha-personal/MensajeSinAcceso'
import { useAuth } from '../../../../context/auth'
import { Constantes, Estados, Roles } from '../../../../config'
import { ReporteFichaPersonal } from './ficha-personal/reporteFichaPersonal/reporteFichaPersonal'
import { IconoBoton } from '../../../../common/components/ui/botones/IconoBoton'
import { useThemeContext } from '../../../../context/ui/ThemeContext'
import { useAlerts, useSession } from '../../../../common/hooks'
import { imprimir } from '../../../../common/utils/imprimir'
import { InterpreteMensajes } from '../../../../common/utils'
import { DataContext } from '@/context/ui/NotificacionProvider'

interface ModalFichaPersonalType {
  FichaPersonal: UsuarioCRUDType | null
  functionRefresh?: () => void
}

export const ModalFichaPersonal = ({
  FichaPersonal,
  functionRefresh,
}: ModalFichaPersonalType) => {
  const idFichaPersonal = FichaPersonal?.persona.fichaPersonal?.id
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const { themeMode } = useThemeContext()
  const { estaAutenticado, rolUsuario } = useAuth()
  const [abrirOpciones, setAbrirOpciones] = useState<boolean>(false)
  const [indice, setIndice] = useState<number>(0)
  const verSiElUsuarioTienePuestoDeItem = (fichaPersonal?: UsuarioCRUDType) => {
    if (!fichaPersonal) {
      return false
    }
    if (fichaPersonal.asignacionPuesto.length === 0) {
      return false
    }
    const puesto = fichaPersonal.asignacionPuesto.find(
      (puesto) =>
        puesto.estado === Estados.ACTIVO || puesto.estado === Estados.AUSENTE
    )
    if (puesto) {
      return true
    }
    return false
  }
  const contenido: Record<string, ReactElement<any>> = {
    'Datos Laborales': idFichaPersonal ? (
      <DatosLaborales FichaPersonal={FichaPersonal} />
    ) : (
      <MensajeSinAcceso mensaje="No existe la ficha personal. Por favor, recarga la página" />
    ),
    CAS:
      (estaAutenticado &&
        rolUsuario?.idRol === Roles.USUARIO &&
        idFichaPersonal &&
        verSiElUsuarioTienePuestoDeItem(FichaPersonal)) ||
      (estaAutenticado &&
        rolUsuario?.idRol === Roles.RRHH &&
        idFichaPersonal) ? (
        <Cas idFichaPersonal={idFichaPersonal} />
      ) : (
        <MensajeSinAcceso mensaje="Usted no tiene asignado un puesto. Por favor, comuníquese con el encargado de Recursos Humanos." />
      ),
    'Estudios Académicos': idFichaPersonal ? (
      <EstudiosAcademicos idFichaPersonal={idFichaPersonal} />
    ) : (
      <MensajeSinAcceso mensaje="No existe la ficha personal. Por favor, recargue la página." />
    ),
    Idiomas: idFichaPersonal ? (
      <Idiomas idFichaPersonal={idFichaPersonal} />
    ) : (
      <MensajeSinAcceso mensaje="No existe la ficha personal. Por favor, recargue la página." />
    ),
    'Experiencia Laboral': idFichaPersonal ? (
      <ExperienciaLaboral idFichaPersonal={idFichaPersonal} />
    ) : (
      <MensajeSinAcceso mensaje="No existe la ficha personal. Por favor, recargue la página." />
    ),
    'Reporte Ficha de Personal': idFichaPersonal ? (
      <ReporteFichaPersonal idFichaPersonal={idFichaPersonal} />
    ) : (
      <MensajeSinAcceso mensaje="No existe la ficha personal. Por favor, recargue la página." />
    ),
  }
  const { casObservadas, actualizarCas } = useContext(DataContext)
  const titulo = Object.keys(contenido)[indice]

  const veificarCrearFichaPersonal = async (usuario: UsuarioCRUDType) => {
    if (!usuario.persona.id) {
      Alerta({ mensaje: `no existe la persona`, variant: 'error' })
      return
    }
    try {
      await sesionPeticion({
        url: `${Constantes.baseUrl}/ficha-personal`,
        tipo: 'POST',
        body: { idPersona: usuario.persona.id },
      })
      Alerta({
        mensaje: 'La ficha se creó exitosamente.',
        variant: 'success',
      })
      if (functionRefresh) functionRefresh()
    } catch (error) {
      imprimir(`Error al crear Ficha personal`, error)
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
    }
  }

  useEffect(() => {
    if (estaAutenticado) {
      actualizarCas()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  useEffect(() => {
    if (FichaPersonal && !idFichaPersonal) {
      veificarCrearFichaPersonal(FichaPersonal)
        .then(() => {})
        .finally(() => {})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [FichaPersonal])

  return (
    <>
      <Grid container sx={{ p: 1, height: 'auto' }}>
        <Grid sx={{ height: '50px' }} item xs={12}>
          <Box
            sx={{ position: 'absolute', zIndex: 100 }}
            onMouseLeave={() => setAbrirOpciones(false)}
          >
            <Box
              sx={{
                marginLeft: xs ? undefined : 3,
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <IconoBoton
                descripcion="Menu ficha personal"
                icono="menu"
                id={'ficha personal'}
                texto="Menu"
                accion={() => {
                  setAbrirOpciones(!abrirOpciones)
                }}
                variante="icono"
              />
              <Typography variant="subtitle1" fontWeight={600} sx={{ ml: 3 }}>
                {titulo}
              </Typography>
            </Box>
            {abrirOpciones && (
              <Box
                sx={{
                  border:
                    themeMode === 'light'
                      ? '0.1em solid #e8e8e8'
                      : '0.1em solid #4f4e4d',
                  borderLeft: '4px solid #507255',
                  background: themeMode === 'light' ? '#ffffff' : '#373635',
                  ml: 3,
                  borderRadius: '2',
                  zIndex: 1000000,
                  pl: '3px',
                }}
              >
                <List>
                  {Object.keys(contenido).map((label, index) => (
                    <ListItemButton
                      key={`ficha-seccion-${index}-${label}`}
                      sx={{}}
                      onClick={() => {
                        setIndice(index)
                        setAbrirOpciones(false)
                      }}
                      selected={indice === index}
                    >
                      {label === 'CAS' && casObservadas > 0 && rolUsuario ? (
                        <ListItemText
                          primary={
                            <Typography>
                              {label}
                              <p
                                style={{
                                  display: 'inline-block',
                                  textAlign: 'center',
                                  width: '25px',
                                  background: '#F44336',
                                  borderRadius: '15px',
                                  color: 'white',
                                  marginLeft: '10px',
                                }}
                              >
                                {casObservadas}
                              </p>
                            </Typography>
                          }
                        />
                      ) : (
                        <ListItemText
                          primary={
                            <Typography variant="subtitle2">{label}</Typography>
                          }
                        />
                      )}
                    </ListItemButton>
                  ))}
                </List>
              </Box>
            )}
          </Box>
        </Grid>
        <Grid
          item
          xs={12}
          container
          direction="row"
          sx={{ pl: xs ? undefined : 2, pr: xs ? undefined : 2 }}
        >
          {Object.values(contenido)[indice]}
        </Grid>
      </Grid>
    </>
  )
}
