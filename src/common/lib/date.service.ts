import { Injectable } from '@nestjs/common'
import dayjs from 'dayjs'

@Injectable()
export class DateService {
  static formatearFechaYYYYMMDD(fecha: string) {
    return dayjs(fecha).format('YYYY-MM-DD')
  }

  static obtenerDiaDelMes(fecha) {
    return dayjs(fecha).get('date')
  }

  static obtenerDiasMes(fecha: string) {
    return dayjs(fecha).daysInMonth()
  }

  static cambiarDiaDeFecha(fecha: string, numeroDiaMes: number) {
    return dayjs(fecha).set('date', numeroDiaMes).format('YYYY-MM-DD')
  }

  static formatearHoraHHmm(hora: string) {
    return dayjs(hora).format('HH:mm')
  }

  static obtenerDia(fecha: string): number {
    return dayjs(fecha).get('day')
  }

  static obtenerGestionActual(): number {
    return dayjs().get('year')
  }

  static obtenerGestion(fecha: string): number {
    return dayjs(fecha).get('year')
  }

  static obtenerFechaActualYYYYMMDD(): string {
    return dayjs().format('YYYY-MM-DD')
  }

  static obtenerFormatoYYYYMMDD(fecha: string): Date {
    return dayjs(fecha, 'YYYY-MM-DD').toDate()
  }

  static obtenerFormatoDDMMYYYY(fecha: string): string {
    return dayjs(fecha).format('DD/MM/YYYY')
  }

  static obtenerFechaFormatoDDMMYYYY(): string {
    return dayjs().format('DD/MM/YYYY')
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

  static obtenerFecha(fecha: string | Date): dayjs.Dayjs {
    return dayjs(fecha)
  }

  static fechaMenorA(fechaUno: string, fechaDos: string) {
    const fechaUnoDayjs = dayjs(fechaUno)
    const fechaDosDayjs = dayjs(fechaDos)
    return fechaUnoDayjs.isBefore(fechaDosDayjs)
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
    fecha: string | Date,
    fechaDos: string | Date,
    fechaTres: string | Date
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

  static obtenerFechaDia(fecha: string) {
    return dayjs(fecha).date()
  }

  static obtenerFechaMes(fecha: string) {
    return dayjs(fecha).month() + 1
  }

  static obtenerFechaDelDiaSiguiente(fecha: string, formato: string) {
    return dayjs(fecha).add(1, 'day').format(formato)
  }

  static obtenerFechaDelDiaSiguienteDate(fecha: Date) {
    return dayjs(fecha).add(1, 'day').toDate()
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

  static obtenerFechaAbilDeUnaFecha(fechaFeriado: string) {
    const dia = this.obtenerNombreDia(fechaFeriado)
    if (dia === 'DOMINGO') {
      return this.obtenerFechaDelDiaSiguiente(fechaFeriado, 'DD/MM/YYYY')
    }
    if (dia === 'SABADO') {
      return this.obtenerFechaDelDiaAnterior(fechaFeriado, 'DD/MM/YYYY')
    }
    return this.obtenerFormatoDDMMYYYY(fechaFeriado)
  }

  static obtenerDiaDeFechaDDMMYY(fecha: string) {
    return dayjs(fecha, 'DD/MM/YYYY').date()
  }

  static obtenerFechaMesDDMMYY(fecha: string) {
    return dayjs(fecha, 'DD/MM/YYYY').month() + 1
  }
}
