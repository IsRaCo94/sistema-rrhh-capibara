import { FC } from 'react'
import { ArchivoType } from '../form/FormInputFile'
// import { ArchivoType } from '../form/FormInputFile'

interface PdfProp {
  archivo: ArchivoType | undefined | null
  // archivo: any | undefined | null
}

const PdfPreview: FC<PdfProp> = ({ archivo }) => {
  return (
    <>
      {archivo?.imgUrlLocal && (
        <iframe
          title={archivo.nombre}
          src={archivo.imgUrlLocal}
          width="100%"
          max-width="800px"
          height="900px"
        />
      )}
    </>
  )
}

export default PdfPreview
