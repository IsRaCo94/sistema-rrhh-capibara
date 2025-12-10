workspace "Sistema de Recursos Humanos - CAPIBARA" {

    model {
        usuario = person "Usuario" {
            description "Usuario de sistema"
        }

        proveedor_ciudadania = softwareSystem "Ciudadanía Digital" {
            description "Sistema externo que autentica al Ciudadano Digital"
        }

        sistema_rrhh = softwareSystem "Sistema de Recursos Humanos" {
            description "Gestiona personal, asignación de puestos, asistencias y reportes"
        }

        usuario -> sistema_rrhh "Usan directamente el sistema"
        usuario -> proveedor_ciudadania "Autenticación y registro"
        proveedor_ciudadania -> sistema_rrhh "Proporciona acceso federado con token"

    }

    views {
        systemContext sistema_rrhh {
            title "Diagrama de Contexto - Sistema de Recursos Humanos 'CAPIBARA'"
            include *
            autolayout lr
        }

        theme default
    }

    configuration {
        scope softwareSystem
    }
}
