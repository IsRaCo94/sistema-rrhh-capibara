export const convertBase64ToBlob = (base64Image: string) => {
  const binaryImage = window.atob(base64Image)

  // Convertir la representación binaria en un arreglo de bytes
  const byteArray = new Uint8Array(binaryImage.length)
  for (let i = 0; i < binaryImage.length; i++) {
    byteArray[i] = binaryImage.charCodeAt(i)
  }

  // Crear un Blob a partir del arreglo de bytes
  const blob = new Blob([byteArray], { type: 'image/jpeg' })
  return blob
}

export const convertBase64ToFile = (base64Image: string, nombre: string) => {
  const file = new File([base64Image], nombre, { type: 'image/jpeg' })
  return file
}
