import type { NextPage } from 'next'
import { siteName } from '../../common/utils'
import { LayoutLogin } from '@/common/components/layouts'
import LoginSesion from './InicioSesion'

const Index: NextPage = () => {
  return (
    <LayoutLogin title={siteName()}>
      <LoginSesion />
    </LayoutLogin>
  )
}

export default Index
