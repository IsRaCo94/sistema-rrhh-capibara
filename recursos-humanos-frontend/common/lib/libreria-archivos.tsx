import {
  PDFDocument,
  PDFArray,
  PDFDict,
  PDFName,
  PDFHexString,
  PDFStream,
} from 'pdf-lib'
interface FirmaArchivoType {
  [clave: string]: string
}
export class DataArchivo {
  static async formatear(file: File): Promise<string[][]> {
    return new Promise<string[][]>((resolve, reject) => {
      const reader = new FileReader()

      reader.onload = (event) => {
        const contenido = event.target?.result as string
        const lineas = contenido.split('\n')
        const keys = lineas[0]
          .replace(/\r/g, '')
          .split(',')
          .map((key) => key.trim())
        const datosFormateados: any[] = []

        for (let i = 1; i < lineas.length - 1; i++) {
          const valores = lineas[i]
            .replace(/\r/g, '')
            .split(',')
            .map((value) => value.trim())
          const JSONFormat: any = {}
          valores.forEach((value, index) => {
            JSONFormat[keys[index]] = value
          })
          datosFormateados.push(JSONFormat)
        }
        resolve(datosFormateados)
      }

      reader.onerror = () => {
        reject(new Error('Error al leer el archivo.'))
      }

      reader.readAsText(file)
    })
  }

  static async validarFormatoArchivo(
    file: File,
    tiposPermitidos: string[]
  ): Promise<boolean> {
    if (tiposPermitidos.length < 0) {
      return false
    }
    const FirmasMagicas: FirmaArchivoType = {
      PDF: '25504446',
      JPEG: 'ffd8ff',
      PNG: '89504e47',
    }
    return new Promise((resolve, reject) => {
      const fileReader = new FileReader()

      fileReader.onloadend = (e: any) => {
        const arrayBytes = new Uint8Array(e.target.result).subarray(0, 4) // Obtener los primeros 4 bytes
        let firmaMagica = ''
        for (let i = 0; i < arrayBytes.length; i++) {
          firmaMagica += arrayBytes[i].toString(16)
        }
        for (const archivo of tiposPermitidos) {
          const firma = FirmasMagicas[archivo.toUpperCase()]
          if (firmaMagica.startsWith(firma)) {
            resolve(true)
          }
        }
        resolve(false)
      }
      fileReader.onerror = () => {
        reject(false)
      }
      // Leer los primeros 4 bytes del archivo
      fileReader.readAsArrayBuffer(file.slice(0, 4))
    })
  }

  static async validarPdfJavascript(pdfBuffer: Buffer): Promise<boolean> {
    try {
      const documentoPdf = await PDFDocument.load(pdfBuffer)
      const catalogo = documentoPdf.catalog
      const openAction = catalogo.lookup(PDFName.of('OpenAction')) as PDFDict

      if (openAction && this.contieneJavascript(openAction)) {
        return true
      }

      const arrayPaginas = documentoPdf.getPages()
      for (const pagina of arrayPaginas) {
        const anotacionesArray = pagina.node.Annots()

        if (anotacionesArray instanceof PDFArray) {
          const anotaciones = anotacionesArray.asArray()

          for (const anotacionRef of anotaciones) {
            const anotacion = anotacionRef as PDFDict

            if (anotacion?.lookup) {
              const action = anotacion.lookup(PDFName.of('A')) as PDFDict
              if (action && this.contieneJavascript(action)) {
                return true
              }

              if (this.esCampoFormulario(anotacion)) {
                return true
              }
            }
          }
        }
      }

      return false
    } catch (error) {
      return true
    }
  }

  private static contieneJavascript(dict: PDFDict): boolean {
    const js = dict.lookup(PDFName.of('JS'))
    const javascript = dict.lookup(PDFName.of('JavaScript'))

    return (
      js instanceof PDFHexString ||
      js instanceof PDFStream ||
      javascript instanceof PDFHexString ||
      javascript instanceof PDFStream
    )
  }

  private static esCampoFormulario(annotation: PDFDict): boolean {
    const subtype = annotation.lookup(PDFName.of('Subtype'))
    return subtype instanceof PDFName && subtype.toString() === 'Widget'
  }
}
