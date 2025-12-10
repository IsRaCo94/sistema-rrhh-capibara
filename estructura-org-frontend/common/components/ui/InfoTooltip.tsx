'use client'
import {
  Tooltip,
  tooltipClasses,
  TooltipProps,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { styled } from '@mui/material/styles'
import { FC, PropsWithChildren, useState } from 'react'
import { Icono } from './Icono'

interface Props {
  texto: string
}

export const InfoTooltip: FC<PropsWithChildren<Props>> = ({ texto = '' }) => {
  const [isOpen, setIsOpen] = useState<boolean>(false)

  const theme = useTheme()
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const HtmlTooltip = styled(({ className, ...props }: TooltipProps) => (
    <Tooltip
      {...props}
      classes={{ popper: className }}
      open={sm || xs ? isOpen : undefined}
    />
  ))(({ theme }) => ({
    [`& .${tooltipClasses.tooltip}`]: {
      backgroundColor: '#f5f5f9',
      color: 'rgba(0, 0, 0, 0.87)',
      maxWidth: 220,
      fontSize: theme.typography.pxToRem(12),
      border: '1px solid #dadde9',
    },
  }))

  const handleClick = () => {
    setIsOpen(!isOpen)
  }

  return (
    <HtmlTooltip title={texto} placement="right-start">
      <span onClick={handleClick}>
        <Icono color={'info'} fontSize="small">
          help_outline
        </Icono>
      </span>
    </HtmlTooltip>
  )
}
