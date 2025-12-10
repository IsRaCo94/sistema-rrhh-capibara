export const convertBase64ToBlob = (base64Image: string) => {
  if (typeof window === 'undefined') {
    throw new Error(
      'No se puede convertir la imagen en base64 a Blob en un entorno sin window'
    )
  }
  const binaryImage = window.atob(base64Image)
  const byteArray = new Uint8Array(binaryImage.length)
  for (let i = 0; i < binaryImage.length; i++) {
    byteArray[i] = binaryImage.charCodeAt(i)
  }

  return new Blob([byteArray], { type: 'image/jpeg' })
}
