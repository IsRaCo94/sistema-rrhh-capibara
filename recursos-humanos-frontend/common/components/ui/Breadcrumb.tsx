import { Breadcrumbs, Typography, styled, useTheme } from '@mui/material'
import Link from 'next/link'
import NavigateNextIcon from '@mui/icons-material/NavigateNext'
import { BreadcrumbsType } from '../../types'

export interface BreadcrumbType {
  breadcrumbsData: Array<BreadcrumbsType>
  titulo: string
}

export const Breadcrumb = ({ breadcrumbsData, titulo }: BreadcrumbType) => {
  const theme = useTheme()
  const BreadcrumbsName = styled('a')`
    text-decoration: none;
    color: ${theme.palette.mode === 'light'
      ? theme.palette.text.primary
      : theme.palette.text.secondary};
    transition: ease-in-out;

    &:hover {
      color: ${theme.palette.primary.main};
      text-decoration: underline;
    }
  `
  return (
    <Breadcrumbs
      separator={<NavigateNextIcon fontSize="small" />}
      aria-label="breadcrumb"
    >
      {breadcrumbsData.map((breadcrumb, index) => (
        <Link
          key={index}
          href={breadcrumb.url}
          style={{ textDecoration: 'none' }}
        >
          <BreadcrumbsName>{breadcrumb.nombre}</BreadcrumbsName>
        </Link>
      ))}
      <Link href={`#`} style={{ textDecoration: 'none' }} aria-current="page">
        <Typography variant="subtitle2" color="text.primary">
          {titulo}
        </Typography>
      </Link>
    </Breadcrumbs>
  )
}
