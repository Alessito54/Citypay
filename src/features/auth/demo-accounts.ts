/**
 * Cuentas de demostración (app de clase). Los botones del login rellenan
 * correo y contraseña para no tener que memorizarlas.
 */
export const DEMO_ACCOUNTS: ReadonlyArray<{ label: string; email: string; password: string }> = [
  { label: 'Ciudadano', email: 'ciudadano@citypay.gob.mx', password: 'CityPay-ciudadano-2cb4' },
  { label: 'Obras públicas', email: 'funcionario@citypay.gob.mx', password: 'CityPay-funcionario-8ad1' },
  { label: 'Tesorería (Ingresos)', email: 'tesoreria@citypay.gob.mx', password: 'CityPay-tesoreria-02c3' },
  { label: 'Supervisor', email: 'supervisor@citypay.gob.mx', password: 'CityPay-supervisor-337d' },
  { label: 'Gestor de accesos', email: 'admin@citypay.gob.mx', password: 'CityPay-admin-54d0' },
];
