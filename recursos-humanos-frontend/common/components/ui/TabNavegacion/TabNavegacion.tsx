import { Box, Tab, Tabs, Typography, useTheme } from '@mui/material'
import { useState } from 'react'
import { Icono } from '../Icono'

export type TabNavegacionItem = {
  label: string
  icon?: string
  onClick?: () => void
}

type Props = {
  items: TabNavegacionItem[]
  ocultarIconos?: boolean
  itemSeleccionado?: number
  onChange?: (newTabIndex: number) => Promise<boolean>
}

export const TabNavegacion = ({
  items,
  ocultarIconos,
  itemSeleccionado,
  onChange,
}: Props) => {
  const [tabIndex, setTabIndex] = useState<number>(
    typeof itemSeleccionado !== 'undefined' ? itemSeleccionado : 0
  )
  const theme = useTheme()

  const handleTabChange = async (
    event: React.SyntheticEvent,
    newTabIndex: number
  ) => {
    const onItemClick = items[newTabIndex].onClick
    if (onItemClick) onItemClick()

    if (onChange) {
      const success = await onChange(newTabIndex)
      if (success) {
        setTabIndex(newTabIndex)
      }
      return
    }
    setTabIndex(newTabIndex)
  }

  return (
    <Box
      width={'100%'}
      sx={{
        display: 'flex',
        justifyContent: 'flex-start',
        alignItems: 'center',
      }}
      py={2}
    >
      <Tabs
        value={tabIndex}
        onChange={handleTabChange}
        variant="scrollable"
        scrollButtons
        allowScrollButtonsMobile
        aria-label="scrollable force tabs"
      >
        {items.map((item, itemIndex) => (
          <Tab
            key={itemIndex}
            label={
              <Box>
                {item.icon && (
                  <Icono
                    fontSize={'small'}
                    sx={{ m: 0, p: 0, overflow: 'hidden', height: '16px' }}
                  >
                    {item.icon}
                  </Icono>
                )}
                <Typography
                  variant="subtitle2"
                  component={'span'}
                  sx={{ ml: item.icon ? 1 : 0 }}
                >
                  {item.label}
                </Typography>
              </Box>
            }
            icon={
              ocultarIconos || !item.icon ? undefined : (
                <Icono>{item.icon}</Icono>
              )
            }
            sx={{
              borderBottom: `2px solid ${theme.palette.background.default}`,
              '&:hover': {
                color: theme.palette.primary.main,
              },
            }}
          />
        ))}
      </Tabs>
    </Box>
  )
}
