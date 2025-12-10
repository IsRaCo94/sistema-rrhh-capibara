import { Controller, Get, ServiceUnavailableException } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import {
  HealthCheckService,
  HttpHealthIndicator,
  HealthCheck,
  TypeOrmHealthIndicator,
  HealthCheckResult,
  HealthIndicatorFunction,
} from '@nestjs/terminus'
@ApiTags('health')
@Controller()
export class ControllerController {
  constructor(
    private health: HealthCheckService,
    private http: HttpHealthIndicator,
    private db: TypeOrmHealthIndicator
  ) {}

  @Get('health.services')
  @HealthCheck()
  async check_Services() {
    try {
      const checks: HealthIndicatorFunction[] = []

      checks.push(() => this.db.pingCheck('database'))

      if (process.env.OIDC_ISSUER) {
        checks.push(() =>
          this.http.pingCheck(
            'Proveedor Cd3',
            `${process.env.OIDC_ISSUER}/estado`
          )
        )
      } else {
        checks.push(async () => ({
          'Proveedor Cd3': {
            status: 'down',
            message: 'Variable de entorno para proveedor no configurada.',
          },
        }))
      }

      const result: HealthCheckResult = await this.health.check(checks)
      return {
        overallStatus: result.status,
        checks: result.details,
      }
    } catch (error) {
      if (error instanceof ServiceUnavailableException) {
        const responsePayload = error.getResponse()
        if (
          responsePayload &&
          typeof (responsePayload as any).status === 'string' &&
          (responsePayload as any).details !== undefined
        ) {
          const healthCheckResult = responsePayload as HealthCheckResult
          const customErrorResponse = {
            overallStatus: healthCheckResult.status,
            checks: healthCheckResult.details,
          }
          return customErrorResponse
        }
      }
      throw error
    }
  }
}
