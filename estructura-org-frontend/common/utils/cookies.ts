import Cookies, { CookieAttributes } from 'js-cookie'
import { imprimir } from './imprimir'

// Prefijo para evitar conflictos con otros sistemas
const COOKIE_PREFIX = 'eo_'

export const guardarCookie = (
  key: string,
  value: string,
  options?: CookieAttributes
) => {
  const prefixedKey = COOKIE_PREFIX + key
  Cookies.set(prefixedKey, value, options)
  imprimir(`🍪 ✅`, prefixedKey, value)
}

export const leerCookie = (key: string): string | undefined => {
  const prefixedKey = COOKIE_PREFIX + key
  return Cookies.get(prefixedKey)
}

export const eliminarCookie = (key: string) => {
  const prefixedKey = COOKIE_PREFIX + key
  imprimir(`🍪 🗑`, prefixedKey)
  return Cookies.remove(prefixedKey)
}

export const eliminarCookies = () => {
  Object.keys(Cookies.get()).forEach((cookieName) => {
    if (cookieName.startsWith(COOKIE_PREFIX)) {
      imprimir(`🍪 🗑`, cookieName)
      Cookies.remove(cookieName)
    }
  })
}
