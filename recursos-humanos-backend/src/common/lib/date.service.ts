import dayjs, { Dayjs } from 'dayjs'
import 'dayjs/locale/es'
import { HorarioHoraService } from './horario-hora/hora.service'
import { diaLaboralHoras } from '../constants'

export class DateService {
  static obtenerFechaHoraYYYYMMDDHHmm() {
    return dayjs().format('YYYY/MM/DD HH:mm')
  }

  static obtenerFechaHoraDeCadenaDDMMYYYYHHmmss(fechaHora: string) {
    return {
      fecha: fechaHora.substring(0, 10),
      hora: fechaHora.substring(11, 19),
    }
  }

  static formatearFechaYYYYMMDD(fecha: string | Date) {
    return dayjs(fecha).format('YYYY-MM-DD')
  }

  static obtenerFechaYYYYMMDD(fecha: string | Date | undefined) {
    return fecha ? dayjs(fecha).format('YYYY-MM-DD') : null
  }

  static formatearFechaDDMMYYYY(fecha: string | Date) {
    return dayjs(fecha).format('DD/MM/YYYY')
  }

  static formatearFechaDDMMYYYYHHmm(fecha: string | Date) {
    return dayjs(fecha).format('DD/MM/YYYY HH:mm')
  }

  static obtenerDiaDelMes(fecha: string) {
    return dayjs(fecha).get('date')
  }

  static obtenerDiasMes(fecha: string) {
    return dayjs(fecha).daysInMonth()
  }

  static cambiarDiaDeFecha(fecha: string, numeroDiaMes: number) {
    return dayjs(fecha).set('date', numeroDiaMes).format('YYYY-MM-DD')
  }

  static formatearHoraHHmm(hora: string) {
    return dayjs(hora, 'HH:mm:ss').format('HH:mm')
  }

  static obtenerDia(fecha: string): number {
    return dayjs(fecha).get('day')
  }

  static obtenerDiaDeFecha(fecha: string): number {
    const regex = /^\d{4}-\d{2}-\d{2}$/
    if (!regex.test(fecha)) {
      throw new Error(
        `Formato de fecha inválido: "${fecha}". Se espera "yyyy-mm-dd"`
      )
    }
    const partes = fecha.split('-')
    const dia = Number(partes[2])
    if (dia < 1 || dia > 31) {
      throw new Error(`Día inválido en la fecha: "${fecha}"`)
    }

    return dia
  }

  static obtenerGestionActual(): number {
    return dayjs().get('year')
  }

  static obtenerAnteriorGestion(): number {
    return dayjs().subtract(1, 'year').year()
  }

  static calcularGestionInvalido(gestionRestar: number): number {
    return dayjs().subtract(gestionRestar, 'year').year()
  }

  static obtenerSiguienteGestion(): number {
    return dayjs().add(1, 'year').year()
  }

  static obtenerGestion(fecha: string | Date): number {
    return dayjs(fecha).get('year')
  }

  static obtenerFechaActualYYYYMMDD(): string {
    return dayjs().format('YYYY-MM-DD')
  }

  static obtenerFormatoYYYYMMDD(fecha: string): Date {
    return dayjs(fecha, 'YYYY-MM-DD').toDate()
  }

  static obtenerFormatoDDMMYYYY(fecha: string | Date): string {
    return dayjs(fecha).format('DD/MM/YYYY')
  }

  static obtenerFechaFormatoDDMMYYYY(): string {
    return dayjs().format('DD/MM/YYYY')
  }

  static obtenerFechaFormatoYYYYMMDD(): Date {
    return dayjs(dayjs().format('YYYY-MM-DD')).toDate()
  }

  static actualizarFechaConAnioActual(fechaIngreso: Date): Date {
    const fechaFormateada = new Date(fechaIngreso)
    fechaFormateada.setFullYear(new Date().getFullYear())
    return fechaFormateada
  }

  static obtenerFechaFormatoDDMMYYYYdeUnDate(date: Date): string {
    return dayjs(date).format('DD/MM/YYYY')
  }

  static obtenerDiaDeFechaYYYYMMDD(fecha: string) {
    return this.obtenerNombreDiaPorNumero(dayjs(fecha, 'YYYY-MM-DD').get('day'))
  }

  static obtenerFechaCantidadDeDiasAnteriores(diasHaciaAtras: number): string {
    return dayjs().subtract(diasHaciaAtras, 'day').format('YYYY-MM-DD')
  }

  static obtenerFechaCantidadDeDiasAnterioresFormatoHoraMinutoSegundo(
    diasHaciaAtras: number
  ): string {
    return dayjs().subtract(diasHaciaAtras, 'day').format('YYYY-MM-DD HH:mm:ss')
  }

  static obtenerFechaActualConMinutosRestados(minutos: number): string {
    return dayjs().subtract(minutos, 'minute').format('YYYY-MM-DD HH:mm:ss')
  }

  static obtenerFechaActualConMinutosAniadidos(minutos: number): string {
    return dayjs().add(minutos, 'minute').format('YYYY-MM-DD HH:mm:ss')
  }

  static obtenerNombreDia(fecha: string): string {
    const diasSemana = [
      'DOMINGO',
      'LUNES',
      'MARTES',
      'MIERCOLES',
      'JUEVES',
      'VIERNES',
      'SABADO',
    ]
    return diasSemana[dayjs(fecha).get('day')]
  }

  static obtenerNombreDiaPorNumero(numeroDia: number): string {
    const diasSemana = [
      'DOMINGO',
      'LUNES',
      'MARTES',
      'MIERCOLES',
      'JUEVES',
      'VIERNES',
      'SABADO',
    ]
    return diasSemana[numeroDia]
  }

  static obtenerFechaActual() {
    return dayjs()
  }

  static obtenerFechaInicioDelAnio() {
    return dayjs().startOf('year').format('YYYY-MM-DD')
  }

  static obtenerFechaFinDelAnio() {
    return dayjs().endOf('year').format('YYYY-MM-DD')
  }

  static obtenerFecha(fecha: string | Date): dayjs.Dayjs {
    return dayjs(fecha)
  }

  static fechaMenorA(fechaUno: string, fechaDos: string) {
    const fechaUnoDayjs = dayjs(fechaUno)
    const fechaDosDayjs = dayjs(fechaDos)
    return fechaUnoDayjs.isBefore(fechaDosDayjs)
  }

  static fechaMayorA(fechaUno: string, fechaDos: string) {
    const fechaUnoDayjs = dayjs(fechaUno)
    const fechaDosDayjs = dayjs(fechaDos)
    return fechaUnoDayjs.isAfter(fechaDosDayjs)
  }

  static verificarSiFechaEsPosterior(
    fechaAnterior: Date,
    fechaPosterior: Date
  ) {
    return dayjs(fechaAnterior).isAfter(dayjs(fechaPosterior))
  }

  static fechaMayorANoMilisegundos(fechaUno: string, fechaDos: string) {
    const fechaUnoDayjs = dayjs(fechaUno)
    const fechaDosDayjs = dayjs(fechaDos)
    return fechaUnoDayjs.isAfter(fechaDosDayjs, 'date')
  }

  static fechaMenorANoMilisegundos(fechaUno: string, fechaDos: string) {
    const fechaUnoDayjs = dayjs(fechaUno)
    const fechaDosDayjs = dayjs(fechaDos)
    return fechaUnoDayjs.isBefore(fechaDosDayjs, 'date')
  }

  static fechaMenorIgualANoMilisegundos(fechaUno: Date, fechaDos: Date) {
    const fechaUnoDayjs = dayjs(fechaUno)
    const fechaDosDayjs = dayjs(fechaDos)
    return (
      fechaUnoDayjs.isBefore(fechaDosDayjs, 'date') ||
      fechaUnoDayjs.isSame(fechaDosDayjs, 'date')
    )
  }

  static fechaMayorOIgualA(fechaUno: dayjs.Dayjs, fechaDos: dayjs.Dayjs) {
    return fechaUno.isAfter(fechaDos) || fechaUno.isSame(fechaDos)
  }

  static fechaEntreFechas(
    fecha: string | Date | Dayjs,
    fechaDos: string | Date | Dayjs,
    fechaTres: string | Date | Dayjs
  ) {
    const fechaUnoDayjs = dayjs(fecha)
    const fechaDosDayjs = dayjs(fechaDos)
    const fechaTresDayjs = dayjs(fechaTres)
    const esAntesIgual =
      fechaDosDayjs.isBefore(fechaUnoDayjs) ||
      fechaDosDayjs.isSame(fechaUnoDayjs)
    const esDespuesIgual =
      fechaTresDayjs.isAfter(fechaUnoDayjs) ||
      fechaTresDayjs.isSame(fechaUnoDayjs)
    return esAntesIgual && esDespuesIgual
  }

  static fechaSeEncuentraEnElRango(
    fechaInicio: string | Date | Dayjs,
    fechaFin: string | Date | Dayjs,
    fechaRegistrada: string | Date | Dayjs
  ) {
    const fechaInicioDayjs = dayjs(fechaInicio)
    const fechaFinDayjs = dayjs(fechaFin)
    const fechaRegistradaDayjs = dayjs(fechaRegistrada)

    const esDespuesOIgualInicio =
      fechaRegistradaDayjs.isAfter(fechaInicioDayjs) ||
      fechaRegistradaDayjs.isSame(fechaInicioDayjs)

    const esAntesOIgualFin =
      fechaRegistradaDayjs.isBefore(fechaFinDayjs) ||
      fechaRegistradaDayjs.isSame(fechaFinDayjs)

    return esDespuesOIgualInicio && esAntesOIgualFin
  }

  static obtenerFechaDia(fecha: string) {
    return dayjs(fecha).date()
  }

  static obtenerFechaMes(fecha: string) {
    return dayjs(fecha).month() + 1
  }

  static obtenerFechaAnio(fecha: string) {
    return dayjs(fecha).year()
  }

  static obtenerFechaDelDiaSiguiente(fecha: string, formato: string) {
    return dayjs(fecha).add(1, 'day').format(formato)
  }

  static obtenerFechaDelDiaSiguienteDate(fecha: Date) {
    const fechaLiteral = dayjs(fecha).add(1, 'day').toDate()
    const cadenaFecha = fechaLiteral.toISOString()
    return dayjs(cadenaFecha, 'YYYY-MM-DD').toDate()
  }

  static obtenerFechaDelDiaAnterior(fecha: string, formato: string) {
    return dayjs(fecha).subtract(1, 'day').format(formato)
  }

  static obtenerNombreMes(fecha: string | null) {
    if (!fecha) return fecha
    const numeroMes = this.obtenerFechaMes(fecha)
    const meses = [
      'Enero',
      'Febrero',
      'Marzo',
      'Abril',
      'Mayo',
      'Junio',
      'Julio',
      'Agosto',
      'Septiembre',
      'Octubre',
      'Noviembre',
      'Diciembre',
    ]
    return meses[numeroMes - 1]
  }

  static setFechaHora(fecha: dayjs.Dayjs, hora: dayjs.Dayjs) {
    const fechaConfigurable = dayjs()
    return fechaConfigurable
      .set('hour', hora.get('hour'))
      .set('minute', hora.get('minute'))
      .set('second', hora.get('second'))
      .set('day', fecha.get('day'))
      .set('month', fecha.get('month'))
      .set('year', fecha.get('year'))
  }

  static obtenerFechaHabilDeUnaFecha(fechaFeriado: string, formato?: string) {
    const dia = this.obtenerNombreDia(fechaFeriado)
    if (dia === 'DOMINGO') {
      return this.obtenerFechaDelDiaSiguiente(
        fechaFeriado,
        formato ? formato : 'DD/MM/YYYY'
      )
    }

    if (formato) return fechaFeriado
    return this.obtenerFormatoDDMMYYYY(fechaFeriado)
  }

  static obtenerDiaDeFechaDDMMYY(fecha: string) {
    return dayjs(fecha, 'DD/MM/YYYY').date()
  }

  static obtenerFechaMesDDMMYY(fecha: string) {
    return dayjs(fecha, 'DD/MM/YYYY').month() + 1
  }

  static esIgualMayorFechaActual(fechaIngresada: string) {
    return (
      dayjs(fechaIngresada).isAfter(dayjs(), 'day') ||
      dayjs(fechaIngresada).isSame(dayjs(), 'day')
    )
  }

  static calcularDiasLaborales = (
    fechaInicial: string | Date,
    fechaFinal: string | Date
  ) => {
    const fechaInicio = dayjs(fechaInicial)
    const fechaFin = dayjs(fechaFinal)
    let diferenciaDias = 1
    let fechaActual = fechaInicio

    while (fechaActual.isBefore(fechaFin, 'day')) {
      if (fechaActual.day() >= 1 && fechaActual.day() <= 5) {
        diferenciaDias++
      }
      fechaActual = fechaActual.add(1, 'day')
    }
    return diferenciaDias
  }

  static calcularDiasLaboralesFeriados = (
    fechaInicial: string | Date,
    fechaFinal: string | Date,
    feriados: string[]
  ) => {
    const fechaInicio = dayjs(fechaInicial)
    const fechaFin = dayjs(fechaFinal)
    let diferenciaDias = 0
    let fechaActual = fechaInicio
    const LUNES = 1
    const VIERNES = 5
    while (fechaActual.isBefore(fechaFin, 'day')) {
      if (fechaActual.day() >= LUNES && fechaActual.day() <= VIERNES) {
        if (!feriados.includes(fechaActual.format('YYYY-MM-DD'))) {
          diferenciaDias++
        }
      }
      fechaActual = fechaActual.add(1, 'day')
    }
    if (fechaActual.day() >= LUNES && fechaActual.day() <= VIERNES) {
      if (!feriados.includes(fechaActual.format('YYYY-MM-DD'))) {
        diferenciaDias++
      }
    }
    return diferenciaDias
  }

  static obtenerDetallePermisoPorDias = (
    fechaInicial: string | Date,
    fechaFinal: string | Date,
    horaInicio: string,
    horaFin: string,
    periodos: {
      id: string
      horaEntrada: string
      horaSalida: string
    }[],
    feriados: string[]
  ) => {
    const fechaInicio = dayjs(fechaInicial)
    const fechaFin = dayjs(fechaFinal).add(1, 'day')
    let fechaActual = fechaInicio
    const detalles: {
      fechaSolicitudSalida: string
      horaInicio: string
      horaFin: string
      tiempoSolicitado: string
      turnoPeriodo?: string
    }[] = []

    const LUNES = 1
    const VIERNES = 5
    while (fechaActual.isBefore(fechaFin, 'day')) {
      if (fechaActual.day() >= LUNES && fechaActual.day() <= VIERNES) {
        if (!feriados.includes(fechaActual.format('YYYY-MM-DD'))) {
          let tiempoSolicitudSalida = ''
          const { cantidadDias, cantidadHoras, cantidadMinutos } =
            this.obtenerTiempoDeSolictudSalida(horaInicio, horaFin, periodos)
          if (cantidadDias > 0) {
            tiempoSolicitudSalida =
              cantidadDias === 1
                ? `${cantidadDias} día`
                : `${cantidadDias} días`
          }
          if (cantidadHoras > 0) {
            tiempoSolicitudSalida =
              cantidadHoras === 1
                ? `${tiempoSolicitudSalida} ${cantidadHoras} hora`
                : `${tiempoSolicitudSalida} ${cantidadHoras} horas`
          }
          if (cantidadMinutos > 0) {
            tiempoSolicitudSalida =
              cantidadMinutos === 1
                ? `${tiempoSolicitudSalida} ${cantidadMinutos} minuto`
                : `${tiempoSolicitudSalida} ${cantidadMinutos} minutos`
          }
          detalles.push({
            fechaSolicitudSalida: fechaActual.format('DD/MM/YYYY'),
            horaInicio,
            horaFin,
            tiempoSolicitado: tiempoSolicitudSalida,
          })
        }
      }
      fechaActual = fechaActual.add(1, 'day')
    }
    return detalles
  }

  static obtenerTiempoDetalleSolicitud(
    fechaInicial: string | Date,
    fechaFinal: string | Date,
    horaInicio: string,
    horaFin: string,
    periodos: {
      id: string
      horaEntrada: string
      horaSalida: string
    }[],
    feriados: string[]
  ) {
    const fechaInicio = dayjs(fechaInicial)
    const fechaFin = dayjs(fechaFinal).add(1, 'day')
    let fechaActual = fechaInicio
    const tiempoTotalSolicitado: {
      fechaSolicitudSalida: string
      horaInicio: string
      horaFin: string
      tiempoSolictado: {
        cantidadDias: number
        cantidadHoras: number
        cantidadMinutos: number
        horasTrabajo: number
      }
    }[] = []

    while (fechaActual.isBefore(fechaFin, 'day')) {
      if (fechaActual.day() >= 1 && fechaActual.day() <= 5) {
        if (!feriados.includes(fechaActual.format('YYYY-MM-DD'))) {
          tiempoTotalSolicitado.push({
            fechaSolicitudSalida: fechaActual.format('DD/MM/YYYY'),
            horaInicio,
            horaFin,
            tiempoSolictado: DateService.obtenerTiempoDeSolictudSalida(
              horaInicio,
              horaFin,
              periodos
            ),
          })
        }
      }
      fechaActual = fechaActual.add(1, 'day')
    }
    return tiempoTotalSolicitado
  }

  numeroPeriodo(periodos: any[], hora: string) {
    for (let i = 0; i < periodos.length; i++) {
      if (
        HorarioHoraService.rangoEntreHoras(
          periodos[i].horaEntrada,
          periodos[i].horaSalida,
          hora
        )
      )
        return i
    }
    return -1
  }

  static calcularHorasPeriodo = (
    horaInicio: string,
    horaFin: string,
    horarioUsuario: any[]
  ) => {
    let horaTotalPermiso = HorarioHoraService.horasTotales(horaInicio, horaFin)
    const periodoHoraInicio = HorarioHoraService.numeroPeriodo(
      horarioUsuario,
      horaInicio
    )
    const periodoHoraFin = HorarioHoraService.numeroPeriodo(
      horarioUsuario,
      horaFin
    )
    if (periodoHoraInicio !== periodoHoraFin) {
      let salida = ''
      let entrada = ''
      for (let i = 0; i < horarioUsuario.length; i++) {
        if (i % 2 === 0) {
          salida = horarioUsuario[i].horaSalida
        } else {
          entrada = horarioUsuario[i].horaEntrada
        }
      }
      const horaDescanzo = HorarioHoraService.horasTotales(salida, entrada)
      horaTotalPermiso = horaTotalPermiso - horaDescanzo
    }
    return horaTotalPermiso
  }

  static calcularHorasPorDias = (
    fechaInicio: string | Date,
    fechaFin: string | Date,
    horaInicio: string,
    horaFin: string,
    horarioUsuario: any[]
  ) => {
    const horaMilisegundo = this.calcularHorasPeriodo(
      horaInicio,
      horaFin,
      horarioUsuario
    )
    const cantidadHoras = +(horaMilisegundo / 3600000).toFixed(2)
    const cantidadDias = this.calcularDiasLaborales(fechaInicio, fechaFin)
    const horaMs = horaMilisegundo * cantidadDias
    const horasTotal = cantidadDias * cantidadHoras
    return { cantidadDias, cantidadHoras, horasTotal, horaMs }
  }

  static calcularHorasDinamicas(registros: any[]): number {
    let totalMinutos = 0

    registros.forEach(({ fecha, horaInicio, horaFin }) => {
      const inicio = new Date(`${fecha}T${horaInicio}:00`)
      const fin = new Date(`${fecha}T${horaFin}:00`)

      const diferenciaMinutos = (fin.getTime() - inicio.getTime()) / (1000 * 60)
      totalMinutos += diferenciaMinutos
    })

    // Convertir a horas con 2 decimales
    return parseFloat((totalMinutos / 60).toFixed(2))
  }

  static cantidadDiasHorasMinutos(
    fechaInicial: string | Date,
    fechaFinal: string | Date,
    horaInicial: string | Date,
    horaFinal: string | Date
  ) {
    const fechaInicio = dayjs(fechaInicial)
    const fechaFin = dayjs(fechaFinal)
    const horaInicio = dayjs(horaInicial, 'HH:mm')
    const horaFin = dayjs(horaFinal, 'HH:mm')
    const diferencia = horaFin.diff(horaInicio)
    const cantidadHoras = +(diferencia / 3600000).toFixed(2)
    const cantidadMinutos = Math.round((diferencia % 3600000) / 60000)
    const cantidadDias = fechaFin.diff(fechaInicio, 'day') + 1
    const diasLaborales = [...Array(cantidadDias).keys()]
      .map((i) => fechaInicio.add(i, 'day'))
      .filter((fecha) => fecha.day() >= 1 && fecha.day() <= 5)
    return {
      cantidadDias: diasLaborales.length,
      cantidadHoras: cantidadHoras * diasLaborales.length,
      cantidadMinutos,
    }
  }

  static VerSiUnaFechaEsFinDeSeamana(fechaFeriado: string) {
    const dia = this.obtenerNombreDia(fechaFeriado)
    if (dia === 'DOMINGO' || dia === 'SABADO') {
      return true
    }
    return false
  }

  static convertirFechaStringADate(value: string) {
    return dayjs(value).toISOString()
  }

  static ObtenerPrimerYUltimaFechaDelMesActual() {
    const fecha = dayjs()
    return {
      fechaInicio: fecha.startOf('month').toDate(),
      fechaFin: fecha.endOf('month').toDate(),
    }
  }

  static obtenerPrimerUltimoDiaMes(mes: number) {
    if (mes < 1 || mes > 12) {
      mes = new Date().getMonth() + 1
    }

    const añoActual = new Date().getFullYear()
    const mesIndex = mes - 1

    return {
      fechaInicio: new Date(añoActual, mesIndex, 1),
      fechaFin: new Date(añoActual, mesIndex + 1, 0),
    }
  }

  static ObtenerPrimerYUltimaFechaDelAnioActual() {
    const fecha = dayjs()
    return {
      fechaInicio: fecha.startOf('year').toDate(),
      fechaFin: fecha.endOf('year').toDate(),
    }
  }

  static formatearFechaEnEspanol(fecha: string | Date) {
    return dayjs(fecha).locale('es').format('dddd, D [de] MMMM [de] YYYY')
  }

  static formatearFechaConHoraMinutos(fecha: string | Date | null | undefined) {
    return dayjs(fecha).format('DD/MM/YYYY HH:mm')
  }

  static convertirHora(hora: string) {
    return dayjs(hora, 'HH:mm')
  }

  static obtenerHorasTrabajoYDescanso(
    horario: {
      id: string
      horaEntrada: string
      horaSalida: string
    }[]
  ) {
    const horarioOrdenado = horario.sort((a, b) =>
      dayjs(a.horaEntrada, 'HH:mm').diff(dayjs(b.horaEntrada, 'HH:mm')) > 0
        ? 1
        : -1
    )
    const horasTrabajo = horarioOrdenado.reduce(
      (acc, { horaEntrada, horaSalida }) => {
        const horas = dayjs(horaSalida, 'HH:mm').diff(
          dayjs(horaEntrada, 'HH:mm'),
          'hour',
          true
        )
        return acc + horas
      },
      0
    )
    let horasDescanso = 0
    if (horario.length > 1) {
      horasDescanso = dayjs(horarioOrdenado[1].horaEntrada, 'HH:mm').diff(
        dayjs(horarioOrdenado[0].horaSalida, 'HH:mm'),
        'hour',
        true
      )
    }
    return { horasTrabajo, horasDescanso }
  }

  static obtenerTiempoDeSolictudSalida(
    horaInicio: string,
    horaFin: string,
    horario: {
      id: string
      horaEntrada: string
      horaSalida: string
    }[]
  ) {
    let cantidadDias = 0
    let cantidadHoras = 0
    let cantidadMinutos = 0
    const { horasTrabajo, horasDescanso } =
      this.obtenerHorasTrabajoYDescanso(horario)
    let tiempoSolicitado = dayjs(horaFin, 'HH:mm').diff(
      dayjs(horaInicio, 'HH:mm'),
      'minutes',
      true
    )
    const tiempoTrabajo = horasTrabajo * 60
    const tiempoDescanso = horasDescanso * 60

    const todoElDiaRespaldoSalida = dayjs('23:59', 'HH:mm').diff(
      dayjs('00:00', 'HH:mm'),
      'minutes',
      true
    )

    if (tiempoDescanso === 0) {
      if (tiempoSolicitado === tiempoTrabajo) {
        cantidadDias = 1
      } else {
        const { horas, minutos } = this.calcularDiferenciaHoras(
          horaInicio,
          horaFin
        )
        cantidadHoras = horas
        cantidadMinutos = minutos
      }
    } else {
      if (tiempoSolicitado > tiempoTrabajo) {
        if (tiempoSolicitado === todoElDiaRespaldoSalida) {
          cantidadDias = 1
        }
        tiempoSolicitado -= tiempoDescanso
        if (tiempoSolicitado >= tiempoTrabajo) {
          cantidadDias = 1
        }
      }
      if (tiempoSolicitado < tiempoTrabajo) {
        cantidadHoras = Math.floor(tiempoSolicitado / 60)
        cantidadMinutos = Math.floor(tiempoSolicitado % 60)
      }
    }

    return {
      cantidadDias,
      cantidadHoras,
      cantidadMinutos,
      horasTrabajo,
    }
  }

  static obtenerTiempoTotalSolicitudSalidad(
    detalle: {
      fechaSolicitudSalida: string
      horaInicio: string
      horaFin: string
      tiempoSolictado: {
        cantidadDias: number
        cantidadHoras: number
        cantidadMinutos: number
      }
    }[]
  ) {
    const tiempoTotal: {
      cantidadDias: number
      cantidadHoras: number
      cantidadMinutos: number
    } = {
      cantidadDias: 0,
      cantidadHoras: 0,
      cantidadMinutos: 0,
    }

    detalle.forEach((detalle) => {
      tiempoTotal.cantidadDias += detalle.tiempoSolictado.cantidadDias
      tiempoTotal.cantidadHoras += detalle.tiempoSolictado.cantidadHoras
      tiempoTotal.cantidadMinutos += detalle.tiempoSolictado.cantidadMinutos
    })

    const totalHoras =
      tiempoTotal.cantidadHoras + Math.floor(tiempoTotal.cantidadMinutos / 60)
    const totalMinutos = tiempoTotal.cantidadMinutos % 60

    return {
      totalDias: tiempoTotal.cantidadDias,
      totalHoras,
      totalMinutos,
    }
  }

  static obtenerMesActual() {
    return dayjs().get('month') + 1
  }

  static obtenerDiaActual() {
    return Number(dayjs().format('D'))
  }

  static obtenerMes(fecha: string | Date) {
    return dayjs(fecha).get('month') + 1
  }

  static sonFechasSimilares(
    fechaActual: string | Date | undefined | null,
    fechaEntrante: string | Date | undefined | null
  ) {
    if (!fechaActual || !fechaEntrante) return false
    return dayjs(fechaActual).isSame(dayjs(fechaEntrante))
  }

  static fechaEsIgualA(fechaUno: dayjs.Dayjs, fechaDos: dayjs.Dayjs) {
    return fechaUno.isSame(fechaDos, 'days')
  }

  static primerFechaMesActual() {
    const fechaActual = dayjs()
    const fechaInicio = fechaActual.startOf('month')
    return fechaInicio.format('YYYY-MM-DD')
  }

  static obtenerHoraActual() {
    return dayjs().format('HH:mm')
  }

  static horaMinutosEsMayorQue(horaInicio: string, horaFin: string) {
    return dayjs(horaInicio, 'HH:mm').isAfter(dayjs(horaFin, 'HH:mm'))
  }

  static obtenerDiasEntreFechas(
    fechaInicio: string | Date,
    fechaFin: string | Date
  ) {
    return dayjs(fechaFin).diff(dayjs(fechaInicio), 'day')
  }

  static sumarDiasAFecha(fecha: string | Date, dias: number) {
    return dayjs(fecha).add(dias, 'day').toDate()
  }

  static sumarMinutosAHora(hora: string | Date, minutos: number) {
    return dayjs(hora, 'HH:mm').add(minutos, 'minute').format('HH:mm')
  }

  static convertirFechaLiteralaDate(fecha: Date) {
    const cadenaFecha = fecha.toISOString()
    return dayjs(cadenaFecha, 'YYYY-MM-DD').toDate()
  }

  static fechaEstaEntreRango = (
    fechaInicio: string,
    fechaFin: string,
    fecha: string
  ) => {
    const Inicio = dayjs(fechaInicio)
    const Fin = dayjs(fechaFin)
    const Hora = dayjs(fecha)

    return (
      (Hora.isAfter(Inicio) && Hora.isBefore(Fin)) ||
      Hora.isSame(Inicio) ||
      Hora.isSame(Fin)
    )
  }

  static verificarEntreRangosDeFechas = (
    fechaInicioReporte: string,
    fechaFinReporte: string,
    fechaInicioLaboral: string,
    fechaFinLaboral: string
  ): boolean => {
    const inicioReporte = dayjs(fechaInicioReporte)
    const finReporte = dayjs(fechaFinReporte)
    const inicioLaboral = dayjs(fechaInicioLaboral)
    const finLaboral = dayjs(fechaFinLaboral)
    return (
      (inicioReporte.isBefore(finLaboral, 'day') ||
        inicioReporte.isSame(finLaboral, 'day')) &&
      (finReporte.isAfter(inicioLaboral, 'day') ||
        finReporte.isSame(inicioLaboral, 'day'))
    )
  }

  static obtenerFechaMinimaHabil(
    fecha: string,
    cantidadDias: number,
    feriados: string[]
  ) {
    let fechaDay = dayjs(fecha)
    let fechaReducida = fecha
    const finesSemana = ['SABADO', 'DOMINGO']
    let dia = 1
    while (dia <= cantidadDias) {
      fechaDay = fechaDay.subtract(1, 'day')
      fechaReducida = fechaDay.format('YYYY-MM-DD')
      const nombreDia = this.obtenerNombreDia(fechaReducida)
      if (!feriados.includes(fechaReducida))
        if (!finesSemana.includes(nombreDia)) {
          dia++
        }
    }
    return dayjs(fechaReducida)
  }

  static armarFechaMesDia(dia: number, nroMes: number, anio: number) {
    return dayjs(
      `${anio}-${nroMes < 10 ? '0' : ''}${nroMes}-${dia < 10 ? '0' : ''}${dia}`
    ).format('YYYY-MM-DD')
  }

  static convetirHoraMinutos(hora: number) {
    return hora * 60
  }

  static convertirHoraDecimalAHora(horaDecimal: number) {
    let horas = Math.floor(horaDecimal)
    const minutosDecimales = horaDecimal - horas
    let minutos = Math.round(minutosDecimales * 60)
    if (minutos >= 60) {
      horas = horas + 1
      minutos = minutos - 60
    }
    return { horas, minutos }
  }

  static horasDecimalTotalEnMinutos(hora: number) {
    const { horas, minutos } = this.convertirHoraDecimalAHora(hora)
    return horas * 60 + minutos
  }

  static calcularDiferenciaHoras(inicio: string, fin: string) {
    const [inicioHoras, inicioMinutos] = inicio.split(':').map(Number)
    const [finHoras, finMinutos] = fin.split(':').map(Number)

    const minutosInicio = inicioHoras * 60 + inicioMinutos
    const minutosFin = finHoras * 60 + finMinutos

    const diferenciaMinutos = minutosFin - minutosInicio
    const horas = Math.floor(diferenciaMinutos / 60)
    const minutos = diferenciaMinutos % 60
    const totalMinutos = horas * 60 + minutos
    return { horas, minutos, totalMinutos }
  }

  static convertirHorasADias(horas: number, horasTrabajo: number) {
    const cantidadDias = Math.trunc(horas / horasTrabajo)
    const cantidadHoras = horas % horasTrabajo
    return { cantidadDias, cantidadHoras }
  }

  static convertirDiasLaboralesAMinutos(dias: number) {
    return dias * diaLaboralHoras * 60
  }

  static convertirhorasAMinutos(horas: number) {
    return parseInt(`${horas * 60}`)
  }

  static convertirMinutosAHoras(minutes: number) {
    if (minutes <= 0) {
      return 0
    }
    const hours = minutes / 60
    return hours
  }

  static ObtenerPrimerYUltimaFechaDelAñoActual() {
    const fecha = dayjs()
    return {
      fechaInicio: fecha.startOf('year').toDate(),
      fechaFin: fecha.endOf('year').toDate(),
    }
  }

  static convertirMinutosADiasHorasYMinutos(minutos: number) {
    const dias = Math.floor(minutos / (diaLaboralHoras * 60))
    const minutosSobrantes = minutos % (diaLaboralHoras * 60)
    const horas = Math.floor(minutosSobrantes / 60)
    const minutosSobranteshora = minutosSobrantes % 60

    return {
      dias: dias,
      horas: horas,
      minutos: minutosSobranteshora,
      diaLaboral: diaLaboralHoras,
    }
  }

  static esFechaValida(fecha: string | Date): boolean {
    return dayjs(fecha).isValid()
  }

  static esHoraMayorOIgual(hora1: string, hora2: string): boolean {
    const [h1, m1] = hora1.split(':').map(Number)
    const [h2, m2] = hora2.split(':').map(Number)

    const minutos1 = h1 * 60 + m1
    const minutos2 = h2 * 60 + m2

    return minutos1 >= minutos2
  }

  static fechasIgualesSinMilisegundos(fechaUno: Date, fechaDos: Date): boolean {
    const fechaUnoDayjs = dayjs(fechaUno)
    const fechaDosDayjs = dayjs(fechaDos)
    return fechaUnoDayjs.isSame(fechaDosDayjs, 'date')
  }

  static esAnioBisiesto(gestion: number): boolean {
    return (gestion % 4 === 0 && gestion % 100 !== 0) || gestion % 400 === 0
  }
}
