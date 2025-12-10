import { ExtentionMimeType, MimeTypes } from '../types/mimeTypes'

export const descargarBlob = <T extends ExtentionMimeType>(
  blob: Blob,
  nombre: string,
  extension: T
) => {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(
    new Blob([blob], { type: MimeTypes[extension] })
  )
  link.download = nombre
  link.click()
  URL.revokeObjectURL(link.href)
  link.remove()
}

export const descargarPdfBase = <T extends ExtentionMimeType>(
  base64Data: any,
  nombre: string,
  extension: T
) => {
  const link = document.createElement('a')
  // Convertir los datos base64 a un enlace de datos (data URI)
  const pdfDataUri = `${base64Data}`
  link.href = pdfDataUri
  link.download = `${nombre}${extension}`
  link.click()
  URL.revokeObjectURL(link.href)
  link.remove()
}
