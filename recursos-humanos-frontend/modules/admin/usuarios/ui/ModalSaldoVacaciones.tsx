import { Box } from '@mui/material'
import { UsuarioCRUDType } from '@/modules/admin/usuarios/types/usuariosCRUDTypes'
import { useState } from 'react'
import { PermisoSimpleType } from '../../permisos/types/tipoPermisoCRUDType'
import ContenidoVacaciones from './ContenidoVacaciones'
import { FormularioGenerarCalculoAutomatico } from './FormularioCalculoVacaciones'
interface SaldoVacacionesType {
  usuarioSaldoVacaciones: UsuarioCRUDType
  permisoSaldo: PermisoSimpleType
  accionCancelar: () => void
  accionCorrecta: () => void
}

export default function ModalSaldoVacaciones({
  permisoSaldo,
  usuarioSaldoVacaciones,
  accionCancelar,
}: SaldoVacacionesType) {
  const [generarCalculo, setGenerarCalculo] = useState<boolean>(false)
  const modificarGenerarCalculo = () => {
    setGenerarCalculo(!generarCalculo)
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
      {!generarCalculo ? (
        <ContenidoVacaciones
          permisoSaldo={permisoSaldo}
          usuarioSaldoVacaciones={usuarioSaldoVacaciones}
          modificarGenerarCalculo={() => {
            modificarGenerarCalculo()
          }}
          accionCancelar={() => {
            accionCancelar()
          }}
        />
      ) : (
        <FormularioGenerarCalculoAutomatico
          idUsuario={usuarioSaldoVacaciones.id}
          persona={usuarioSaldoVacaciones.persona}
          accionCancelar={() => {
            modificarGenerarCalculo()
          }}
          accionCorrecta={() => {
            modificarGenerarCalculo()
          }}
        />
      )}
    </Box>
  )
}
