import type { IconName } from '@/components/icon';

/**
 * Perfiles de demostración (app de clase): una cuenta real por cada rol y área.
 * Cada cuenta solo tiene acceso a lo que le corresponde a su rol en el servidor.
 */
export interface DemoAccount {
  label: string;
  sub: string;
  email: string;
  password: string;
}

export interface DemoGroup {
  title: string;
  description: string;
  icon: IconName;
  accounts: readonly DemoAccount[];
}

export const DEMO_GROUPS: readonly DemoGroup[] = [
  {
    title: 'Ciudadanos',
    description: 'Pagan predial, agua y multas; levantan y siguen sus propios reportes.',
    icon: 'home',
    accounts: [
      { label: 'Carlos Ramírez Vega', sub: 'Ciudadano con adeudos y reportes', email: 'ciudadano@citypay.gob.mx', password: 'CityPay-ciudadano-2cb4' },
      { label: 'María Fernanda López Cano', sub: 'Ciudadana nueva, sin historial', email: 'ciudadana@citypay.gob.mx', password: 'CityPay-ciudadana-36c2' },
    ],
  },
  {
    title: 'Tesorería',
    description: 'Personal de área: concilian pagos de su coordinación.',
    icon: 'money',
    accounts: [
      { label: 'Ingresos', sub: 'Concilia pagos de predial, agua y multas', email: 'tesoreria@citypay.gob.mx', password: 'CityPay-tesoreria-02c3' },
      { label: 'Egresos', sub: 'Consulta pagos; sin conciliación', email: 'egresos@citypay.gob.mx', password: 'CityPay-egresos-c17d' },
    ],
  },
  {
    title: 'Servicios municipales',
    description: 'Personal de área: atienden solo los reportes de su coordinación.',
    icon: 'tool',
    accounts: [
      { label: 'Obras Públicas', sub: 'Calles y banquetas', email: 'funcionario@citypay.gob.mx', password: 'CityPay-funcionario-8ad1' },
      { label: 'Catastro', sub: 'Predios y reportes de catastro', email: 'catastro@citypay.gob.mx', password: 'CityPay-catastro-be83' },
      { label: 'Tránsito y Vialidad', sub: 'Multas y semáforos', email: 'transito@citypay.gob.mx', password: 'CityPay-transito-2576' },
      { label: 'Agua Potable', sub: 'Fugas, drenaje y pagos de agua', email: 'agua@citypay.gob.mx', password: 'CityPay-agua-208e' },
      { label: 'Alumbrado Público', sub: 'Luminarias', email: 'alumbrado@citypay.gob.mx', password: 'CityPay-alumbrado-bc89' },
      { label: 'Limpia Pública', sub: 'Basura y residuos', email: 'limpia@citypay.gob.mx', password: 'CityPay-limpia-bcd2' },
      { label: 'Parques y Jardines', sub: 'Áreas verdes', email: 'parques@citypay.gob.mx', password: 'CityPay-parques-ae06' },
    ],
  },
  {
    title: 'Administración',
    description: 'Personal de área con funciones internas.',
    icon: 'lock',
    accounts: [
      { label: 'Recursos Humanos', sub: 'Asigna área a colaboradores', email: 'rrhh@citypay.gob.mx', password: 'CityPay-rrhh-0d69' },
      { label: 'Contraloría', sub: 'Audita pagos y reportes (solo lectura)', email: 'contraloria@citypay.gob.mx', password: 'CityPay-contraloria-69e3' },
    ],
  },
  {
    title: 'Supervisión',
    description: 'Ven todo el municipio y cambian el estado de reportes.',
    icon: 'eye',
    accounts: [
      { label: 'Supervisor general', sub: 'Todas las áreas', email: 'supervisor@citypay.gob.mx', password: 'CityPay-supervisor-337d' },
      { label: 'Supervisión de Contraloría', sub: 'Audita sin conciliar pagos', email: 'supervisor.contraloria@citypay.gob.mx', password: 'CityPay-supervisorcontraloria-ec25' },
    ],
  },
  {
    title: 'Gestión de accesos',
    description: 'Administra cuentas, roles y áreas del personal.',
    icon: 'user',
    accounts: [
      { label: 'Gestor de accesos', sub: 'Control total de cuentas', email: 'admin@citypay.gob.mx', password: 'CityPay-admin-54d0' },
    ],
  },
];
