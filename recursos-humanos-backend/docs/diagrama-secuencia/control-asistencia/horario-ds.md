## Metodo crearHorarios() [GET]

```mermaid
sequenceDiagram
    actor Usuario
    participant HC as Horario Controller
    participant HS as Horario Services
    participant HR as Horario Repository
    participant DB as DB_PSQL

    Usuario->>HC: crear() <br>  http://localhost:3000/api/horarios

    activate HC
        HC-->>Usuario: mensaje: Error de validación
        activate HC
        HC-)HS: getUser()/usuarioAuditoria <br> crear()/ crear horario
        deactivate HC

        activate HS
            activate HS
            HS-)HR: crear()/ crear horario
            deactivate HS

            activate HR
                HR-->>HS: retornar error
                HS-->>HC: BadRequestException()

                HC-->>Usuario: mensaje: Las horas ingresadas no son válidas

                HC-->>Usuario: mensaje: Debe llenar los campos con horas válidas

                HC-->>Usuario: mensaje: La entrada máxima debe ser mayor a la hora de entrada

                HC-->>Usuario: mensaje: La entrada mínima debe ser menor a la hora de entrada

                HC-->>Usuario: mensaje: La hora de salida debe ser mayor a la hora de entrada

                HC-->>Usuario: mensaje: La salida máxima debe ser mayor a la hora de salida

                HC-->>Usuario: mensaje: La salida mínima debe ser menor a la hora de salida

                HC-->>Usuario: mensaje: La hora de entrada debe ser mayor a la salida máxima de la hora anterior

                activate HR
                HR->>+DB: new Periodo()
                deactivate HR

                HR->>+DB: new Horario()
                DB-->>-HR: Confirma almacenamiento

                DB-->>-HR: Confirma almacenamiento
                HR-->>HS: retorna resultado
            deactivate HR
        HS-->>HC: Devuelve respuesta
        deactivate HS

        HC-->>Usuario: mensaje: Registro creado con éxito!

    deactivate HC
```

## Metodo crearHorarios() [GET]

```mermaid
sequenceDiagram
    actor Usuario
    participant HC as Horario Controller
    participant HS as Horario Services
    participant HR as Horario Repository
    participant DB as DB_PSQL

    Usuario->>HC: crear() <br>  http://localhost:3000/api/horarios

    activate HC
        activate HC
        HC-)HS: getUser()/usuarioAuditoria <br> crear()/ crear horario
        deactivate HC

        activate HS
            activate HS
            HS-)HR: crear()/ crear horario
            deactivate HS

            activate HR
                HR-->>HS: retornar error
                HS-->>HC: BadRequestException()

                HC-->>Usuario: mensaje: Las horas ingresadas no son válidas

                HC-->>Usuario: mensaje: Debe llenar los campos con horas válidas

                HC-->>Usuario: mensaje: La entrada máxima debe ser mayor a la hora de entrada

                HC-->>Usuario: mensaje: La entrada mínima debe ser menor a la hora de entrada

                HC-->>Usuario: mensaje: La hora de salida debe ser mayor a la hora de entrada

                HC-->>Usuario: mensaje: La salida máxima debe ser mayor a la hora de salida

                HC-->>Usuario: mensaje: La salida mínima debe ser menor a la hora de salida

                HC-->>Usuario: mensaje: La hora de entrada debe ser mayor a la salida máxima de la hora anterior

                activate HR
                HR->>+DB: new Periodo()
                deactivate HR

                HR->>+DB: new Horario()
                DB-->>-HR: Confirma almacenamiento

                DB-->>-HR: Confirma almacenamiento
                HR-->>HS: retorna resultado
            deactivate HR
        HS-->>HC: Devuelve respuesta
        deactivate HS

        HC-->>Usuario: mensaje: Registro creado con éxito!

    deactivate HC
```

## Metodo listarHorarios() [GET]

```mermaid
sequenceDiagram
    actor Usuario
    participant HC as Horario Controller
    participant HS as Horario Services
    participant HR as Horario Repository
    participant DB as DB_PSQL

    Usuario->>HC: listar() <br>  http://localhost:3000/api/horarios

    activate HC
        activate HC
        HC-)HS: listar()
        deactivate HC

        activate HS
            activate HS
            HS-)HR: listar()
            deactivate HS

            activate HR
                activate HR
                HR->>+DB: Obtener Horarios
                deactivate HR
                HR->>+DB: filtrar
                DB-->>-HR: retornar datos filtrados

                DB-->>-HR: retornar lista de datos
                HR-->>HS: Lista de datos
            deactivate HR
            HS-->>HC: Devolver respuesta
        deactivate HS

        HC-->>Usuario: mensaje: Registro(s) obtenido(s) con éxito!

    deactivate HC
```

## Metodo obtenerHorarioPorUsuario() [GET]

```mermaid
sequenceDiagram
    actor Usuario
    participant HC as Horario Controller
    participant HS as Horario Services
    participant HR as Horario Repository
    participant DB as DB_PSQL

    Usuario->>HC: obtenerHorarioPorUsuario() <br>  http://localhost:3000/api/horarios/usuario/detalle

    activate HC
        activate HC
        HC-)HS: getUser/idUsuario <br> obtenerHorarioPorUsuario()
        deactivate HC

        activate HS
            activate HS
            HS-)HR: obtenerHorarioPorUsuario()
            deactivate HS

            activate HR
                activate HR
                HR->>+DB: Obtener Horarios de un Usuario <br> where(idUsuario)
                deactivate HR

                DB-->>-HR: retornar lista de datos
                HR-->>HS: Lista de datos
            deactivate HR
            HS-->>HC: Devolver respuesta
        deactivate HS

        HC-->>Usuario: mensaje: Registro(s) obtenido(s) con éxito!

    deactivate HC
```

## Metodo listarTodos() [GET]

```mermaid
sequenceDiagram
    actor Usuario
    participant HC as Horario Controller
    participant HS as Horario Services
    participant HR as Horario Repository
    participant DB as DB_PSQL

    Usuario->>HC: listarTodos() <br>  http://localhost:3000/api/horarios/todos

    activate HC
        activate HC
        HC-)HS: listarTodos()
        deactivate HC

        activate HS
            activate HS
            HS-)HR: listarTodos()
            deactivate HS

            activate HR
                activate HR
                HR->>+DB: Obtener Horarios con Periodo
                deactivate HR
                HR->>+DB: filtro
                DB-->>-HR: retornar datos filtrados

                DB-->>-HR: retornar lista de datos
                HR-->>HS: Lista de datos
            deactivate HR
            HS-->>HC: Devolver respuesta
        deactivate HS

        HC-->>Usuario: mensaje: Registro(s) obtenido(s) con éxito!

    deactivate HC
```

## Metodo listarPorGrupo() [GET]

```mermaid
sequenceDiagram
    actor Usuario
    participant HC as Horario Controller
    participant HS as Horario Services
    participant HR as Horario Repository
    participant DB as DB_PSQL

    Usuario->>HC: listarPorGrupo() <br>  http://localhost:3000/api/horarios//:grupo/listado

    activate HC
        activate HC
        HC-)HS: listarPorGrupo()
        deactivate HC

        activate HS
            activate HS
            HS-)HR: listarPorGrupo()
            deactivate HS

            activate HR
                activate HR
                HR->>+DB: Obtener Horarios
                deactivate HR
                HR->>+DB: filtro por grupp
                DB-->>-HR: retornar datos filtrados

                DB-->>-HR: retornar lista de datos
                HR-->>HS: Lista de datos
            deactivate HR
            HS-->>HC: Devolver respuesta
        deactivate HS

        HC-->>Usuario: mensaje: Registro(s) obtenido(s) con éxito!

    deactivate HC
```

## Metodo actualizarHorarios() [GET]

```mermaid
sequenceDiagram
    actor Usuario
    participant HC as Horario Controller
    participant HS as Horario Services
    participant HR as Horario Repository
    participant DB as DB_PSQL

    Usuario->>HC: actualizar() <br> http://localhost:3000/api/horarios

    activate HC
        HC-->>Usuario: mensaje: Error de validacion
        activate HC
        HC-)HS: getUser()/usuarioAuditoria <br> actualizar()
        deactivate HC
        activate HS
        HS-->>HC: NotFoundException()
        HC-->>Usuario: mensaje: No se encontro el Horario

        activate HS

            HS-)HR: actualizar()
            deactivate HS

            activate HR

                HR-->>HS: retornar error
                HS-->>HC: BadRequestException()

                HC-->>Usuario: mensaje: Las horas ingresadas no son válidas

                HC-->>Usuario: mensaje: Debe llenar los campos con horas válidas

                HC-->>Usuario: mensaje: La entrada máxima debe ser mayor a la hora de entrada

                HC-->>Usuario: mensaje: La entrada mínima debe ser menor a la hora de entrada

                HC-->>Usuario: mensaje: La hora de salida debe ser mayor a la hora de entrada

                HC-->>Usuario: mensaje: La salida máxima debe ser mayor a la hora de salida

                HC-->>Usuario: mensaje: La salida mínima debe ser menor a la hora de salida

                HC-->>Usuario: mensaje: La hora de entrada debe ser mayor a la salida máxima de la hora anterior

                activate HR
                HR->>+DB: new Periodo()
                deactivate HR

                HR->>+DB: new Horario()
                DB-->>-HR: Confirma almacenamiento

                DB-->>-HR: Confirma almacenamiento
                HR-->>HS: retorna resultado
            deactivate HR
        HS-->>HC: Devuelve respuesta
        deactivate HS

        HC-->>Usuario: mensaje: Registro actualizado con éxito!

    deactivate HC
```
