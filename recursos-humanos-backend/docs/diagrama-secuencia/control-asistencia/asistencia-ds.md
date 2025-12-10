## Metodo crear() [POST]

```mermaid
sequenceDiagram
    actor Usuario
    participant AC as Asistencia Controller
    participant AS as Asistencia Services
    participant AR as Asistencia Repository
    participant DB as DB_PSQL

    Usuario->>AC: crear()  <br>  http://localhost:3000/api/asistencias

    activate AC
        activate AC
        AC-->>Usuario: mensaje: Error de validación
        deactivate AC

        activate AC
        AC-)AS: getUser/usuario auditoria <br> crear()
        deactivate AC

        activate AS
            activate AS
            AS-)AC: NotFoundException()
            deactivate AS
            activate AS

            AC-->>Usuario: mensaje: Ocurrio un error desconocido

            AS-)AR: crear()
            deactivate AS

            activate AR
                activate AR
                AR-)DB: Crear asistencia
                deactivate AR

                activate DB
                DB-->>AR: Confirma almacenamiento
                deactivate DB
                AR-->>AS: retorna resultado
            deactivate AR
            AS-->>AC: Devuelve respuesta
        deactivate AS
        AC-->>Usuario: mensaje: Registro creado con éxito!

    deactivate AC
```

## Metodo listar() [GET]

```mermaid
sequenceDiagram
    actor Usuario
    participant AC as Asistencia Controller
    participant AS as Asistencia Services
    participant AR as Asistencia Repository
    participant DB as DB_PSQL

    Usuario->>AC: listar()  <br>  http://localhost:3000/api/asistencias

    activate AC
        activate AC
        AC-)AS: listar()
        deactivate AC

        activate AS
            activate AS
            AS-)AR: listar() <br> actualizarDatosCron()
            deactivate AS

            activate AR
                activate AR
                AR->>+DB: Obtener asistencias
                deactivate AR
                AR->>+DB: filtrar
                DB-->>-AR: retornar datos filtrados

                DB-->>-AR: retornar lista de datos
                AR-->>AS: retornar lista/filtro por intervalo de fechas,
            deactivate AR
            AS-->>AC: Devolver respuesta
        deactivate AS

        AC-->>Usuario: mensaje: Registro(s) obtenido(s) con éxito!
    deactivate AC
```

## Metodo generarFichasAsistencias() [GET]

```mermaid
sequenceDiagram
    actor Usuario
    participant AC as Asistencia Controller
    participant AS as Asistencia Services
    participant AR as Asistencia Repository
    participant FCR as Fecha Corte Repository
    participant AHS as Asignación Horarios Services

    Usuario->>AC: generarFichasAsistencias()  <br>  http://localhost:3000/api/generarAsistencias

    activate AC
        activate AC
        AC-)AS: generarDiaDeAsistencia()
        deactivate AC

        activate AS
            activate AS
            AS-->>AC: NotFoundException()
            AC-->>Usuario: mensaje: No hay usuarios asignados a un horario

            AS-->>AC: NotFoundException()
            AC-->>Usuario: mensaje: El usuario no tiene una asignacion de horario

            AS-->>AC: NotFoundException()
            AC-->>Usuario: mensaje: Ya existen las fichas de asistencia

            AS->>AHS: obtenerAsignacionDeUsuario()
            deactivate AS

            activate AHS
            AHS-->>AS: retornar usuarios asignados a un horario
            deactivate AHS

            critical Generar día de asistencia
                AS->>AS: buscarFichasDeAsistenciasIguales()

                activate AS
                AS->>FCR: obtieneFechaCorteActivoPorFecha()
                deactivate AS

                activate FCR
                FCR-->>AS: retornar fecha de corte
                deactivate FCR
            end

            AS-->>AC: Devolver respuesta
        deactivate AS

        AC-->>Usuario: mensaje: Registro(s) obtenido(s) con éxito!
    deactivate AC
```

## Metodo listarAsistenciaPersonal() [GET]

```mermaid
sequenceDiagram
    actor Usuario
    participant AC as Asistencia Controller
    participant AS as Asistencia Services
    participant AR as Asistencia Repository
    participant DB as DB_PSQL

    Usuario->>AC: listarAsistenciaPersonal()  <br>  http://localhost:3000/api/asistencias/:id

    activate AC
        activate AC
        AC-)AS: listarAsistenciaPersonal()
        deactivate AC

        activate AS
            activate AS
            AS-)AS: actualizarDatosAsistencia()
            AS-)AR: listarAsistenciaPersonal()
            deactivate AS

            activate AR
                activate AR
                AR->>+DB: Obtener asistencias
                deactivate AR

                AR->>+DB: filtrar
                DB-->>-AR: retornar datos filtrados

                DB-->>-AR: retornar lista de datos
                AR-->>AS: retornar asistencias

            deactivate AR
            AS-->>AC: Devuelve respuesta
        deactivate AS
        AC-->>Usuario: mensaje: egistro(s) obtenido(s) con éxito!

    deactivate AC
```

## Metodo generarReporteAsistencia() [GET]

```mermaid
sequenceDiagram
    actor Usuario
    participant AC as Asistencia Controller
    participant AS as Asistencia Services
    participant AR as Asistencia Repository
    participant DB as DB_PSQL

    Usuario->>AC: generarReporteAsistencia()  <br>  http://localhost:3000/api/asistencias/reporte/pdf

    activate AC
        activate AC
        AC-)AS: new Readable() <br>crearReporteAsistenciaPDF()
        deactivate AC

        activate AS
            activate AS
            AS-)AR: listar() <br> Listar asistencia
            deactivate AS

            activate AR
                activate AR
                AR->>+DB: Obtener asistencias
                deactivate AR

                DB-->>-AR: retornar lista de datos
                AR-->>AS: retornar asistencias

                activate AS
                AS-->>AS: Contruir reporte PDF
                deactivate AS

            deactivate AR
            AS-->>AC: retornar reporte PDF construido en <br> HTMLPdfService.generateBuffer(html)
        deactivate AS
        AC-->>Usuario: View PDF generado.

    deactivate AC
```
