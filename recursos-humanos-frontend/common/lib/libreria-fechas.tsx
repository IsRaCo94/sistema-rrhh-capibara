import dayjs, { Dayjs } from 'dayjs'

export class LibreriaFechas {
  static convertirFechaDJS(fecha: string | Date) {
    return dayjs(fecha)
  }

  static validarFecha(fecha: Dayjs | string) {
    return dayjs(fecha).isValid()
  }

  static formatearYYYYMMDD(fecha: Dayjs | string | Date) {
    return dayjs(fecha).format('YYYY-MM-DD')
  }

  static formatearDDMMYYYY(fecha: string) {
    return dayjs(fecha).format('DD/MM/YYYY')
  }

  static formatearDDMMYYYYHHmm(fecha: string) {
    return dayjs(fecha).format('DD/MM/YYYY HH:mm')
  }

  static obtenerGestion(fecha: string | Dayjs) {
    return dayjs(fecha).year()
  }

  static obtenerMes(fecha: string | Dayjs) {
    return dayjs(fecha).month()
  }

  static cantidadDiasentreFechas(fechaInicio: Dayjs, fechaFin: Dayjs) {
    const diferenciaEnDias = fechaFin.diff(fechaInicio, 'day')
    return diferenciaEnDias
  }
  /**
   * Obtiene el último día del mes a partir de un mes y un año
   * @param {number} nroMes - Debe empezar de 1. Ej. Si es enero, es 1
   * @param {number} anio - El año
   * @returns {dayjs.Dayjs} La fecha con el último día de mes
   */
  static obtenerUltimaFecha(nroMes: number, anio: number) {
    return dayjs(`${anio}-${nroMes < 10 ? '0' : ''}${nroMes}-01`)
      .add(1, 'month')
      .endOf('month')
  }

  /**
   * Obtiene el último día del mes a partir de un mes y un año
   * @param {number} nroMes - Debe empezar de 1. Ej. Si es enero, es 1
   * @param {number} anio - El año
   * @returns {dayjs.Dayjs} La fecha con el último día de mes
   */
  static obtenerUltimaFechaDelMes(nroMes: number, anio: number) {
    return dayjs(`${anio}-${nroMes < 10 ? '0' : ''}${nroMes}-01`)
      .add(1, 'month')
      .subtract(1, 'day')
  }

  /**
   * Obtiene el 1er día del mes anterior respecto al nroMes
   * @param {number} nroMes - Debe empezar de 1. Ej. Si es enero, es 1
   * @param {number} anio - El año
   * @returns {dayjs.Dayjs} La fecha con el primer día de mes anterior
   */
  static obtenerFechaUnMesAnterior(nroMes: number, anio: number) {
    return dayjs(`${anio}-${nroMes < 10 ? '0' : ''}${nroMes}-01`).subtract(
      1,
      'month'
    )
  }

  static armarFechaMesDia(dia: number, nroMes: number, anio: number) {
    return dayjs(
      `${anio}-${nroMes < 10 ? '0' : ''}${nroMes}-${dia < 10 ? '0' : ''}${dia}`
    ).format('YYYY-MM-DD')
  }

  /**
   * Verifica si una fecha1 es antes que otra fecha2
   * @param {string} fecha1 - la primera fecha
   * @param {string} fecha2 - la segunda fecha
   * @returns {boolean} La fecha con el último día de mes
   */
  static esAntesDe(fecha1: string, fecha2: string) {
    return dayjs(fecha1).isBefore(dayjs(fecha2))
  }

  /**
   * Verifica si una hora1 es antes que otra hora2
   * @param {string} hora1 - la primera hora
   * @param {string} hora2 - la segunda hora
   * @returns {boolean} La fecha con el último día de mes
   */
  static horaEsAntesDe(hora1: string, hora2: string) {
    return dayjs(hora1, 'HH:mm').isBefore(dayjs(hora2, 'HH:mm'))
  }

  /**
   * Verifica si una fecha1 es menor o igual que fecha2
   * @param {string} fecha1 - la primera fecha
   * @param {string} fecha2 - la segunda fecha
   * @returns {boolean} La fecha con el último día de mes
   */
  static fechaAntesIgualDe(fecha1: string, fecha2: string) {
    return (
      dayjs(fecha1).isBefore(dayjs(fecha2)) ||
      dayjs(fecha1).isSame(dayjs(fecha2))
    )
  }
  /**
   * Verifica si una fecha1 es menor que fecha2
   * @param {string} fecha1 - la primera fecha
   * @param {string} fecha2 - la segunda fecha
   * @returns {boolean} La fecha con el último día de mes
   */
  static fechaAntesDe(fecha1: string, fecha2: string) {
    return dayjs(fecha1).isBefore(dayjs(fecha2))
  }

  /**
   * Transforma una fecha a un formato dayjs
   * @param {string} fecha - una cadena con fecha
   * @returns {dayjs.Dayjs} La fecha pero en Dayjs
   */
  static convertirADayJs(fecha: Date | string | undefined, formato?: string) {
    if (!fecha) return dayjs()
    return formato ? dayjs(fecha, formato) : dayjs(fecha)
  }

  static obtenerUltimaFechaDelAnio(anio: number) {
    return dayjs(`31/12/${anio}`, 'DD/MM/YYYY')
  }

  static convertirFormatoFecha(fecha: string) {
    const partes = fecha.split('-')
    const fechaFormateada = `${partes[2]}-${partes[1]}-${partes[0]}`
    return fechaFormateada
  }

  static convertirFecha(fecha: string | Dayjs) {
    return dayjs(fecha, 'ddd, DD MMM YYYY HH:mm:ss [GMT]').format('YYYY-MM-DD')
  }

  static obtenerDia(fecha: string): string {
    const diasSemana = [
      'Domingo',
      'Lunes',
      'Martes',
      'Miércoles',
      'Jueves',
      'Viernes',
      'Sábado',
    ]
    return diasSemana[dayjs(fecha).day()]
  }

  static obtenerFechaActual() {
    return dayjs()
  }

  static obtenerMesActual() {
    return dayjs().month()
  }

  static obtenerGestionActual() {
    return dayjs().year()
  }

  // TODO: analizar el método con el nuevo módulo de Periodos de Corte
  static obtenerFechaCorte() {
    return dayjs().set('year', 2023).set('month', 6).set('date', 26).toString()
  }

  static obtenerFechaActualDDMMYYYY() {
    return dayjs().format('DD-MM-YYYY')
  }

  static obtenerFechaActualYYYYMMDD() {
    return dayjs().format('YYYY-MM-DD')
  }

  static obtenerNombreMesPorNumero(numeroMes: number) {
    const meses = [
      'enero',
      'febrero',
      'marzo',
      'abril',
      'mayo',
      'junio',
      'julio',
      'agosto',
      'septiembre',
      'octubre',
      'noviembre',
      'diciembre',
    ]
    // const mes = dayjs().month(numeroMes).locale('es').format('MMMM')
    return meses[numeroMes - 1]
  }

  static errorHoras(horaUno: string, horaDos: string) {
    let [hora, minuto] = horaUno.split(':')
    let [horaComparar, minutoComparar] = horaDos.split(':')
    if (parseInt(hora) === parseInt(horaComparar)) {
      if (parseInt(minuto) > parseInt(minutoComparar)) {
        return true
      } else {
        return false
      }
    } else if (parseInt(hora) > parseInt(horaComparar)) {
      return true
    } else {
      return false
    }
  }

  static errorHorasMinimo(horaUno: string, horaDos: string) {
    let [hora, minuto] = horaUno.split(':')
    let [horaComparar, minutoComparar] = horaDos.split(':')
    if (parseInt(hora) === parseInt(horaComparar)) {
      if (parseInt(minuto) >= parseInt(minutoComparar)) {
        return true
      } else {
        return false
      }
    } else if (parseInt(hora) > parseInt(horaComparar)) {
      return true
    } else {
      return false
    }
  }

  static formatoHoras(hora: string) {
    const [hour, minute] = hora.split(':')
    const nuevahora = dayjs()
      .set('hour', parseInt(hour))
      .set('minute', parseInt(minute))
      .set('second', 0)
      .set('millisecond', 0)
    return nuevahora.format('YYYY-MM-DD HH:mm')
  }

  static convertirHorasHHMM(hora: string | Date | undefined) {
    if (!hora) return dayjs().format('HH:mm')
    const horanueva = dayjs(hora, 'HH:mm')
    const datoHora = horanueva.format('HH:mm')
    return datoHora
  }
  static convertirHoraADate(hora: string | Date | undefined) {
    return dayjs(hora, 'HH:mm').toDate()
  }

  static diffHoras(hora: string, horaDos: string) {
    const hora_uno = dayjs(hora, 'HH:mm')
    const hora_dos = dayjs(horaDos, 'HH:mm')
    return hora_dos.diff(hora_uno)
  }

  static diffEnMinutosDeHoras(hora: string, horaDos: string) {
    const hora_uno = dayjs(hora, 'HH:mm')
    const hora_dos = dayjs(horaDos, 'HH:mm')
    return hora_dos.diff(hora_uno, 'minutes')
  }

  static aumentarUnMesAUnaFecha(fecha: string) {
    return dayjs(fecha).add(1, 'month').toDate()
  }

  static obtenerFechaMinima(fecha: string, cantidadDias: number) {
    return dayjs(fecha).subtract(cantidadDias, 'day')
  }

  static obtenerFechaMinimaHabil(
    fecha: string,
    cantidadDias: number,
    feriados: string[]
  ) {
    let fechaDay = dayjs(fecha)
    let fechaReducida = fecha
    let finesSemana = ['Sábado', 'Domingo']
    let dia = 1
    while (dia <= cantidadDias) {
      fechaDay = fechaDay.subtract(1, 'day')
      fechaReducida = fechaDay.format('YYYY-MM-DD')
      const nombreDia = this.obtenerDia(fechaReducida)
      if (!feriados.includes(fechaReducida))
        if (!finesSemana.includes(nombreDia)) {
          dia++
        }
    }
    return dayjs(fechaReducida)
  }

  static obtenerFechaMaximaHabil(
    fecha: string,
    cantidadDias: number,
    feriados: string[]
  ) {
    let fechaDay = dayjs(fecha)
    let fechaMaxima = fecha
    let finesSemana = ['Sábado', 'Domingo']
    let dia = 1
    while (dia <= cantidadDias) {
      fechaDay = fechaDay.add(1, 'day')
      fechaMaxima = fechaDay.format('YYYY-MM-DD')
      const nombreDia = this.obtenerDia(fechaMaxima)
      if (!feriados.includes(fechaMaxima))
        if (!finesSemana.includes(nombreDia)) {
          dia++
        }
    }
    return dayjs(fechaMaxima)
  }

  static esMayorIgualA(fecha1: string, fecha2: string) {
    return (
      dayjs(fecha1).isSame(dayjs(fecha2)) ||
      dayjs(fecha1).isAfter(dayjs(fecha2))
    )
  }

  static esMayorA(fecha1: string, fecha2: string) {
    return dayjs(fecha1).isAfter(dayjs(fecha2))
  }

  static obtenerHoraMinutoActual() {
    return dayjs().format('HH:mm')
  }

  static obtenerUnMesAnteriorDeUnaFecha(fecha: string) {
    const fechaUnMesAnterior = dayjs(fecha)
    return fechaUnMesAnterior.subtract(1, 'month')
  }

  static aumentarDiasAUnaFecha(fecha: string, dias: number) {
    return dayjs(fecha).add(dias, 'day')
  }

  static horaEsAntesIgualDe(hora1: string, hora2: string) {
    return (
      dayjs(hora1, 'HH:mm').isBefore(dayjs(hora2, 'HH:mm')) ||
      dayjs(hora1, 'HH:mm').isSame(dayjs(hora2, 'HH:mm'))
    )
  }

  static horaEsDespuesDe(hora1: string, hora2: string) {
    return dayjs(hora1, 'HH:mm').isAfter(dayjs(hora2, 'HH:mm'))
  }

  static reducirAniosAlaFechaActual(anios: number) {
    return dayjs().subtract(anios, 'year')
  }

  static fechasIguales(fechaInicio: string, fechaFinal: string) {
    const fechaiIni = dayjs(fechaInicio)
    const fechaFin = dayjs(fechaFinal)
    return fechaiIni.isSame(fechaFin, 'day')
  }

  static RangoEntreDosFechas(
    fechaIngresada: string,
    fechaInicio: string,
    fechaFinal: string
  ) {
    return (
      this.esMayorIgualA(fechaIngresada, fechaInicio) &&
      this.fechaAntesIgualDe(fechaIngresada, fechaFinal)
    )
  }

  static fechaIgualMayorActual(fechaIngresada: string) {
    return (
      dayjs(fechaIngresada).isAfter(dayjs(this.obtenerFechaActual())) ||
      dayjs(fechaIngresada).isSame(dayjs(this.obtenerFechaActual()), 'day')
    )
  }

  static calcularDiasLaborales = (fechaInicio: Dayjs, fechaFin: Dayjs) => {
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

  static convertirMilisegundoAHora(horaMilisegundo: number) {
    return +(horaMilisegundo / 3600000).toFixed(2)
  }

  static calculoHorasPorDiasCompensable = (
    fechaInicio: string,
    fechaFin: string,
    horaInicio: string,
    horaFin: string
  ) => {
    const fechainicio = dayjs(fechaInicio)
    const fechafin = dayjs(fechaFin)
    const diferencia = this.diffHoras(horaInicio, horaFin)
    const cantidadHoras = this.convertirMilisegundoAHora(diferencia) // 1 hora = 3600000 milisegundos
    const cantidadMinutos = Math.round((diferencia % 3600000) / 60000) // 1 minuto = 60000 milisegundos
    const cantidadDias = this.calcularDiasLaborales(fechainicio, fechafin)
    const horasTotal = cantidadDias * cantidadHoras
    return { cantidadDias, cantidadHoras, cantidadMinutos, horasTotal }
  }

  static verSiFechaEsFinDeSemana(fecha: string) {
    const dia = this.obtenerDia(fecha)
    if (dia === 'Domingo' || dia === 'Sábado') {
      return true
    }
    return false
  }

  static aumentarUnDiaAUnaFecha(fecha: string) {
    return dayjs(fecha).add(1, 'days')
  }

  static formatearFechaEnEspanol(fecha: string) {
    return dayjs(fecha).locale('es').format('dddd, D [de] MMMM [de] YYYY')
  }
}
