export default () => ({
  reniec: {
    url_dni:
      process.env.RENIEC_DNI_URL || 'https://dniruc.apisperu.com/api/v1/dni',
    url_ruc:
      process.env.RENIEC_RUC_URL || 'https://api.apis.net.pe/v1/ruc?numero=',
    token: process.env.RENIEC_API_TOKEN || '',
  },
});
