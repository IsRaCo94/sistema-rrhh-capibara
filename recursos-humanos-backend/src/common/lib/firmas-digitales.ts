import { TiposArchivos } from '../constants/index'

export const FirmasDigitales = [
  {
    tipoArchivo: TiposArchivos.PNG,
    numeroMagicoHexadecimal: '89 50 4E 47 0D 0A 1A 0A',
    descripcion: 'Portable Network Graphics',
  },
  {
    tipoArchivo: TiposArchivos.JPEG,
    numeroMagicoHexadecimal: 'FF D8 FF',
    descripcion: 'Joint Photographic Experts Group',
  },
  {
    tipoArchivo: TiposArchivos.GIF,
    numeroMagicoHexadecimal: '47 49 46 38 39 61',
    descripcion: 'Graphics Interchange Format (GIF89a)',
  },
  {
    tipoArchivo: TiposArchivos.PDF,
    numeroMagicoHexadecimal: '25 50 44 46',
    descripcion: 'Portable Document Format',
  },
  {
    tipoArchivo: TiposArchivos.ZIP,
    numeroMagicoHexadecimal: '50 4B 03 04',
    descripcion: 'ZIP archive',
  },
  {
    tipoArchivo: TiposArchivos.RAR,
    numeroMagicoHexadecimal: '52 61 72 21 1A 07 00',
    descripcion: 'RAR archive',
  },
  {
    tipoArchivo: TiposArchivos.BMP,
    numeroMagicoHexadecimal: '42 4D',
    descripcion: 'Bitmap image',
  },
  {
    tipoArchivo: TiposArchivos.TIFF,
    numeroMagicoHexadecimal: '49 20 49',
    descripcion: 'Tagged Image File Format (for little-endian)',
  },
  {
    tipoArchivo: TiposArchivos.TIFF,
    numeroMagicoHexadecimal: '4D 4D 00 2A',
    descripcion: 'Tagged Image File Format (for big-endian)',
  },
  {
    tipoArchivo: TiposArchivos.MP3,
    numeroMagicoHexadecimal: '49 44 33',
    descripcion: 'MPEG Audio Layer III (MP3)',
  },
  {
    tipoArchivo: TiposArchivos.WAV,
    numeroMagicoHexadecimal: '52 49 46 46',
    descripcion: 'Waveform Audio File Format',
  },
  {
    tipoArchivo: TiposArchivos.WEBP,
    numeroMagicoHexadecimal: '52 49 46 00',
    descripcion: 'WebP image format',
  },
  {
    tipoArchivo: TiposArchivos.MOV,
    numeroMagicoHexadecimal: '66 74 79 70',
    descripcion: 'QuickTime Movie',
  },
  {
    tipoArchivo: TiposArchivos.AVI,
    numeroMagicoHexadecimal: '52 49 46 41',
    descripcion: 'Audio Video Interleave',
  },
  {
    tipoArchivo: TiposArchivos.APK,
    numeroMagicoHexadecimal: '50 4B 03 04',
    descripcion: 'Android Package',
  },
  {
    tipoArchivo: TiposArchivos.ISO,
    numeroMagicoHexadecimal: '43 44 30 30',
    descripcion: 'ISO 9660 Image',
  },
  {
    tipoArchivo: TiposArchivos.SVG,
    numeroMagicoHexadecimal: '3C 73 76 67',
    descripcion: 'Scalable Vector Graphics',
  },
  {
    tipoArchivo: TiposArchivos.HTML,
    numeroMagicoHexadecimal: '3C 21 44 15 0A',
    descripcion: 'HTML document (often starts with <!DOCTYPE html>)',
  },
]
