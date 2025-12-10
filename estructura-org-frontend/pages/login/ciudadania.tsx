import { Box } from '@mui/material'
import React, { useCallback, useEffect } from 'react'
import { NextPage } from 'next'
import { FullScreenLoading } from '../../common/components/ui/progreso/FullScreenLoading'
import { useRouter } from 'next/router'
import { delay, guardarCookie } from '../../common/utils'
import { Servicios } from '../../common/services'
import { Constantes } from '../../config'
import { imprimir } from '../../common/utils/imprimir'
import { useAuth } from '../../context/auth'
import { ParsedUrlQuery } from 'querystring'
import url from 'url'
import { useSearchParams } from 'next/navigation'
const Ciudadania: NextPage = () => {
  const router = useRouter()
  // Hook para mostrar alertas
  const { cargarUsuarioManual } = useAuth()
  const searchParams = useSearchParams()

  const autorizarCiudadania = useCallback(
    async (params: ParsedUrlQuery) => {
      if (Object.keys(params).length === 0 || searchParams.has('error')) {
        router.replace('/login')
        return null
      }

      const respuesta = await Servicios.get({
        url: `${Constantes.baseUrl}/ciudadania-autorizar`,
        body: {},
        params: params,
        headers: {
          accept: 'application/json',
        },
      })
      if (respuesta?.url) {
        const error = url.parse(respuesta.url, true)
        localStorage.setItem(
          'logoutMensaje',
          `${error?.query?.mensaje || 'Error en autenticación'}`
        )

        window.location.href = respuesta.url
        return null
      }
      imprimir(`Sesión Autorizada`, respuesta)
      guardarCookie('token', respuesta.access_token)
      await cargarUsuarioManual()

      return respuesta
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [router, searchParams]
  )

  const validar = async () => {
    imprimir(`router.query: `, router.query)

    if (
      Object.keys(router.query).length == 0 ||
      Object.keys(router.query).includes('error')
    ) {
      await router.replace({
        pathname: '/login',
      })
      return
    }

    await delay(1000)
    await autorizarCiudadania(router.query)
  }

  useEffect(() => {
    if (!router.isReady) return
    validar().finally(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady])

  return (
    <Box minHeight="100vh">
      <FullScreenLoading mensaje={'Ingresando con Ciudadanía'} />
    </Box>
  )
}

export default Ciudadania
