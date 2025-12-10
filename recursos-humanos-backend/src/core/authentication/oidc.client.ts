import { Issuer } from 'openid-client'

export class ClientOidcService {
  private static client

  static async getInstance() {
    if (ClientOidcService.client) {
      return ClientOidcService.client
    }
    try {
      const issuer = await Issuer.discover(process.env.OIDC_ISSUER || '')
      ClientOidcService.client = new issuer.Client({
        client_id: process.env.OIDC_CLIENT_ID || '',
        client_secret: process.env.OIDC_CLIENT_SECRET,
      })
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Error al conectar a ciudadanía:', error.message)
    }
    return ClientOidcService.client
  }
}
