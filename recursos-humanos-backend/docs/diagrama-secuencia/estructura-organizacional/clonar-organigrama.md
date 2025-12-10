## Metodo Clonar Organigrama

```mermaid
sequenceDiagram
  actor Usuario
  participant Controlador as gestionController
  participant Servicio as ClonarEstructuraOrganizacionalService
  participant Repositorio as GestionRepository
  participant COR as ClonarOrganigramaRepo
  participant CUO as ClonarUnidadesOrganizacionalesRepo
  participant BaseDeDatos as BD_PSQL

  Usuario->>+Controlador: Realiza solicitud clonar Organigrama
  Controlador->>+Servicio: Llama al método "clonar"

  Servicio->>+Repositorio: Busca gestión buscarPorId()
  Repositorio->>+BaseDeDatos: Consulta gestión por ID
  BaseDeDatos-->>+Repositorio: Gestión encontrada
  BaseDeDatos-->>-Repositorio: Gestion No encontrada
  Repositorio-->>-Servicio: Retorna gestión encontrada
  Repositorio-->>-Servicio: Retorna gestión no encontrada
  Servicio-->>Controlador: Devuelve mensaje: No existe gestion

  Servicio->>+Repositorio: crear nueva gestion crear()
  Repositorio->>+BaseDeDatos: Consulta crear gestion
  BaseDeDatos-->>-Repositorio: Resultado crear
  Repositorio-->>-Servicio: creado con exito

  Servicio->>+Servicio: Llama al método "clonarOrganigrama"

  Servicio->>+COR: buscarOrganigramaPorGestionId()
  COR->>+BaseDeDatos: Consulta Organigrama por Gestion
  BaseDeDatos-->>-COR: Organigrama Econtrada por Gestion
  COR-->>-Servicio: Retorna Organigrama[] encontrada

  loop for of organigrama
    Servicio->>+COR: ClonarOrganigramaRepo
    COR->>+BaseDeDatos: consulta Clonar Organigrama save()
    BaseDeDatos-->>-COR: Resultado Guardar Organigrama
    COR-->>-Servicio: Retorna resultOrganigrama

    Servicio->>+CUO: clonarUnidadesOrganizacionales()
    CUO->>+BaseDeDatos: Consulta clonar Unidad Organizacional
    BaseDeDatos-->>-CUO: Retorna resultado Nuevo Padre Unidad Organizacional
    CUO-->>-Servicio: Resultado nuevoUOPadre

    Servicio--)-Servicio: Resultado Clonar Organigrama
  end

  Servicio-->>-Controlador: Retorna resultado de la clonación orgnaigrama
  Controlador-->>-Usuario: Retorna respuesta al usuario
  Note over Controlador,Usuario: mensaje: "Registro Creado con Exito"

```
