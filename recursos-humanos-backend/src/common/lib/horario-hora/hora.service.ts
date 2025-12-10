import { Injectable } from '@nestjs/common'
import dayjs, { ManipulateType } from 'dayjs'
import { Periodo } from '../../../application/control-asistencia/entity/periodo.entity'
import { horasDinamicas } from '../../../application/solicitud-salida/dto/horasDinamicas.dto'

@Injectable()
export class HorarioHoraService {
  static obtenerFecha(fecha?: string): dayjs.Dayjs {
    return fecha ? dayjs(fecha) : dayjs()
  }

  static esHoraValida(hora: string): boolean {
    const formatoHora = /^([01]\d|2[0-3]):([0-5]\d)$/

    if (!formatoHora.test(hora)) {
      return false
    }

    const [horas, minutos] = hora.split(':')
    const horasNum = parseInt(horas, 10)
    const minutosNum = parseInt(minutos, 10)

    return (
      horasNum >= 0 && horasNum <= 23 && minutosNum >= 0 && minutosNum <= 59
    )
  }

  static esHoraCeros(hora: string): boolean {
    return hora !== '00:00'
  }

  static horaCadenaHHMMSSAFormatoHoraHHMMSS(fecha: string, hora: string) {
    const [hour, minute, second] = hora.split(':').map(Number)
    return dayjs(fecha)
      .set('hour', hour)
      .set('minute', minute)
      .set('second', second)
  }

  static horaCadenaHHMMAFormatoHoraHHMMSS(
    fecha: string,
    hora: string
  ): dayjs.Dayjs {
    const [hour, minute] = hora.split(':').map(Number)
    return dayjs(fecha).set('hour', hour).set('minute', minute).set('second', 0)
  }

  static hora(hora: string) {
    return dayjs()
      .set('hour', parseInt(hora.split(':')[0]))
      .set('minute', parseInt(hora.split(':')[1]))
  }

  static finalDelDia() {
    return dayjs().set('hour', 23).set('minute', 59)
  }

  static compararHoraIgual(horaUno: dayjs.Dayjs, horaDos: dayjs.Dayjs) {
    return horaUno.isSame(horaDos)
  }

  static compararHoraMayor(horaUno: dayjs.Dayjs, horaDos: dayjs.Dayjs) {
    return horaUno.isAfter(horaDos)
  }

  static compararHoraMenor(horaUno: dayjs.Dayjs, horaDos: dayjs.Dayjs) {
    return horaUno.isBefore(horaDos)
  }

  static compararHoraIgualOMayor(horaUno: dayjs.Dayjs, horaDos: dayjs.Dayjs) {
    return horaUno.isSame(horaDos) || horaUno.isAfter(horaDos)
  }

  static compararHoraIgualOMenor(horaUno: dayjs.Dayjs, horaDos: dayjs.Dayjs) {
    return horaUno.isSame(horaDos) || horaUno.isBefore(horaDos)
  }

  static compararHoraEntreHoras(
    horaUno: dayjs.Dayjs,
    horaDos: dayjs.Dayjs,
    horaTres: dayjs.Dayjs
  ) {
    return (
      (horaUno.isSame(horaDos) || horaUno.isAfter(horaDos)) &&
      (horaUno.isSame(horaTres) || horaUno.isBefore(horaTres))
    )
  }

  static validarHoraEntreHoras(
    hora: string,
    horaDos: string,
    horaTres: string
  ) {
    const horaUnoDayjs = dayjs(hora, 'HH:mm')
    const horaDosDayjs = dayjs(horaDos, 'HH:mm')
    const horaTresDayjs = dayjs(horaTres, 'HH:mm')
    const esAntesIgual =
      horaDosDayjs.isBefore(horaUnoDayjs) || horaDosDayjs.isSame(horaUnoDayjs)
    const esDespuesIgual =
      horaTresDayjs.isAfter(horaUnoDayjs) || horaTresDayjs.isSame(horaUnoDayjs)
    return esAntesIgual && esDespuesIgual
  }

  static restarTiempo(
    hora: dayjs.Dayjs,
    cantidad: number,
    tiempo: ManipulateType
  ) {
    return hora.subtract(cantidad, tiempo).format('HH:mm')
  }

  static restarMinutos(hora: string, cantidad: number) {
    const horaInicio = dayjs(hora, 'HH:mm')
    return horaInicio.subtract(cantidad, 'minute').format('HH:mm')
  }

  static sumarTiempo(
    hora: dayjs.Dayjs,
    cantidad: number,
    tiempo: ManipulateType
  ) {
    return hora.add(cantidad, tiempo).format('HH:mm')
  }

  static horaAMilisegundos(hora: any): number {
    const [horas, minutos] = hora.split(':')
    return parseInt(horas) * 3600000 + parseInt(minutos) * 60000
  }

  static calculoHoraCompensacion(compensaciones: any[]) {
    let horaTotalCompensar = 0
    compensaciones.forEach((compensacion) => {
      horaTotalCompensar =
        horaTotalCompensar +
        this.horaAMilisegundos(compensacion.horaFin) -
        this.horaAMilisegundos(compensacion.horaInicio)
    })
    return horaTotalCompensar
  }

  static dentroHorarioLaboral(
    horaMilisegundos: number,
    rangoHoraLaboral: number[]
  ) {
    let respuesta = false
    const size = rangoHoraLaboral.length / 2
    for (let i = 0; i <= size; i = i + 2) {
      if (
        horaMilisegundos >= rangoHoraLaboral[i] &&
        horaMilisegundos <= rangoHoraLaboral[i + 1]
      )
        respuesta = true
    }
    return respuesta
  }

  static fueraHorarioLaboral(
    horaMilisegundos: number,
    rangoHoraLaboral: number[]
  ) {
    let respuesta = false
    const size = rangoHoraLaboral.length / 2
    for (let i = 0; i <= size; i = i + 2) {
      if (
        horaMilisegundos > rangoHoraLaboral[i] &&
        horaMilisegundos < rangoHoraLaboral[i + 1]
      )
        respuesta = true
    }
    return respuesta
  }

  static horasTotales(horaInicio: string, horaFin: string) {
    const horaInicioM = this.horaAMilisegundos(horaInicio)
    const horaFinM = this.horaAMilisegundos(horaFin)
    return horaFinM - horaInicioM
  }

  static rangoHoraLaboralMilisegundo(horaAsignada: Date[] | string[]) {
    const rangoHoraLaboral: number[] = horaAsignada.map((hora) =>
      this.horaAMilisegundos(hora)
    )
    return rangoHoraLaboral
  }

  static validacionFueraHoraLaboral(
    horaInicio: Date | string,
    horaFin: Date | string,
    horaAsignada: Date[] | string[]
  ) {
    const rangoHoraLaboral: number[] =
      this.rangoHoraLaboralMilisegundo(horaAsignada)
    const horaInicioM = this.horaAMilisegundos(horaInicio)
    const horaFinM = this.horaAMilisegundos(horaFin)
    return (
      this.fueraHorarioLaboral(horaInicioM, rangoHoraLaboral) ||
      this.fueraHorarioLaboral(horaFinM, rangoHoraLaboral)
    )
  }

  static validacionHorarioLaboral(
    horaIngresada: Date | string,
    horaAsignada: Date[] | string[]
  ) {
    const rangoHoraLaboral: number[] =
      this.rangoHoraLaboralMilisegundo(horaAsignada)
    const horaInicioM = this.horaAMilisegundos(horaIngresada)
    return this.dentroHorarioLaboral(horaInicioM, rangoHoraLaboral)
  }

  static rangoEntreHoras(
    horaInicio: Date | string,
    horaFin: Date | string,
    horaAsignada: Date | string
  ) {
    const horaInicioM = this.horaAMilisegundos(horaInicio)
    const horaFinM = this.horaAMilisegundos(horaFin)
    const horaAsignadaM = this.horaAMilisegundos(horaAsignada)
    if (horaAsignadaM >= horaInicioM && horaAsignadaM <= horaFinM) return true
    else return false
  }

  static verificarRangoHoras(
    horaInicio: string,
    horaFin: string,
    horaComparar: string
  ) {
    const [inicioHoras, inicioMinutos] = horaInicio.split(':').map(Number)
    const [finHoras, finMinutos] = horaFin.split(':').map(Number)
    const [compararHoras, compararMinutos] = horaComparar.split(':').map(Number)

    const minutosInicio = inicioHoras * 60 + inicioMinutos
    const minutosFin = finHoras * 60 + finMinutos
    const minutoComparar = compararHoras * 60 + compararMinutos

    if (minutoComparar >= minutosInicio && minutoComparar <= minutosFin)
      return true
    else return false
  }

  static numeroPeriodo(periodos: any[], hora: string) {
    for (let i = 0; i < periodos.length; i++) {
      if (
        this.rangoEntreHoras(
          periodos[i].horaEntrada,
          periodos[i].horaSalida,
          hora
        )
      )
        return i
    }
    return -1
  }

  static convertirMilisegundoAHora(tiempoMilisegundo: number) {
    return +(tiempoMilisegundo / 3600000).toFixed(2)
  }

  static convertirMilisegundoHora(milisegundos) {
    const horas = Math.floor(milisegundos / (1000 * 60 * 60))
    const minutos = Math.floor((milisegundos % (1000 * 60 * 60)) / (1000 * 60))
    return {
      horas: horas,
      minutos: minutos,
    }
  }

  static HoraEstaEntreRango = (inicio: string, fin: string, hora: string) => {
    const formato = 'HH:mm:ss'
    const horaInicio = dayjs(inicio, formato).isValid()
      ? inicio
      : `${inicio}:00`

    const horaFin = dayjs(inicio, formato).isValid() ? fin : `${fin}:59`

    const horaHora = dayjs(hora, formato).isValid() ? hora : `${hora}:00`
    const Inicio = dayjs(horaInicio, formato)

    const Fin = dayjs(horaFin, formato)

    const Hora = dayjs(horaHora, formato)

    return (
      (Hora.isAfter(Inicio) && Hora.isBefore(Fin)) ||
      Hora.isSame(Inicio) ||
      Hora.isSame(Fin)
    )
  }

  static obtenerHora = (fecha: Date) => {
    return dayjs(fecha).format('HH:mm')
  }

  static HoraEsMayorIgual = (hora1: string, hora2: string) => {
    const Hora1 = dayjs(hora1, 'HH:mm')

    const Hora2 = dayjs(hora2, 'HH:mm')

    return Hora1.isAfter(Hora2) || Hora1.isSame(Hora2)
  }

  static HoraEsMenorIgual = (hora1: string, hora2: string) => {
    const Hora1 = dayjs(hora1, 'HH:mm')

    const Hora2 = dayjs(hora2, 'HH:mm')

    return Hora1.isBefore(Hora2) || Hora1.isSame(Hora2)
  }

  static diferenciaEntreHoras = (inicio: string, fin: string) => {
    const duration = dayjs(fin, 'HH:mm').diff(dayjs(inicio, 'HH:mm'), 'minute')

    return duration
  }

  static diferenciaEntreHorasHHMM = (inicio: string, fin: string) => {
    const duration = dayjs(fin, 'HH:mm').diff(dayjs(inicio, 'HH:mm'), 'hour')

    return duration
  }

  static diferenciaEntreHorasHHMMRetornaEnMinutos = (
    inicio: string,
    fin: string
  ) => {
    const duration = dayjs(fin, 'HH:mm').diff(dayjs(inicio, 'HH:mm'), 'minutes')

    return duration
  }

  static agregarMinutosAHHmm = (hora: string, minutos: number) => {
    const duration = dayjs(hora, 'HH:mm')
      .add(minutos, 'minutes')
      .format('HH:mm')
    return duration
  }

  static totalHorasDinamicas(
    horasDinamicas: horasDinamicas[],
    periodos: Periodo[]
  ) {
    let cantidadMinutos = 0
    horasDinamicas.map((horaDinamica) => {
      periodos.map((periodo) => {
        if (
          this.HoraEstaEntreRango(
            periodo.horaEntrada,
            periodo.horaSalida,
            horaDinamica.horaInicio
          ) &&
          this.HoraEstaEntreRango(
            periodo.horaEntrada,
            periodo.horaSalida,
            horaDinamica.horaFin
          )
        ) {
          cantidadMinutos =
            cantidadMinutos +
            this.diferenciaEntreHorasHHMMRetornaEnMinutos(
              horaDinamica.horaInicio,
              horaDinamica.horaFin
            )
        } else {
          if (
            this.HoraEsMayorIgual(horaDinamica.horaFin, periodo.horaSalida) &&
            this.HoraEstaEntreRango(
              periodo.horaEntrada,
              periodo.horaSalida,
              horaDinamica.horaInicio
            )
          ) {
            cantidadMinutos =
              cantidadMinutos +
              this.diferenciaEntreHorasHHMMRetornaEnMinutos(
                horaDinamica.horaInicio,
                periodo.horaSalida
              )
          }

          if (
            this.HoraEsMenor(horaDinamica.horaInicio, periodo.horaEntrada) &&
            this.HoraEstaEntreRango(
              periodo.horaEntrada,
              periodo.horaSalida,
              horaDinamica.horaFin
            )
          ) {
            cantidadMinutos =
              cantidadMinutos +
              this.diferenciaEntreHorasHHMMRetornaEnMinutos(
                periodo.horaEntrada,
                horaDinamica.horaFin
              )
          }
        }
      })
    })
    return cantidadMinutos > 0 ? Number((cantidadMinutos / 60).toFixed(2)) : 0
  }

  static HoraEsMayor = (hora1: string, hora2: string) => {
    const formato = 'HH:mm:ss'
    const Hora1 = dayjs(hora1, formato).isValid() ? hora1 : `${hora1}:00`
    const Hora2 = dayjs(hora2, formato).isValid() ? hora2 : `${hora2}:00`

    const Hora1Formateado = dayjs(Hora1, formato)
    const Hora2Formateado = dayjs(Hora2, formato)
    return Hora1Formateado.isAfter(Hora2Formateado)
  }

  static HoraEsMenor = (hora1: string, hora2: string) => {
    const formato = 'HH:mm:ss'
    const Hora1 = dayjs(hora1, formato).isValid() ? hora1 : `${hora1}:00`
    const Hora2 = dayjs(hora2, formato).isValid() ? hora2 : `${hora2}:00`
    const Hora1Formateado = dayjs(Hora1, formato)
    const Hora2Formateado = dayjs(Hora2, formato)
    return Hora1Formateado.isBefore(Hora2Formateado)
  }

  static diferenciaDeMinutosEntreHorasHHMM = (inicio: string, fin: string) => {
    const duration = dayjs(fin, 'HH:mm').diff(dayjs(inicio, 'HH:mm'), 'minutes')

    return duration
  }

  static convertirNumeroAPositivo = (numero: number) => {
    if (numero < 0) {
      return numero * -1
    }
    return numero
  }

  static sumarMinutosAUnaHora = (hora: string, minutos: number) => {
    const horaSumada = dayjs(hora, 'HH:mm')
      .add(minutos, 'minute')
      .format('HH:mm')
    return horaSumada
  }

  static subtraerMinutosAUnaHora = (hora: string, minutos: number) => {
    const horaSumada = dayjs(hora, 'HH:mm')
      .subtract(minutos, 'minute')
      .format('HH:mm')
    return horaSumada
  }

  static sumarHorasAUnaHora = (hora: string, horas: number) => {
    const nuevaHora = dayjs(hora, 'HH:mm').add(horas, 'hour').format('HH:mm')
    return nuevaHora
  }

  static subtraerHorasAUnaHora = (hora: string, horas: number) => {
    const nuevaHora = dayjs(hora, 'HH:mm')
      .subtract(horas, 'hour')
      .format('HH:mm')
    return nuevaHora
  }

  static intervaloDosHoras = (horaInicio: string, horaFin: string) => {
    const start = dayjs(horaInicio, 'HH:mm')
    const end = dayjs(horaFin, 'HH:mm')
    const diffInMinutes = end.diff(start, 'minute') // Diferencia en minutos
    const halfDiffInMinutes = diffInMinutes / 2 // La mitad de la diferencia
    const middleTime = start.add(halfDiffInMinutes, 'minute')
    return middleTime.format('HH:mm')
  }

  static redondearHora(hora: number) {
    const parteEntera = Math.floor(hora) // Parte entera
    const parteDecimal = Math.round((hora - parteEntera) * 10)
    if (parteDecimal >= 9) {
      return parteEntera + 1
    }
    return hora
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
    const hours = totalMinutos / 60
    return Number(hours.toFixed(2))
  }
}
