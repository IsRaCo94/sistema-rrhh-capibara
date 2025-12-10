# 📋 CHANGELOG

### 1.2.0 <small>(2025-08-27)</small>

#### ✨ Added

- Se adiciona el registro de personal a través de Ciudadanía Digital.
- Se adiciona la aprobacion reportes de consolidades de asistencia y refrigerios de con Ciudadanía Digital.
- Se adiciona la verificacion de reportes de consolidades de asistencia y refrigerios aprobados con con Ciudadanía Digital.
- Se adiciona diálogo de confirmación a guardar un reporte de consolidado asistencia.
- Se mejora la administracion de ficha de personal.
- Se mejora la aprobacion de solicitudes de salida para Jefe UAF con puesto Director a.i.
- Se mejora la administración de tokens para la notificación de aprobación con Ciudadanía Digital.


#### 🐛 Fixed

- Se adiciona la creacion de reportes de consolidades de asistencia y refrigerios.
- Se corrige la administración de puestos de organigrama desde la bandeja de tablas.
- Se corrige la generación manual de vacaciones.
- Se corrige la verificación de reportes duplicados en consolidados de asistencia.
- Se corrige la verificación de saldos de vacaciones en solicitud de salida.
- Se corrige la administración de horarios.
- Se corrige la obtención de meses de cierre y gestiones en el diálogo que genera reportes de solicitudes salida.
- Se corrige la validación de campos al registrar o editar horarios.
- Se realizan ajustes en los formularios de registro y edición de horarios, incorporando el nuevo campo horaCorte.
- Se modifican los diálogos y formularios de solicitud de permiso tipo vacación, reemplazando los campos de hora inicio y hora fin por un componente de selección de horario, mejorando el conteo de días y el envío de datos al backend.
- Se ajusta el diálogo de detalle y anulación de permisos de vacación, mostrando correctamente los horarios correspondientes a cada permiso.
- Se corrigen errores menores y validaciones en las solicitudes de salida de tipo vacación.


### 1.1.0 <small>(2025-08-27)</small>
#### ✨ Added
* Agregar alerta si no esta habilitado segip
* Mejora de interface de generación de token rol administrador
* Mejoras en validaciones en registros ya existentes
* Adición con la comunicacion con biometricos zktecos
* Componente de comunicación para ZKTeco
* Administración de Vacaciones
* Registro de Personal quitando el uso del servicio de SEGIP
#### 🐛 Fixed
* Validaciones en editar datos laborales
* Correcciones menores sincronizacion datos
* Agregar alerta si no esta habilitado segip
* Mejora de interface de generación de token rol administrador
* Corrección en form editar para funcionario consultor
* Mejoras en validaciones en registros ya existentes
* Ajustes de validaciones formulario de respaldo de salida
* Corrección menor a longitud de contrasenia de biométrico al agregar
* Ajustes de visualizar vacaciones según especificaciones
* Correcciones y mejoras en diálogo de administración de huella
* Correccion listado lectores biometricos
* Correcciones menores zkteco
* Correcciones bandeja de personal de reportes
* Correcciones bandeja de refrigerios
* Correcciones bandeja de estructura organizacional
* Correcciones bandeja de consolidado de asistencia
* Correcciones bandeja de boletas de salidas y otros
* Correcciones bandeja vacaciones
* Corrección visualizacion de horas dinámicas en bandejas de solicitudes

### v1.0.0 <small>(2025-06-10)</small>
- Vista general del sistema con accesos rápidos y resúmenes operativos.
- Visualización y edición de información personal y credenciales del usuario actual.
- Visualización de los datos institucionales básicos (nombre, sigla, logo, etc.).
- Gestión de los ciclos administrativos o periodos de gestión anuales.
- Registro de días feriados no laborables a nivel institucional o nacional.
- Definición de tipos de permisos que pueden solicitar los funcionarios.
- Tipos de justificaciones válidas para faltas o marcados irregulares.
- Configuración de fechas límite para validación o modificación de asistencias.
- Configuración de fechas límite para la gestión de refrigerios.
- Registro, edición y consulta de datos del personal de la institución.
- Consulta de permisos previamente aprobados por el responsable correspondiente.
- Revisión y autorización de solicitudes por omisiones de marcados.
- Definición de horarios laborales según tipo de personal o unidad.
- Asignación de horarios a funcionarios o grupos específicos.
- Visualización de registros de entradas y salidas del personal.
- Registro y validación de documentos o razones para salidas justificadas.
- Generación de informes globales sobre asistencia del personal.
- Generación de reportes de permisos, salidas y otras ausencias justificadas.
- Generación de reportes y control sobre la asignación de refrigerios.
- Generación de reportesjerárquica de unidades y dependencias institucionales.
- Generación reporte detallado del personal activo por unidad organizacional o cargo.