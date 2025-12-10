## Metodo Crear() [POST]

```mermaid
sequenceDiagram
    actor Usuario
    participant AHC as Asignación Horarios Controller
    participant AHS as Asignación Horarios Services
    participant AHR as Asignación Horarios Repository
    participant DB as DB_PSQL

    Usuario->>AHC: Crear()  <br>  http://localhost:3000/api/asignacion-horarios

    activate AHC
        activate AHC
        AHC-->>+Usuario: mensaje: Error de validación
        deactivate AHC

        activate AHC
        AHC-)AHS: getUser()/usuario auditoria <br> Crear()
        deactivate AHC

        activate AHS
            activate AHS
            AHS-)AHR: Crear()
            deactivate AHS

            activate AHR
                activate AHR
                AHR-)DB: getUsers()
                deactivate AHR
                activate DB
                DB-->>AHR: usuarios
                deactivate DB

                activate AHR
                AHR-)DB: Almacenar asiganción horarios
                deactivate AHR
                activate DB
                DB-->>AHR: Confirma almacenamiento
                deactivate DB

                AHR-->>AHS: Retorna resultado asignación Horario
            deactivate AHR

            AHS-->>AHC: Devuelve respuesta
        deactivate AHS

        AHC-->>Usuario: mensaje: Registro creado con exito!
    deactivate AHC
```

## Metodo crearConOrganizacion() [POST]

```mermaid
sequenceDiagram
    actor Usuario
    participant AHC as Asignación Horarios Controller
    participant AHS as Asignación Horarios Services
    participant AHR as Asignación Horarios Repository
    participant DB as DB_PSQL

    Usuario->>AHC: crearConOrganizacion()  <br>  http://localhost:3000/api/asignacion-horarios/organizacion

    activate AHC
        activate AHC
        AHC-->>Usuario: mensaje: Error de validación
        deactivate AHC

        activate AHC
        AHC->>AHS: getUser()/usuario auditoria <br> crearConOrganizacion()
        deactivate AHC

        activate AHS
            activate AHS
            AHS->>AHR: crearConOrganizacion()
            deactivate AHS

            activate AHR
                activate AHR
                AHR-)DB: getUsers()
                deactivate AHR
                activate DB
                DB-->>AHR: usuarios
                deactivate DB

                activate AHR
                AHR-)DB: Almacenar asiganción horarios
                deactivate AHR
                activate DB
                DB-->>AHR: Confirma almacenamiento
                deactivate DB

                AHR-->>AHS: Retorna resultado asignación Horario
            deactivate AHR
            AHS-->>AHC: Devuelve respuesta

        deactivate AHS
        AHC-->>Usuario: mensaje: Registro creado con exito!

    deactivate AHC
```

## Metodo crearTodo() [POST]

```mermaid
sequenceDiagram
    actor Usuario
    participant AHC as Asignación Horarios Controller
    participant AHS as Asignación Horarios Services
    participant AHR as Asignación Horarios Repository
    participant DB as DB_PSQL

    Usuario->>AHC: CrearTodo()  <br>  http://localhost:3000/api/asignacion-horarios/todo

    activate AHC
        activate AHC
        AHC-)Usuario: mensaje: Error de validación
        deactivate AHC

        activate AHC
        AHC-)AHS: getUser()/usuario auditoria <br> CrearTodo()
        deactivate AHC

        activate AHS
            activate AHS
            AHS-)AHR: CrearTodo() <br> generarDiaDeAsistencia()
            deactivate AHS
            activate AHR
                activate AHR
                critical Verficar datos

                    AHR-)DB: getUsers()
                    deactivate AHR
                    activate DB
                    DB-->>AHR: usuarios
                    deactivate DB

                    activate AHR
                    AHR-)DB: verifica destinatarios existentes
                    deactivate AHR
                    activate DB
                    DB-->>AHR: Cantidad destinatarios
                    deactivate DB

                    AHR-->AHR: Obtener Usuarios y Organizacion por tipo(O, U, T)
                    AHR-)DB: Almacenar asiganción horarios
                end
                activate DB
                DB-->>AHR: Confirma almacenamiento
                deactivate DB
                AHR-->>AHS: Retorna resultado asignación Horario

            deactivate AHR
            AHS-->>AHC: Devuelve respuesta

        deactivate AHS
        AHC-->>Usuario: mensaje: Registro creado con exito!

    deactivate AHC

```

## Metodo listar() [GET]

```mermaid
sequenceDiagram
    actor Usuario
    participant AHC as Asignación Horarios Controller
    participant AHS as Asignación Horarios Services
    participant AHR as Asignación Horarios Repository
    participant DB as DB_PSQL

    Usuario->>AHC: listar()  <br>  http://localhost:3000/api/asignacion-horarios

    activate AHC
        activate AHC
        AHC-->>Usuario: mensaje: Error al obtener datos
        deactivate AHC

        activate AHC
        AHC-)AHS: listar()
        deactivate AHC

        activate AHS
            activate AHS
            AHS-)AHR: listar()
            deactivate AHS
            activate AHR
                activate AHR
                AHR->>+DB: Obtener asignaciones de horarios
                deactivate AHR
                AHR->>+DB: filtrar
                DB-->>-AHR: retornar datos filtrados

                DB-->>-AHR: retornar lista de datos
                AHR-->>AHS: retornar lista/filtro de datos
            deactivate AHR
            AHS-->>AHC: Devolver respuesta

        deactivate AHS
        AHC-->>Usuario: mensaje: Registro(s) obtenido(s) con éxito!

    deactivate AHC
```

## Metodo usuarioOrganizacion() [GET]

```mermaid
sequenceDiagram
    actor Usuario
    participant AHC as Asignación Horarios Controller
    participant USR as Usuario Repository
    participant UOR as Unidad Organizacional Repository
    participant DB as DB_PSQL

    Usuario->>AHC: usuarioOrganizacion()  <br>  http://localhost:3000/api/asignacion-horarios/usuario-organizacion

    activate AHC
        activate AHC
        AHC-->>Usuario: mensaje: Error al obtener datos
        deactivate AHC

        activate AHC
        AHC-)USR: listarEspecifico()
        deactivate AHC
        activate USR

        activate USR
            USR-)DB: Obtener usuarios activos
            deactivate USR

            activate DB
            DB-->>USR: retorna usuarios con id modificado
            deactivate DB
            USR-->>AHC: Datos de usuarios
        deactivate USR

        activate AHC
        AHC-)UOR: listarEspecifico()
        deactivate AHC

        activate UOR
            activate UOR
            UOR-)DB: Obtener Unidades Organizacionales
            deactivate UOR

            activate DB
            DB-->>UOR: retorna Unidades Organizacionales <br> con id modificado
            deactivate DB
            UOR-->>AHC: Datos unidades organizacionales
        deactivate UOR

        critical concat
            AHC->>AHC: Aplicar metodo concat() en <br> datos de usuarios y unidades organizacionales
        end
        AHC-->>Usuario: mensaje: Registro(s) obtenido(s) con éxito!

    deactivate AHC

```

## Metodo obtenerUsuariosSinHorarioAsignados() [GET]

```mermaid
sequenceDiagram
    actor Usuario
    participant AHC as Asignación Horarios Controller
    participant AHS as Asignación Horarios Services
    participant AHR as Asignación Horarios Repository
    participant DB as DB_PSQL

    Usuario->>AHC: obtenerUsuariosSinHorarioAsignado()  <br>  http://localhost:3000/api/asignacion-horarios/no-asignados

    activate AHC
        activate AHC
        AHC-)Usuario: mensaje: Error al obtener datos
        deactivate AHC

        activate AHC
        AHC-)AHS: obtenerUsuariosSinHorarioAsignado()
        deactivate AHC

        activate AHS
            activate AHS
            AHS-)AHR: obtenerUsuariosSinHorarioAsignado()
            deactivate AHS

            activate AHR
                activate AHR
                AHR-)DB: Obtener usuarios <br> con usuarios asignados
                deactivate AHR

                activate DB
                DB-->>AHR: retornar usuarios asignados <br> con estado activo
                deactivate DB

                critical Usuarios sin asignar
                    AHR->>AHR: Usuarios sin asignar horario
                end
                AHR-->>AHS: retorna resultado
            deactivate AHR
            AHS-->>AHC: Devuelve respuesta
            deactivate AHS
        AHC-->>Usuario: mensaje: Registro(s) obtenido(s) con éxito!
    deactivate AHC
```

## Metodo listarPorGrupo() [GET]

```mermaid
sequenceDiagram
    actor Usuario
    participant AHC as Asignación Horarios Controller
    participant AHS as Asignación Horarios Services
    participant AHR as Asignación Horarios Repository
    participant DB as DB_PSQL

    Usuario->>AHC: listarPorGrupo()  <br>  http://localhost:3000/api/asignacion-horarios/:grupo/listado

    activate AHC
        activate AHC
        AHC-->>Usuario: mensaje: Error al obtener datos
        deactivate AHC

        activate AHC
        AHC->>AHS: listarPorGrupo()
        deactivate AHC

        activate AHS
            activate AHS
            AHS->>AHR: listarPorGrupo()
            deactivate AHS

            activate AHR
                activate AHR
                AHR-)DB: Obtener asignacion de horarios por grupo
                deactivate AHR

                activate DB
                DB-->>AHR: retornar asignaciones de horarios
                deactivate DB


                AHR-->>AHS: retorna resultado
            deactivate AHR
            AHS-->>AHC: Devuelve respuesta
        deactivate AHS
        AHC-->>Usuario: mensaje: Registro(s) obtenido(s) con éxito!

    deactivate AHC
```

## Metodo actualizar() [PATCH]

```mermaid
sequenceDiagram
    actor Usuario
    participant AHC as Asignación Horarios Controller
    participant AHS as Asignación Horarios Services
    participant AHR as Asignación Horarios Repository
    participant DB as DB_PSQL

    Usuario->>AHC: actualizar()  <br>  http://localhost:3000/api/asignacion-horarios/:id

    activate AHC
        activate AHC
        AHC-->>Usuario: mensaje: Error al actulizar datos!
        deactivate AHC

        activate AHC
        AHC->>AHS: getUser/usuario auditoria <br> actualizarDatos()
        deactivate AHC

        activate AHS
            activate AHS
            AHS-->>AHC: NotFoundException()
            deactivate AHS
            activate AHS

            AHC-->>Usuario: mensaje: Ocurrio un error desconocido

            AHS->>AHR: buscarPorId()
            deactivate AHS

            activate AHR
                activate AHR
                AHR->>DB: Obtener asignación de horario <br> por id
                deactivate AHR

                activate DB
                DB-->>AHR: Retornar una asignación de horario
                deactivate DB

                activate AHR
                AHR-->>AHS: Dato de asignación horario
                deactivate AHR

                activate AHS
                AHS->>AHR: actualizar()
                deactivate AHS

                activate AHR
                AHR-)DB:  actulizar asignación de horario
                deactivate AHR

                activate DB
                DB-->>AHR: Confirma actualización
                deactivate DB
                AHR-->>AHS: retorna resultado
            deactivate AHR
            AHS-->>AHC: Devuelve respuesta
        deactivate AHS
        AHC-->>Usuario: mensaje: Registro actulizado con éxito!

    deactivate AHC
```
