import { Injectable } from '@nestjs/common'
import htmlToPdfmake from 'html-to-pdfmake'
import jsdom from 'jsdom'
import pdfMake from 'pdfmake/build/pdfmake'
import fs from 'fs'
import { Buffer } from 'buffer'
import pdfFonts from 'pdfmake/build/vfs_fonts'
import {
  DynamicContent,
  Margins,
  PageOrientation,
  PageSize,
} from 'pdfmake/interfaces'

const pdf = pdfMake
pdf.vfs = pdfFonts.pdfMake.vfs

const { JSDOM } = jsdom
const { window } = new JSDOM('')

@Injectable()
export class HTMLPdfService {
  static generate(template: string) {
    const html = htmlToPdfmake(template, { window })
    const docDefinition = {
      content: [html],
      ...this.pdfContent(),
      footer: function footer(currentPage, pageCount) {
        return {
          text: `Página ${currentPage.toString()} de ${pageCount}`,
          alignment: currentPage % 2 === 0 ? 'left' : 'right',
          style: 'normalText',
          margin: [40, 10, 40, 10],
        }
      } as DynamicContent,
    }
    const a = pdf.createPdf(docDefinition)
    return a
  }

  /**
   * Metodo que retorna un documento pdf en base64 a partir de html
   * @param template string plantilla html
   * @returns Promise
   */
  static generateBase64(template: string) {
    const pdfDoc = this.generate(template)
    return new Promise((resolve, reject) => {
      pdfDoc.getBase64((data) => {
        if (!data) reject()
        resolve(data)
      })
    })
  }

  /**
   * Metodo que retorna un documento pdf como buffer a partir de html
   * @param template string plantilla html
   * @returns Promise
   */
  static generateBuffer(template: string) {
    const pdfDoc = this.generate(template)
    return new Promise((resolve, reject) => {
      pdfDoc.getBuffer((buffer) => {
        if (!buffer) reject()
        resolve(buffer)
      })
    })
  }

  static generateStream(template) {
    const pdfDoc = this.generate(template)
    return pdfDoc.getStream()
  }

  static pdfContent() {
    const pageSize = 'A4' as PageSize
    const pageOrientation = 'landscape' as PageOrientation
    const pageMargins = [40, 60, 40, 60] as Margins
    return {
      pageSize,
      pageOrientation,
      pageMargins,
    }
  }

  static convertirArchivoABase64(rutaArchivo: string): string {
    try {
      const data = fs.readFileSync(rutaArchivo)
      return data.toString('base64')
    } catch (error) {
      return 'No se logró obtener el archivo'
    }
  }

  static convertirBase64Buffer(base64String: string): Buffer {
    return Buffer.from(base64String, 'base64')
  }
}
