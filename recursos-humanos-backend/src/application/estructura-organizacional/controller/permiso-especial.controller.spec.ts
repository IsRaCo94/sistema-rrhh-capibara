import { Test, TestingModule } from '@nestjs/testing'
import { PermisoEspecialController } from './permiso-especial.controller'

describe('PermisoEspecialController', () => {
  let controller: PermisoEspecialController

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PermisoEspecialController],
    }).compile()

    controller = module.get<PermisoEspecialController>(
      PermisoEspecialController
    )
  })

  it('should be defined', () => {
    expect(controller).toBeDefined()
  })
})
