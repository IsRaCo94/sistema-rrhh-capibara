import { Test, TestingModule } from '@nestjs/testing'
import { PermisoEspecialService } from './permiso-especial.service'

describe('PermisoEspecialService', () => {
  let service: PermisoEspecialService

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PermisoEspecialService],
    }).compile()

    service = module.get<PermisoEspecialService>(PermisoEspecialService)
  })

  it('should be defined', () => {
    expect(service).toBeDefined()
  })
})
