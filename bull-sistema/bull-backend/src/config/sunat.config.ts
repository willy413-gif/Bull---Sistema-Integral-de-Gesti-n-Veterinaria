export default () => ({
  sunat: {
    ruc: process.env.SUNAT_RUC,
    user: process.env.SUNAT_USER,
    password: process.env.SUNAT_PASSWORD,
    pathCert: process.env.SUNAT_PATH_CERT,
    encodeURI: process.env.SUNAT_PATH,
  },
});
