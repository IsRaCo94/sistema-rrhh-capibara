export const getValidIcon = (
  huella: string
): 'total' | 'nuevo' | 'parcial' | undefined => {
  const iconValue = huella.toLowerCase()
  return iconValue === 'total' ||
    iconValue === 'nuevo' ||
    iconValue === 'parcial'
    ? (iconValue as 'total' | 'nuevo' | 'parcial')
    : undefined
}
