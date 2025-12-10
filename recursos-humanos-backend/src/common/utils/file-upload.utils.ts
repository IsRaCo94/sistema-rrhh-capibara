import { PreconditionFailedException } from '@nestjs/common'
import { createHash } from 'crypto'
import dayjs from 'dayjs'
import { nanoid } from 'nanoid'
import { extname } from 'path'
import { TextService } from '../lib/text.service'

export const pdfFilter = (req, file, callback) => {
  if (
    file.mimetype === 'application/pdf' &&
    file.originalname.match(/\.(pdf|PDF)$/)
  ) {
    callback(null, true)
  } else {
    callback(
      new PreconditionFailedException(
        'Solo se permiten adjuntar archivos con extensión pdf.'
      ),
      false
    )
  }
}

export const imageFileFilter = (req, file, callback) => {
  if (!file.originalname.match(/\.(jpg|JPG|jpeg|JPEG|png|PNG)$/)) {
    return callback(
      new PreconditionFailedException('El formato de la imágen es incorrecto.'),
      false
    )
  }
  callback(null, true)
}

export const editFileName = (req, file, callback) => {
  const name = cleanText(file.originalname).split('.')[0]
  const fileExtName = extname(file.originalname)
  const randomName = nanoid()
  callback(null, `${name}-${randomName}${fileExtName}`)
}

export const cleanFileName = (req, file, callback) => {
  const name = cleanText(file.originalname)
  const fileExtName = extname(file.originalname)
  callback(null, `${name}${fileExtName}`)
}

export const randomFileName = (req, file, callback) => {
  const fileExtName = extname(file.originalname)
  const randomName = nanoid()
  callback(null, `${randomName}${dayjs().format('DD-MM-YYYY')}${fileExtName}`)
}

export const uuidName = (req, file, callback) => {
  const fileExtName = extname(file.originalname)
  const uuid = TextService.generateUuid()
  callback(null, `${uuid}${fileExtName}`)
}

export const cleanText = (text: string) => {
  // eslint-disable-next-line no-useless-escape
  const caracteresEspeciales = /[&\/\\#,;+()$~%'":*?¿<>{}¬!¡´`^|]|\[|\]/g
  const cadenaUnicode = /[\u0300-\u036f]/g
  let name = text.replace(caracteresEspeciales, '')
  name = name.normalize('NFD').replace(cadenaUnicode, '')
  name = name.replace(/ /g, '_')
  return name
}

export const sha256 = (base64) => {
  return createHash('sha256').update(base64).digest('hex')
}

export const sha512 = (base64) => {
  return createHash('sha512').update(base64).digest('hex')
}

export const pdfFileFilter = (req, file, callback) => {
  if (file.mimetype === 'application/pdf') {
    callback(null, true)
  } else {
    callback(new Error('Solo se permiten archivos PDF'), false)
  }
}

export function TAMANO_MAX_MB_PDF() {
  return {
    MAX_MB_CADA_ARCHIVO: 5, // 👈 máximo 5 MB por archivo PDF
  }
}
