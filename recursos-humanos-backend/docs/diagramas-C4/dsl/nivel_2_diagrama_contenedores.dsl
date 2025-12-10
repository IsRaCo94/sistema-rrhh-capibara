workspace "Sistema de Recursos Humanos - CAPIBARA" {

    model {
        sistema_rrhh = softwareSystem "Sistema de Recursos Humanos - CAPIBARA" {
            description "Gestiona personal, asignación de puestos, asistencias y reportes"

            frontend = container "Frontend Web" {
                technology "Next.js + MUI"
                description "Interfaz de usuario para funcionarios y administradores del sistema"
            }

            backend = container "API Backend" {
                technology "NestJS"
                description "Gestiona la lógica de negocio, la seguridad y el acceso a datos"
            }

            database = container "Base de Datos" {
                technology "PostgreSQL"
                description "Almacena usuarios, asistencias, periodos, configuraciones, etc."
            }
            frontend -> backend "Hace peticiones HTTP (REST)"
            backend -> database "Lee y escribe datos"
            backend -> frontend "Devuelve vistas de acuerdo a petición"
            database -> backend "Devuelve vistas"
        }
        biometricos_agetic = softwareSystem "Biométricos Agetic" {
            description "Servicio para obtener marcaciones de lectores biométricos Agetic"
        }
        biometricos_zkteco = softwareSystem "Componente de Comunicación" {
            description "Servicio para obtener comunicación y marcaciones de lectores biométricos Zkteco"
        }
        segip_service = softwareSystem "Servicio SEGIP" {
            description "Servicio para ls consulta de datos de identidad"
        }
        wara_service = softwareSystem "Sistema Wara" {
            description "Servicio para la organización jerarquica de la institución"
        }
        carbone = softwareSystem "Carbone" {
            description "Servicio para la generación de documentos pdf"
        }
        mensajeria = softwareSystem "Mensajeria" {
            description "Servicio para el envío de correos"
        }
        verificador_firmas = softwareSystem "Verificador de Firmas" {
            description "Servicio para la verificación de firmas de documentos"
        }
        feriados = softwareSystem "Servicio para Feriados" {
            description "Servicio para la obtención de feriados nacionales y mundiales"
        }
        reportes = softwareSystem "Servicio Reporteador" {
            description "Servicio para generar documentos pdf"
        }
        backend -> biometricos_agetic "Consulta las marcaciones registradas"
        backend -> biometricos_zkteco "Consulta las marcaciones registradas"
        backend -> segip_service "Consulta datos de identidad via API REST"
        backend -> wara_service "Consulta de puestos jerarquicos de la institución"
        backend -> carbone "Consulta servicios para generar documentos pdf"
        backend -> mensajeria "Consulta servicios para el envío de correos"
        backend -> verificador_firmas "Consulta servicios para verificar firmas"
        backend -> feriados "Consulta los feriados nacionales y mundiales"
        backend -> reportes "Consulta servicios para generar documentos pdf"
    }

    views {
        container sistema_rrhh {
            title "Nivel 2: Diagrama de Contenedores - Sistema de Recursos Humanos CAPIBARA"
            include *
            autolayout lr
        }

        theme default
    }

    configuration {
        scope softwareSystem
    }
}
