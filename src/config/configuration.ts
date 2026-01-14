export default () => ({
  port: parseInt(process.env.PORT ?? '3001', 10),
  apiPrefix: process.env.API_PREFIX ?? 'api',
  tz: process.env.TZ ?? 'America/Lima',
  jwt: {
    secret: process.env.JWT_SECRET ?? 'change-me',
    expiresIn: process.env.JWT_EXPIRES_IN ?? '12h',
  },
  db: {
    host: process.env.DB_HOST ?? 'localhost',
    port: parseInt(process.env.DB_PORT ?? '5432', 10),
    user: process.env.DB_USER ?? 'postgres',
    pass: process.env.DB_PASS ?? 'postgres',
    name: process.env.DB_NAME ?? 'tienda',
  },
  seed: {
    superAdminEmail: process.env.SEED_SUPER_ADMIN_EMAIL ?? 'admin@tienda.local',
    superAdminPassword: process.env.SEED_SUPER_ADMIN_PASSWORD ?? 'admin123',
  },
  defaults: {
    orgCode: process.env.DEFAULT_ORG_CODE ?? 'ORG_1',
    orgName: process.env.DEFAULT_ORG_NAME ?? 'Organización 1',
    storeCode: process.env.DEFAULT_STORE_CODE ?? 'CENTRAL',
    storeName: process.env.DEFAULT_STORE_NAME ?? 'Central (Tienda 1)',
    terminalCode: process.env.DEFAULT_TERMINAL_CODE ?? 'CAJA_1',
    terminalName: process.env.DEFAULT_TERMINAL_NAME ?? 'Caja 1',
    centralWarehouseCode: process.env.DEFAULT_WAREHOUSE_CODE ?? 'WH_CENTRAL',
    storeFrontCode: process.env.DEFAULT_FRONT_CODE ?? 'CENTRAL_FRONT',
  },
});
