import { Injectable } from '@nestjs/common'
import {
  PDFDocument,
  PDFArray,
  PDFDict,
  PDFName,
  PDFHexString,
  PDFStream,
} from 'pdf-lib'

@Injectable()
export class PdfValidarService {
  async validarPdfBase64(base64Pdf: string): Promise<boolean> {
    const pdfBuffer = Buffer.from(base64Pdf, 'base64')
    return await this.validarPdfJavascript(pdfBuffer)
  }

  async validarPdfJavascript(pdfBuffer: Buffer): Promise<boolean> {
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

  private contieneJavascript(dict: PDFDict): boolean {
    const js = dict.lookup(PDFName.of('JS'))
    const javascript = dict.lookup(PDFName.of('JavaScript'))

    return (
      js instanceof PDFHexString ||
      js instanceof PDFStream ||
      javascript instanceof PDFHexString ||
      javascript instanceof PDFStream
    )
  }

  private esCampoFormulario(annotation: PDFDict): boolean {
    const subtype = annotation.lookup(PDFName.of('Subtype'))
    return subtype instanceof PDFName && subtype.toString() === 'Widget'
  }
}
