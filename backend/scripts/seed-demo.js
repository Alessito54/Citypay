/**
 * Llena la base de datos con información de demostración para CityPay (Orizaba, Ver.).
 *
 * Uso (desde backend/):   npm run seed:demo
 *
 * Es seguro correrlo varias veces: primero borra SOLO lo que este script creó
 * (vecinos demo `*@vecinos.citypay.mx`, folios `DEMO-…`) y vuelve a insertarlo.
 * No toca cuentas ni datos reales.
 *
 * Crea:
 *  - 8 vecinos demo (cuentas sin acceso, solo como autores de reportes y pagos)
 *  - ~28 reportes ciudadanos en todas las coordinaciones, con historial de estados
 *  - ~32 pagos (conciliados, con diferencia bancaria y pendientes de banco)
 *  - adeudos y recibos para la cuenta ciudadano@citypay.gob.mx
 */
require('dotenv').config({ quiet: true });
const { Client } = require('pg');

const DEMO_DOMAIN = '@vecinos.citypay.mx';

// Generador determinista: mismos datos en cada corrida.
let seed = 20261207;
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const between = (a, b) => a + rand() * (b - a);

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const fmtFecha = (d) => `${String(d.getDate()).padStart(2, '0')} ${MESES[d.getMonth()]} ${d.getFullYear()}`;
const isoDate = (d) => d.toISOString().slice(0, 10);
const daysAgo = (n, hours = 10) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hours, Math.floor(rand() * 60), 0, 0);
  return d;
};

const VECINOS = [
  'María Fernanda Ruiz Ochoa',
  'José Luis Hernández Pérez',
  'Guadalupe Martínez Sosa',
  'Juan Carlos Romero Díaz',
  'Ana Karen Vázquez Lara',
  'Roberto Méndez Aguilar',
  'Sofía Jiménez Cruz',
  'Miguel Ángel Torres Rivera',
];

const CALLES = [
  'Sur 4 #215, Centro',
  'Oriente 6 #1120, Centro',
  'Poniente 7 #340, Barrio Nuevo',
  'Norte 10 #88, Col. Emiliano Zapata',
  'Av. Colón Oriente #455',
  'Calle Madero Sur #61',
  'Oriente 23 #902, Col. Moctezuma',
  'Sur 13 #1404, Col. Del Valle',
  'Poniente 11 #77, Barrio de Tlachichilco',
  'Av. Poniente 3 #1580',
  'Norte 2 #330, Col. Rafael Alvarado',
  'Sur 21 #210, Col. Electricistas',
  'Calle Cristóbal Colón #19, Barrio de Santa Gertrudis',
  'Oriente 15 #640, Col. Barrio Nuevo',
];

// [título, categoría, icono, prioridad, descripción]
const PROBLEMAS = [
  ['Bache profundo', 'Calles y banquetas', '🚧', 'Alta', 'Bache de unos 40 cm frente a la tienda; ya se ponchó una llanta de un taxi.'],
  ['Banqueta levantada', 'Obras públicas y bacheo', '🚧', 'Media', 'Raíces de un árbol levantaron la banqueta; adultos mayores se tropiezan.'],
  ['Hundimiento en el pavimento', 'Obras públicas y bacheo', '🚧', 'Alta', 'Se está hundiendo el asfalto junto a la alcantarilla después de las lluvias.'],
  ['Semáforo descompuesto', 'Tránsito y vialidad', '🚦', 'Alta', 'El semáforo se queda en rojo en ambos sentidos, se hace mucho tráfico en la mañana.'],
  ['Señal de alto caída', 'Tránsito y vialidad', '🚦', 'Media', 'La señal de alto de la esquina está tirada desde el fin de semana.'],
  ['Lámpara apagada', 'Alumbrado público', '💡', 'Media', 'La calle queda completamente oscura por la noche, da inseguridad.'],
  ['Luminaria intermitente', 'Alumbrado público', '💡', 'Baja', 'La lámpara prende y apaga toda la noche.'],
  ['Poste dañado', 'Alumbrado público', '💡', 'Alta', 'Un camión golpeó el poste y quedó inclinado sobre la banqueta.'],
  ['Fuga de agua', 'Agua', '💧', 'Alta', 'Sale agua limpia del pavimento desde hace tres días, se desperdicia mucha.'],
  ['Sin suministro de agua', 'Agua', '💧', 'Alta', 'Toda la cuadra lleva dos días sin agua en la llave.'],
  ['Alcantarilla tapada', 'Agua', '💧', 'Media', 'Cuando llueve se encharca toda la esquina porque la coladera está tapada.'],
  ['Contenedor lleno', 'Limpieza y residuos', '🗑️', 'Media', 'El contenedor se desborda y los perros riegan la basura.'],
  ['Basura en la vía pública', 'Limpieza y residuos', '🗑️', 'Baja', 'Dejan bolsas de basura en el camellón fuera del horario del camión.'],
  ['Camión recolector no pasó', 'Limpieza y residuos', '🗑️', 'Media', 'El camión de la basura no ha pasado en toda la semana.'],
  ['Juego infantil roto', 'Parques y jardines', '🛝', 'Media', 'El columpio tiene una cadena rota, es peligroso para los niños.'],
  ['Árbol en riesgo de caer', 'Parques y jardines', '🌳', 'Alta', 'Árbol muy inclinado sobre los cables, con las lluvias se puede caer.'],
  ['Pasto muy crecido', 'Parques y jardines', '🌳', 'Baja', 'El pasto del parque ya está a la rodilla, hay muchos mosquitos.'],
  ['Predio con datos incorrectos', 'Catastro y predial', '🏠', 'Baja', 'En mi boleta predial aparece una superficie mayor a la real.'],
];

const DEPT_BY_CATEGORY = (category, title) => {
  const t = title.toLowerCase();
  if (category === 'Tránsito y vialidad') return 'transito';
  if (category === 'Calles y banquetas' || category === 'Vialidad' || category === 'Obras públicas y bacheo') {
    return /semáforo|señal|vial|vehículo/.test(t) ? 'transito' : 'obras_publicas';
  }
  return {
    'Alumbrado público': 'alumbrado',
    Agua: 'agua_potable',
    'Limpieza y residuos': 'limpia_publica',
    'Parques y jardines': 'parques_jardines',
    'Catastro y predial': 'catastro',
  }[category] ?? 'obras_publicas';
};

const NOTAS = {
  Asignado: ['Se asignó cuadrilla para revisión en sitio.', 'Turnado a la coordinación correspondiente.'],
  'En proceso': ['La cuadrilla ya está trabajando en el lugar.', 'Se solicitó material; trabajos en curso.'],
  Resuelto: ['Trabajo terminado y verificado con el ciudadano.', 'Se atendió y se cerró el reporte.'],
};

const SERVICIOS = {
  predial: { conceptos: ['Pago de Predial — 6to Bimestre 2026', 'Pago de Predial — 5to Bimestre 2026', 'Pago anual de Predial 2027 (descuento)'], min: 1800, max: 9500 },
  agua: { conceptos: ['Agua Potable — Consumo Noviembre 2026', 'Agua Potable — Consumo Octubre 2026', 'Reconexión de servicio de agua'], min: 280, max: 1400 },
  multas: { conceptos: ['Infracción de tránsito — Estacionarse en lugar prohibido', 'Infracción de tránsito — Exceso de velocidad', 'Infracción de tránsito — No respetar semáforo'], min: 650, max: 3200 },
};
const BANCOS = ['BBVA México', 'Banamex', 'Santander', 'Banorte', 'HSBC', 'Banco Azteca'];
const METODOS = ['Transferencia SPEI', 'Tarjeta de débito', 'Tarjeta de crédito', 'Pago en ventanilla'];

async function main() {
  if (!process.env.DATABASE_URL) throw new Error('Falta DATABASE_URL en backend/.env');
  const db = new Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();

  try {
    await db.query('BEGIN');

    // ---------- Limpieza de una corrida anterior ----------
    const prev = await db.query(`select id from users where email like $1`, ['%' + DEMO_DOMAIN]);
    const prevIds = prev.rows.map((r) => r.id);
    await db.query(`delete from payments where folio like 'DEMO-%'`);
    await db.query(`delete from debts where folio like 'DEMO-%'`);
    if (prevIds.length) {
      await db.query(`delete from citizen_reports where user_id = any($1::uuid[])`, [prevIds]);
      await db.query(`delete from users where id = any($1::uuid[])`, [prevIds]);
    }
    // Reportes demo asignados a la cuenta ciudadano@ (se reconocen por su descripción exacta).
    await db.query(
      `delete from citizen_reports r using users u
        where r.user_id = u.id and u.email = 'ciudadano@citypay.gob.mx' and r.description = any($1::text[])`,
      [PROBLEMAS.map((p) => p[4])],
    );

    // ---------- Cuentas que se usan como referencia ----------
    const staff = (await db.query(
      `select id, email, role, department from users where role in ('admin','municipal_official','municipal_supervisor')`,
    )).rows;
    const anyStaff = staff.find((s) => s.role === 'admin') ?? staff[0];
    if (!anyStaff) throw new Error('No hay cuentas de personal municipal; arranca el backend una vez para crearlas.');
    const staffForDept = (dept) => staff.find((s) => s.department === dept) ?? anyStaff;
    const tesoreria = staff.find((s) => s.department === 'ingresos') ?? anyStaff;

    const ciudadano = (await db.query(`select id, display_name from users where email = 'ciudadano@citypay.gob.mx'`)).rows[0];
    // ---------- Datos personales de las cuentas demo ----------
    const PERFILES = {
      'ciudadano@citypay.gob.mx': {
        phone: '272 724 1583',
        municipalData: {
          cadastralKey: '30-118-045-012',
          propertyAddress: 'Sur 9 #214, Col. Centro, Orizaba, Ver. C.P. 94300',
          propertyType: 'Urbano',
          waterAccount: 'AG-0451873',
          vehiclePlates: 'YHT-482-B',
          driverLicense: 'VER-2019-558731',
        },
      },
      'funcionario@citypay.gob.mx': { phone: '272 726 2201' },
      'tesoreria@citypay.gob.mx': { phone: '272 726 2205' },
      'supervisor@citypay.gob.mx': { phone: '272 726 2210' },
      'admin@citypay.gob.mx': { phone: '272 726 2200' },
    };
    for (const [email, p] of Object.entries(PERFILES)) {
      await db.query(
        `update users set phone = $2, municipal_data = coalesce($3::jsonb, municipal_data), updated_at = now() where email = $1`,
        [email, p.phone, p.municipalData ? JSON.stringify(p.municipalData) : null],
      );
    }

    const services = Object.fromEntries((await db.query('select id, slug from municipal_services')).rows.map((r) => [r.slug, r.id]));

    // ---------- Vecinos demo ----------
    const vecinos = [];
    for (let i = 0; i < VECINOS.length; i++) {
      const email = `vecino${i + 1}${DEMO_DOMAIN}`;
      const { rows } = await db.query(
        `insert into users (firebase_uid, email, display_name, role, phone, created_at, updated_at)
         values ($1, $2, $3, 'citizen', $4, $5, $5) returning id, display_name`,
        [`demo_vecino_${i + 1}`, email, VECINOS[i], `272 ${100 + i * 37} ${1000 + i * 211}`, daysAgo(60 - i * 3)],
      );
      vecinos.push(rows[0]);
    }

    // ---------- Reportes ciudadanos ----------
    // Reparto de estados: los recientes tienden a "Nuevo", los antiguos a "Resuelto".
    let reportes = 0;
    for (let i = 0; i < 28; i++) {
      const [title, category, icon, priority, description] = PROBLEMAS[i % PROBLEMAS.length];
      const autor = i % 7 === 3 && ciudadano ? ciudadano : vecinos[i % vecinos.length];
      const ageDays = Math.floor(i * 1.6 + rand() * 2);
      const created = daysAgo(ageDays, 8 + (i % 10));
      const status = ageDays < 3 ? 'Nuevo' : ageDays < 9 ? pick(['Asignado', 'En proceso', 'Nuevo']) : ageDays < 20 ? pick(['En proceso', 'Resuelto', 'Asignado']) : 'Resuelto';
      const dept = DEPT_BY_CATEGORY(category, title);
      const lat = between(18.835, 18.868).toFixed(7);
      const lng = between(-97.118, -97.083).toFixed(7);

      const { rows } = await db.query(
        `insert into citizen_reports
           (title, address, date, status, category, department, priority, icon, description, latitude, longitude, user_id, assigned_to_id, created_at, updated_at)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$14) returning id`,
        [title, pick(CALLES), fmtFecha(created), status, category, dept, priority, icon, description, lat, lng, autor.id,
          status === 'Nuevo' ? null : staffForDept(dept).id, created],
      );
      reportes++;

      // Historial de estados coherente con el estado final.
      const camino = { Nuevo: [], Asignado: ['Asignado'], 'En proceso': ['Asignado', 'En proceso'], Resuelto: ['Asignado', 'En proceso', 'Resuelto'] }[status];
      let anterior = 'Nuevo';
      let t = created.getTime();
      for (const nuevo of camino) {
        t += between(3, 30) * 3600 * 1000;
        await db.query(
          `insert into report_status_history (report_id, changed_by_id, previous_status, new_status, notes, created_at)
           values ($1,$2,$3,$4,$5,$6)`,
          [rows[0].id, staffForDept(dept).id, anterior, nuevo, pick(NOTAS[nuevo]), new Date(Math.min(t, Date.now()))],
        );
        anterior = nuevo;
      }
    }

    // ---------- Pagos ----------
    let pagos = 0;
    const slugs = Object.keys(SERVICIOS);
    for (let i = 0; i < 32; i++) {
      const slug = slugs[i % slugs.length];
      const svc = SERVICIOS[slug];
      const pagador = i % 6 === 0 && ciudadano ? ciudadano : vecinos[(i * 3) % vecinos.length];
      const fecha = daysAgo(Math.floor(i * 0.9), 9 + (i % 9));
      const monto = Math.round(between(svc.min, svc.max) / 10) * 10 + (i % 2 ? 0.5 : 0);
      // ~70 % conciliados, ~15 % con diferencia, ~15 % pendientes de banco
      const r = rand();
      const status = r < 0.7 ? 'conciliado' : r < 0.85 ? 'discrepancia' : 'pendiente';
      const bankAmount = status === 'conciliado' ? monto : status === 'discrepancia' ? monto + pick([-75, -50, -120, 40, 60]) : 0;
      const banco = pick(BANCOS);
      await db.query(
        `insert into payments
           (folio, bank_reference, concept, service_slug, payment_date, system_amount, bank_amount, status, citizen_name,
            payment_method, bank, user_id, is_simulated, reconciled_at, reconciled_by_id, created_at, updated_at)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,true,$13,$14,$15,$15)`,
        [
          `DEMO-${fecha.getFullYear()}-${String(10000 + i * 137).slice(-5)}`,
          status === 'pendiente' ? '—' : `${banco.split(' ')[0].toUpperCase()}-${fecha.getFullYear()}-${String(40000 + i * 211).slice(-5)}`,
          pick(svc.conceptos),
          slug,
          isoDate(fecha),
          monto,
          bankAmount,
          status,
          pagador.display_name,
          pick(METODOS),
          banco,
          pagador.id,
          status === 'conciliado' ? fecha : null,
          status === 'conciliado' ? tesoreria.id : null,
          fecha,
        ],
      );
      pagos++;
    }

    // ---------- Adeudos ----------
    let adeudos = 0;
    const adeudo = async (userId, folio, concept, amount, dueInDays, status, slug) => {
      const due = new Date();
      due.setDate(due.getDate() + dueInDays);
      await db.query(
        `insert into debts (folio, concept, amount, due_date, status, user_id, service_id, created_at, updated_at)
         values ($1,$2,$3,$4,$5,$6,$7,now(),now())`,
        // Regla: si no está pagado, el estado sale de la fecha (vencido si la fecha límite ya pasó).
        [folio, concept, amount, isoDate(due), status === 'paid' ? 'paid' : dueInDays < 0 ? 'overdue' : 'pending', userId, services[slug] ?? null],
      );
      adeudos++;
    };
    if (ciudadano) {
      await adeudo(ciudadano.id, 'DEMO-DB-AGUA-1126', 'Agua Potable — Consumo Noviembre 2026', 385, 12, 'pending', 'agua');
      await adeudo(ciudadano.id, 'DEMO-DB-PRED-0627', 'Impuesto Predial — 1er Bimestre 2027', 2140, 30, 'pending', 'predial');
      await adeudo(ciudadano.id, 'DEMO-DB-MULT-4410', 'Infracción de tránsito — Estacionarse en doble fila', 1086, -5, 'overdue', 'multas');
    }
    for (let i = 0; i < vecinos.length; i++) {
      const slug = slugs[i % slugs.length];
      const svc = SERVICIOS[slug];
      await adeudo(vecinos[i].id, `DEMO-DB-${slug.toUpperCase()}-${2000 + i}`, svc.conceptos[i % svc.conceptos.length],
        Math.round(between(svc.min, svc.max) / 10) * 10, Math.floor(between(-10, 40)), i % 4 === 0 ? 'overdue' : 'pending', slug);
    }

    await db.query('COMMIT');
    console.log(`Listo: ${vecinos.length} vecinos demo, ${reportes} reportes, ${pagos} pagos y ${adeudos} adeudos.`);
  } catch (err) {
    await db.query('ROLLBACK');
    throw err;
  } finally {
    await db.end();
  }
}

main().catch((err) => {
  console.error('Error al llenar la base de datos:', err.message);
  process.exit(1);
});
