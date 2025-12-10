import dayjs, { Dayjs } from 'dayjs'
export class LibreriaHoras {
  //rangoHoraLaboral: number[] = [30600000, 45000000, 52200000, 66600000]

  static horaAMilisegundos(hora: any): number {
    const [horas, minutos] = hora.split(':')
    return parseInt(horas) * 3600000 + parseInt(minutos) * 60000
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

  static esFueraHorarioLaboral(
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

  static validacionFueraHoraLaboral(
    horaInicio: Date | string,
    horaFin: Date | string,
    horaAsignada: Date[] | string[]
  ) {
    const rangoHoraLaboral: number[] = horaAsignada.map((hora) =>
      this.horaAMilisegundos(hora)
    )
    const horaInicioM = this.horaAMilisegundos(horaInicio)
    const horaFinM = this.horaAMilisegundos(horaFin)
    return (
      this.esFueraHorarioLaboral(horaInicioM, rangoHoraLaboral) ||
      this.esFueraHorarioLaboral(horaFinM, rangoHoraLaboral)
    )
  }
  static validacionHorarioLaboral(
    horaIngresada: Date | string,
    horaAsignada: Date[] | string[]
  ) {
    const rangoHoraLaboral: number[] = horaAsignada.map((hora) =>
      this.horaAMilisegundos(hora)
    )
    const horaInicioM = this.horaAMilisegundos(horaIngresada)
    return this.dentroHorarioLaboral(horaInicioM, rangoHoraLaboral)
  }

  static milisegundosAHora(milisegundos: number) {
    const horas = Math.floor(milisegundos / 3600000)
    const minutos = Math.floor((milisegundos % 3600000) / 60000)
    const hora = String(horas).padStart(2, '0')
    const minuto = String(minutos).padStart(2, '0')
    return `${hora}:${minuto}`
  }

  static horasTotales(horaInicio: string, horaFin: string) {
    const horaInicioM = this.horaAMilisegundos(horaInicio)
    const horaFinM = this.horaAMilisegundos(horaFin)
    return horaFinM - horaInicioM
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

  static calcularHorasPeriodo = (
    horaInicio: string,
    horaFin: string,
    horarioUsuario: any[]
  ) => {
    let horaTotalPermiso = LibreriaHoras.horasTotales(horaInicio, horaFin)
    const periodoHoraInicio = LibreriaHoras.numeroPeriodo(
      horarioUsuario,
      horaInicio
    )
    const periodoHoraFin = LibreriaHoras.numeroPeriodo(horarioUsuario, horaFin)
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
      const horaDescanzo = LibreriaHoras.horasTotales(salida, entrada)
      horaTotalPermiso = horaTotalPermiso - horaDescanzo
    }
    return horaTotalPermiso
  }

  static calcularHorasPorDias = (
    fechaInicio: string,
    fechaFin: string,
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
    const cantidadDias = this.calcularDiasLaborales(
      dayjs(fechaInicio),
      dayjs(fechaFin)
    )
    const horasTotal = cantidadDias * cantidadHoras
    return { cantidadDias, cantidadHoras, horasTotal }
  }

  static convertirMilisegundoAHora(tiempoMilisegundo: number) {
    return +(tiempoMilisegundo / 3600000).toFixed(2)
  }
  static obtenerHorasTotales(
    fechaInicio: string,
    fechaFin: string,
    horaInicio: string,
    horaFin: string,
    horarioUsuario: any[]
  ) {
    let horaTotalPermiso = this.horasTotales(horaInicio, horaFin)
    const periodoHoraInicio = this.numeroPeriodo(horarioUsuario, horaInicio)
    const periodoHoraFin = this.numeroPeriodo(horarioUsuario, horaFin)
    if (periodoHoraInicio !== periodoHoraFin) {
      let horaSalida = ''
      let horaEntrada = ''
      for (let i = 0; i < horarioUsuario.length; i++) {
        if (i % 2 === 0) {
          horaSalida = horarioUsuario[i].horaSalida
        } else {
          horaEntrada = horarioUsuario[i].horaEntrada
        }
      }
      horaTotalPermiso =
        horaTotalPermiso - this.horasTotales(horaSalida, horaEntrada)
    }
    const cantidadDias = this.calcularDiasLaborales(
      dayjs(fechaInicio),
      dayjs(fechaFin)
    )
    const cantidadHoras = this.convertirMilisegundoAHora(horaTotalPermiso)
    const horasTotal = cantidadDias * cantidadHoras
    return horasTotal
  }

  static calcularDiferenciaEntreDosHoras(horaInicio: string, horaFin: string) {
    const horaInicioDays = dayjs(horaInicio, 'HH:mm')
    const horaFinDays = dayjs(horaFin, 'HH:mm')
    return horaInicioDays.diff(horaFinDays, 'minute') * -1
  }

  static formatoHoraMinutos(hora: string) {
    const [horas, minutos] = hora.split(':')
    return `${horas}:${minutos}`
  }

  static obtenerTiempoDePermisoEnHoras(horasPermiso: number) {
    const horas = Math.floor(horasPermiso)
    const minutos = (horasPermiso - horas) * 60
    const minutosRedondeados = Math.round(minutos)
    const horasString = horas === 1 ? `${horas} hora` : `${horas} horas`
    const minutosString =
      minutosRedondeados === 1
        ? `${minutosRedondeados} minuto`
        : `${minutosRedondeados} minutos`
    if (horas === 0) {
      return minutosString
    }
    if (minutosRedondeados === 0) {
      return horasString
    }
    return `${horasString} ${minutosString}`
  }

  static convertirHoraDecimalAHora(horaDecimal: number) {
    let horas = Math.floor(horaDecimal)
    let minutosDecimales = horaDecimal - horas
    let minutos = Math.round(minutosDecimales * 60)
    if (minutos >= 60) {
      horas += 1
      minutos -= 60
    }
    //minutos = minutos < 10 ? `0 ${minutos}` : minutos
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

  static obtenerMinutosTotales = (
    fechaInicio: string,
    fechaFin: string,
    horaInicio: string,
    horaFin: string,
    horarioUsuario: any[]
  ) => {
    let { totalMinutos } = this.calcularDiferenciaHoras(horaInicio, horaFin)
    const periodoHoraInicio = this.numeroPeriodo(horarioUsuario, horaInicio)
    const periodoHoraFin = this.numeroPeriodo(horarioUsuario, horaFin)
    if (periodoHoraInicio !== periodoHoraFin) {
      let horaSalida = ''
      let horaEntrada = ''
      for (let indice = 0; indice < horarioUsuario.length; indice++) {
        if (indice % 2 === 0) {
          horaSalida = horarioUsuario[indice].horaSalida
        } else {
          horaEntrada = horarioUsuario[indice].horaEntrada
        }
      }
      const horaAlmuerzo = this.calcularDiferenciaHoras(horaSalida, horaEntrada)
      totalMinutos = totalMinutos - horaAlmuerzo.totalMinutos
    }
    const cantidadDias = this.calcularDiasLaborales(
      dayjs(fechaInicio),
      dayjs(fechaFin)
    )
    const minutosTotales = cantidadDias * totalMinutos
    return { cantidadDias, totalMinutos, minutosTotales }
  }

  static HoraEstaEntreRango = (inicio: string, fin: string, hora: string) => {
    const formato = 'HH:mm:ss'
    const horaInicio = dayjs(inicio, formato).isValid()
      ? inicio
      : `${inicio}:00`

    const horaFin = dayjs(inicio, formato).isValid() ? fin : `${fin}:00`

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
  static diferenciaEntreHorasHHMM = (inicio: string, fin: string) => {
    const duration = dayjs(fin, 'HH:mm').diff(dayjs(inicio, 'HH:mm'), 'hour')

    return duration
  }
  static diferenciaEntreHorasHHMMRetornaMinutos = (
    inicio: string,
    fin: string
  ) => {
    const duration = dayjs(fin, 'HH:mm').diff(dayjs(inicio, 'HH:mm'), 'minutes')

    return duration
  }
  static HoraEsMayorIgual = (hora1: string, hora2: string) => {
    const Hora1 = dayjs(hora1, 'HH:mm')

    const Hora2 = dayjs(hora2, 'HH:mm')

    return Hora1.isAfter(Hora2) || Hora1.isSame(Hora2)
  }
  static HoraEsMenor = (hora1: string, hora2: string) => {
    const Hora1 = dayjs(hora1, 'HH:mm')

    const Hora2 = dayjs(hora2, 'HH:mm')

    return Hora1.isBefore(Hora2)
  }
}
