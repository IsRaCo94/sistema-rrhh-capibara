workspace "Sistema de Recursos Humanos - CAPIBARA" {

  model {
    sistema_rrhh = softwareSystem "Sistema de Recursos Humanos" {
      description "Gestiona personal, asignación de puestos, asistencias y reportes"

      backend = container "API Backend" {
        description "Gestiona lógica, seguridad y acceso a datos"
        technology "NestJS"

        auth_module = component "Módulo de Autenticación" {
          description "Gestiona login y autorización"
          technology "NestJS Modules"
        }
        principal_module = component "Módulo Principal" {
          description "Gestiona el perfil de usuario"
          technology "NestJS Modules"
        }
        configuracion_module = component "Módulo de Configuración" {
          description "Gestiona la configuración de permisos, y datos de la institución"
          technology "NestJS Modules"
        }
        personal_module = component "Módulo de Personal" {
          description "Gestiona al personal de la institución"
          technology "NestJS Modules"
        }
        permisos_module = component "Módulo de Permisos" {
          description "Gestiona los permisos aprobados, rechados o pendientes"
          technology "NestJS Modules"
        }
        horarios_module = component "Módulo de Horarios" {
          description "Gestiona el tipo de horario asignado al personal"
          technology "NestJS Modules"
        }
        reportes_module = component "Módulo de Reportes" {
          description "Gestiona los reportes del personal como tambien de refrigerios"
          technology "NestJS Modules"
        }
        asistencias_module = component "Módulo de Asistencias" {
          description "Gestiona asistencias del personal"
          technology "NestJS Modules"
        }
        usuarios_module = component "Módulo de Usuarios" {
          technology "NestJS Modules"
        }

        auth_module -> usuarios_module "Valida usuario y roles"
        usuarios_module -> principal_module "Visita perfil de usuario"
        usuarios_module -> configuracion_module "Consulta las configuraciones del sistema"
        usuarios_module -> personal_module "Consulta la bandeja de personal"
        usuarios_module -> permisos_module "Consulta persimos"
        usuarios_module -> horarios_module "Consulta horarios asignados"
        usuarios_module -> reportes_module "Consulta reportes"
        usuarios_module -> asistencias_module "Consulta asistencias"
      }

      frontend = container "Frontend Web" {
            technology "Next.js + MUI"
            description "Interfaz de usuario para funcionarios y administradores del sistema"
      }

      frontend -> auth_module "Envía credenciales para iniciar sesión"
    }
  }

  views {
    component backend {
      title "Nivel 3: Diagrama de Componentes - Backend  - Sistema de Recursos Humanos 'CAPIBARA'"
      include *
      autolayout lr
    }

    theme default
  }

  configuration {
    scope softwareSystem
  }
}
