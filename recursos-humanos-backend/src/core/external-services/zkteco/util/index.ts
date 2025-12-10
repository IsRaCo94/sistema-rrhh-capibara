export class UtilService {
  static removerProtocoloHTTP(url: string) {
    return url.replace(/^https?:\/\//, '')
  }
}
