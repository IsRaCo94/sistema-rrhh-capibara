import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { imprimir } from './common/utils/imprimir'

export const middleware = (req: NextRequest) => {
  const token = req.cookies.get('token')
  imprimir(`token: ${token?.value ? token?.value : 'No inició sesión'}`)
  imprimir('ruta: ', req.nextUrl.pathname)

  try {
    if (req.nextUrl.pathname == '/') {
      if (token?.value) {
        const url = req.nextUrl.clone()
        url.pathname = '/admin/home'
        return NextResponse.redirect(url)
      } else {
        const url = req.nextUrl.clone()
        url.pathname = '/login'
        return NextResponse.redirect(url)
      }
    }
    // Permitir acceso a "/inicio" sin token
    if (req.nextUrl.pathname === '/inicio') {
      // if (token?.value) {
      //   const url = req.nextUrl.clone()
      //   url.pathname = '/admin/home'
      //   return NextResponse.redirect(url)
      // } else {
      return NextResponse.next()
      // }
    }

    if (req.nextUrl.pathname == '/login') {
      if (token?.value) {
        const url = req.nextUrl.clone()
        url.pathname = '/admin/home'
        return NextResponse.redirect(url)
      } else {
        return NextResponse.next()
      }
    }

    if (req.nextUrl.pathname.startsWith('/admin')) {
      if (token?.value) {
        return NextResponse.next()
      } else {
        const url = req.nextUrl.clone()
        url.pathname = '/login'
        return NextResponse.redirect(url)
      }
    }

    return NextResponse.next()
  } catch (e) {
    imprimir(`Error verificando token en middleware`, e)
    const url = req.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }
}

// Supports both a single string value or an array of matchers.
export const config = {
  matcher: ['/', '/login', '/admin/:path*', '/inicio'],
}
