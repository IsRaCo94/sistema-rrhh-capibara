import { test } from '@playwright/test'

test.describe(`Configuraciones flujo`, () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:8123/login')
    await page.getByLabel('Usuario').click()
    await page.getByLabel('Usuario').fill('mmamani')
    await page.getByLabel('Usuario').press('Tab')
    await page.getByLabel('Contraseña').fill('123')
    await page.getByRole('button', { name: 'Iniciar Sesión' }).click()
  })

  test('Ingresar rol RRHH - Config flujo', async ({ page, isMobile }) => {
    await test.step('Ir a modo RRHH', async () => {
      // await page.goto('http://localhost:8123/admin/asistencia/mi-asistencia');
      await page.locator('button').filter({ hasText: 'expand_more' }).click()
      await page.getByText('Recursos Humanos', { exact: true }).click()
      // await page.goto('http://localhost:8123/admin/gestion-asistencias/asistencias');
      if (isMobile) await page.getByRole('button', { name: 'menu' }).click()
      await page.getByRole('button', { name: 'Configuración' }).click()
      await page.getByLabel('Periodos Cierre Asistencia').click()
      // await page.goto('http://localhost:8123/admin/fecha-corte');
    })
    await test.step('actualizar gestion de horarios', async () => {
      await page.getByRole('button', { name: 'Ver Gestión' }).click()
      await page.getByRole('button', { name: 'Actualizar estados' }).click()
      await page.locator('h2').getByRole('button').click()
    })
    await test.step('Ir a organigrama', async () => {
      await page.getByLabel('Gestiones').click()
      await page.goto('http://localhost:8123/admin/gestiones')
      await page.getByRole('button', { name: 'Ver Organigrama' }).click()
      await page
        .getByText(
          'DGEmore_vertDIRECCION GENERAL EJECUTIVAaddAAImore_vertAREA DE AUDITORIA'
        )
        .click()
      await page.getByRole('button', { name: 'Encontrar centro' }).click()
      await page.getByRole('button', { name: 'Alejar' }).click()
      await page.getByRole('button', { name: 'Alejar' }).click()
      await page.getByRole('button', { name: 'Alejar' }).click()
      await page.getByRole('button', { name: 'Alejar' }).click()
      await page.getByRole('button', { name: 'Alejar' }).click()
    })
    await test.step('Crear configuracion de flujo', async () => {
      await page
        .locator('header')
        .filter({ hasText: 'UPATmore_vert' })
        .getByLabel('Opciones')
        .click()
      await page.getByRole('heading', { name: 'Configuraciones' }).click()
      await page.getByRole('tab', { name: 'Flujo aprobaciones' }).click()
      await page
        .getByRole('button', { name: 'Actualizar', exact: true })
        .click()
      await page
        .getByRole('button', { name: 'Agregar Configuración de Flujo' })
        .click()
      await page.getByLabel('Áreas dependientes').click()
      await page
        .getByRole('option', { name: 'AREA DE MANTENIMIENTO Y' })
        .click()
      await page.getByLabel('Tipos de permisos').click()
      await page.getByRole('option', { name: 'LICENCIA', exact: true }).click()
      await page.getByLabel('Tipos de permisos').click()
      await page.getByRole('option', { name: 'OMISIÓN' }).click()
      await page.getByLabel('Para:').click()
      await page.getByRole('option', { name: 'INMEDIATO SUPERIOR' }).click()
      await page.getByRole('button', { name: 'Guardar' }).click()
    })
    await test.step('filtrar - editar', async () => {
      await page.locator('button').filter({ hasText: 'search' }).click()
      await page.getByPlaceholder('Buscar..').click()
      await page.getByPlaceholder('Buscar..').fill('inme')
      await page.locator('#editarFlujo-1').click()
      await page.getByRole('button', { name: 'Aceptar' }).click()
      await page.getByLabel('Editar').nth(1).click()
      await page.getByRole('button', { name: 'Guardar' }).click()
    })
  })

  test.afterEach(async ({ page }) => {
    await page.locator('button').filter({ hasText: 'expand_more' }).click()
    await page.getByRole('menuitem', { name: 'Cerrar sesión' }).click()
    await page.getByRole('button', { name: 'Sí, cerrar sesión' }).click()
    await page.goto('http://localhost:8123/login')
    await page.getByRole('img', { name: 'Sistema de Recursos Humanos' }).click()
  })
})
