'use client'
import {
  Grid,
  Card,
  Typography,
  ListItemText,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { LoadingButton } from '@mui/lab'
import VpnKeyIcon from '@mui/icons-material/VpnKey'
import { useForm } from 'react-hook-form'

import { useRef, useState } from 'react'
import { RolType } from '../usuarios/types/usuariosCRUDTypes'
import { Constantes, CriteriosToken } from '../../../config'
import { FormInputDropdown, FormInputText } from '@/common/components/ui/form'
import { IconoTooltip } from '@/common/components/ui'
import { delay, InterpreteMensajes } from '@/common/utils'
import { useAlerts, useSession } from '@/common/hooks'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'

interface ScreenTokenProps {
  arroyRoles: RolType[]
}

interface CrearTokenTipe {
  criterio?: any
  cantidad?: string | number
  idrol?: string | number
}
export const GeneradorTokenForm = ({ arroyRoles }: ScreenTokenProps) => {
  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()
  const { handleSubmit, control, watch } = useForm<CrearTokenTipe>({
    defaultValues: {
      criterio: undefined,
      cantidad: undefined,
      idrol: undefined,
    },
  })

  const theme = useTheme()
  const sm = useMediaQuery(theme.breakpoints.down('sm'))

  const textoRef = useRef<HTMLSpanElement>(null)

  const criterios = [
    { key: '1', value: CriteriosToken.DIAS, label: 'Días' },
    { key: '2', value: CriteriosToken.MES, label: 'Meses' },
    { key: '3', value: CriteriosToken.ANIOS, label: 'Años' },
  ]

  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState<boolean>(false)

  const generarToken = async (data: CrearTokenTipe) => {
    if (
      data.cantidad &&
      !isNaN(data.cantidad as number) &&
      data.idrol &&
      !isNaN(data.idrol as number)
    ) {
      data.cantidad = parseInt(data.cantidad as string)
      data.idrol = parseInt(data.idrol as string)
    }
    setLoading(true)
    await delay(2000)

    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/generar-token-rol`,
        tipo: 'POST',
        body: data,
      })
      if (respuesta.access_token) {
        setToken(respuesta.access_token)
      }
      setLoading(false)
    } catch (e) {
      setLoading(false)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
      throw e
    }
  }

  const copiartToken = () => {
    if (textoRef.current && token) {
      const texto = textoRef.current.innerText
      const tempTextArea = document.createElement('textarea')
      tempTextArea.value = texto
      document.body.appendChild(tempTextArea)
      tempTextArea.select()
      document.execCommand('copy')
      document.body.removeChild(tempTextArea)

      Alerta({ mensaje: `Token copiado al portapapeles.`, variant: 'success' })
    }
  }

  return (
    <Grid container item xs={12}>
      <Card
        sx={{
          borderRadius: sm ? 0 : 5,
          p: 3,
          width: '100%',
        }}
      >
        <form onSubmit={handleSubmit(generarToken)}>
          <Grid
            item
            container
            spacing={2}
            justifyContent="center"
            alignItems="center"
            width={'100%'}
            mx={'auto'}
          >
            <Grid item xs={12} md={3.5} sm={12}>
              <FormInputDropdown
                id="criterio"
                name="criterio"
                control={control}
                label="Criterio"
                options={criterios}
                rules={{ required: 'este campo es requerido' }}
              />
            </Grid>
            <Grid item xs={12} md={3.5} sm={12}>
              <FormInputText
                id="cantidad"
                name="cantidad"
                control={control}
                label="Cantidad"
                disabled={!watch('criterio')}
                rules={{
                  required: 'este campo es requerido',
                  validate: (value: string) => {
                    const regex = /^[0-9]+$/
                    if (!regex.test(value))
                      return 'el valor tiene que ser un numero.'
                    const cantidad = parseInt(value)
                    if (
                      watch('criterio') === CriteriosToken.DIAS &&
                      (cantidad < 1 || cantidad > 365)
                    ) {
                      return 'La cantidad de días tiene que ser de 1 a 365.'
                    }
                    if (
                      watch('criterio') === CriteriosToken.MES &&
                      (cantidad < 1 || cantidad > 12)
                    ) {
                      return 'La cantidad de meses tiene que ser de 1 a 12.'
                    }
                    if (
                      watch('criterio') === CriteriosToken.ANIOS &&
                      cantidad !== 1
                    ) {
                      return 'La cantidad de años tiene que ser 1.'
                    }
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} md={3.5}>
              <FormInputDropdown
                id="rol"
                name="idrol"
                control={control}
                label="Rol"
                options={arroyRoles.map((rol) => ({
                  key: rol.id,
                  value: rol.id,
                  label: LibreriaCadena.reemplazarGuionBajoPorEspacio(rol.rol),
                }))}
                rules={{ required: 'este campo es requerido' }}
              />
            </Grid>
            <Grid item xs={12} md={1.5}>
              <LoadingButton
                loading={loading}
                loadingPosition="start"
                variant="contained"
                type="submit"
                sx={{ mt: { md: 4, xs: 1 }, boxShadow: 2 }}
                startIcon={<VpnKeyIcon />}
              >
                {loading ? 'Generando Token... ' : 'Generar Token'}
              </LoadingButton>
            </Grid>
          </Grid>

          <Grid
            item
            container
            spacing={2}
            justifyContent="center"
            alignItems="flex-end"
            width={'100%'}
            mx={'auto'}
          >
            <Grid item xs={9} md={10.5} mt={2}>
              <Typography
                color={'text.secondary'}
                sx={{ pb: 1 }}
                variant="subtitle2"
              >
                Token
              </Typography>
              <ListItemText
                sx={{
                  p: 2,
                  border: '0.5px solid',
                  borderColor: token ? '#c4c4c4' : 'divider',
                  borderRadius: 1,
                }}
                secondary={
                  !token ? (
                    <></>
                  ) : (
                    <Typography
                      variant="body1"
                      style={{ wordWrap: 'break-word' }}
                      ref={textoRef}
                    >
                      {token}
                    </Typography>
                  )
                }
              />
            </Grid>
            <Grid item xs={3} md={1.5} display={'flex'}>
              <IconoTooltip
                id="copiar"
                fontSize="large"
                name="copiar"
                titulo="Copiar Token"
                icono="copy_all"
                desactivado={!token}
                accion={() => {
                  copiartToken()
                }}
              />
            </Grid>
          </Grid>
        </form>
      </Card>
    </Grid>
  )
}
