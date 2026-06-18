import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Limpiando base de datos...');
  await prisma.job.deleteMany();
  await prisma.review.deleteMany();
  await prisma.client.deleteMany();
  await prisma.professional.deleteMany();

  const password = await bcrypt.hash('123456', 10);

  // ============================================================
  // PROFESIONALES - 12 con diferentes perfiles
  // ============================================================
  const profs = [
    // --- PLOMEROS ---
    {
      name: 'Carlos Martínez', email: 'carlos@test.com', phone: '1155550101',
      trade: 'PLOMERO' as const, province: 'Buenos Aires', city: 'CABA',
      description: 'Plomero matriculado con 15 años de experiencia. Especialista en reparaciones urgentes, instalación de termotanques y desagotes. Presupuesto sin cargo.',
      documentId: 'MP-12345', verified: true, plan: 'PREMIUM' as const,
      featuredUntil: new Date('2026-12-31'),
    },
    {
      name: 'Roberto Fernández', email: 'roberto@test.com', phone: '1155550107',
      trade: 'PLOMERO' as const, province: 'Buenos Aires', city: 'San Isidro',
      description: 'Plomero hace más de 20 años. Trabajos residenciales y comerciales. Reparación de pérdidas, colocación de canillas y mezcladoras.',
      documentId: 'MP-67890', verified: true, plan: 'FEATURED' as const,
      featuredUntil: new Date('2026-07-15'),
    },
    {
      name: 'Diego Ramírez', email: 'diego@test.com', phone: '1155550113',
      trade: 'PLOMERO' as const, province: 'Buenos Aires', city: 'La Plata',
      description: 'Plomero joven con muchas ganas de trabajar. Hago instalaciones y reparaciones a precios accesibles.',
      verified: false, plan: 'FREE' as const,
    },

    // --- GASISTAS ---
    {
      name: 'Ana Rodríguez', email: 'ana@test.com', phone: '1155550102',
      trade: 'GASISTA' as const, province: 'Buenos Aires', city: 'CABA',
      description: 'Gasista matriculado (habilitación nacional). Instalaciones de gas natural y envasado, certificaciones, reparaciones de artefactos y calefones.',
      documentId: 'GN-54321', verified: true, plan: 'PREMIUM' as const,
      featuredUntil: new Date('2026-11-30'),
    },
    {
      name: 'Marcela Torres', email: 'marcela@test.com', phone: '1155550108',
      trade: 'GASISTA' as const, province: 'Buenos Aires', city: 'Morón',
      description: 'Gasista especializada en calefacción central y sistemas de agua caliente. Trabajos garantizados.',
      documentId: 'GN-98765', verified: true, plan: 'FEATURED' as const,
      featuredUntil: new Date('2026-08-01'),
    },

    // --- ELECTRICISTAS ---
    {
      name: 'Miguel López', email: 'miguel@test.com', phone: '1155550103',
      trade: 'ELECTRICISTA' as const, province: 'Buenos Aires', city: 'La Plata',
      description: 'Electricista matriculado. Instalaciones residenciales e industriales, tableros, térmicas, cámaras y alarmas. Trabajos en obra y particular.',
      documentId: 'EL-11111', verified: true, plan: 'PREMIUM' as const,
      featuredUntil: new Date('2026-10-15'),
    },
    {
      name: 'Luciana Paz', email: 'luciana@test.com', phone: '1155550109',
      trade: 'ELECTRICISTA' as const, province: 'Buenos Aires', city: 'CABA',
      description: 'Electricista con 8 años de experiencia. Reparaciones, instalaciones nuevas y soluciones de iluminación LED.',
      verified: true, plan: 'FEATURED' as const,
      featuredUntil: new Date('2026-09-01'),
    },

    // --- PINTORES ---
    {
      name: 'Laura Pérez', email: 'laura@test.com', phone: '1155550104',
      trade: 'PINTOR' as const, province: 'Buenos Aires', city: 'CABA',
      description: 'Pintor profesional. Interiores y exteriores. Lijado, enduido, pintura látex, esmalte y texturados. Resultados impecables.',
      verified: true, plan: 'FEATURED' as const,
      featuredUntil: new Date('2026-08-30'),
    },

    // --- CARPINTEROS ---
    {
      name: 'Pedro Gómez', email: 'pedro@test.com', phone: '1155550105',
      trade: 'CARPINTERO' as const, province: 'Buenos Aires', city: 'Morón',
      description: 'Carpintero especializado en muebles a medida, restauraciones y trabajos de melamina. Placares, cocinas y mesadas.',
      verified: false, plan: 'FREE' as const,
    },
    {
      name: 'Ricardo Medina', email: 'ricardo@test.com', phone: '1155550110',
      trade: 'CARPINTERO' as const, province: 'Buenos Aires', city: 'CABA',
      description: 'Carpintero con taller propio. Muebles rústicos y modernos. Trabajos en madera maciza y melamina.',
      verified: true, plan: 'PREMIUM' as const,
      featuredUntil: new Date('2026-12-01'),
    },

    // --- ALBAÑIL ---
    {
      name: 'Sofía Díaz', email: 'sofia@test.com', phone: '1155550106',
      trade: 'ALBANIL' as const, province: 'Buenos Aires', city: 'CABA',
      description: 'Albañil con equipo de 4 personas. Reformas integrales, revoques, colocación de cerámicos, porcelanatos y construcción en seco (Durlock).',
      verified: true, plan: 'PREMIUM' as const,
      featuredUntil: new Date('2026-07-20'),
    },

    // --- CERRAJERO ---
    {
      name: 'Martín Acosta', email: 'martin@test.com', phone: '1155550111',
      trade: 'CERRAJERO' as const, province: 'Buenos Aires', city: 'CABA',
      description: 'Cerrajero 24hs. Apertura de puertas, cambio de cerraduras, instalación de cámaras y alarmas. Servicio urgente.',
      documentId: 'CR-33333', verified: true, plan: 'FEATURED' as const,
      featuredUntil: new Date('2026-09-15'),
    },
  ];

  // ============================================================
  // CLIENTES - 4 con diferentes situaciones
  // ============================================================
  const clientData = [
    { name: 'Juan Pérez', email: 'juan@test.com', phone: '1155550099' },
    { name: 'María González', email: 'maria@test.com', phone: '1155550098' },
    { name: 'Gastón López', email: 'gaston@test.com', phone: '1155550097' },
    { name: 'Valentina Ruiz', email: 'vale@test.com', phone: '1155550096' },
  ];

  console.log('Creando profesionales...');
  const createdProfs = [];
  for (const p of profs) {
    const created = await prisma.professional.create({ data: { ...p, password } });
    createdProfs.push(created);
  }

  console.log('Creando clientes...');
  const createdClients = [];
  for (const c of clientData) {
    const created = await prisma.client.create({ data: { ...c, password } });
    createdClients.push(created);
  }

  // ============================================================
  // RESEÑAS - para demostrar el sistema de puntuación
  // ============================================================
  console.log('Creando reseñas...');

  // Plomero Carlos (id 0) - 4 reseñas ⭐ altas
  await prisma.review.create({ data: { professionalId: createdProfs[0].id, clientId: createdClients[0].id, rating: 5, comment: 'Excelente servicio. Vino rápido, solucionó la pérdida en 20 minutos y muy buen precio.' } });
  await prisma.review.create({ data: { professionalId: createdProfs[0].id, clientId: createdClients[1].id, rating: 5, comment: 'Muy profesional. Instaló el termotanque nuevo y dejó todo impecable.' } });
  await prisma.review.create({ data: { professionalId: createdProfs[0].id, clientId: createdClients[2].id, rating: 4, comment: 'Buen trabajo, cumplió en tiempo y forma. Volvería a contratarlo.' } });
  await prisma.review.create({ data: { professionalId: createdProfs[0].id, clientId: createdClients[3].id, rating: 5, comment: 'Lo recomiendo 100%. Muy responsable y explica todo antes de hacerlo.' } });

  // Gasista Ana (id 3) - 4 reseñas ⭐
  await prisma.review.create({ data: { professionalId: createdProfs[3].id, clientId: createdClients[0].id, rating: 5, comment: 'Ana es una genia. Me certificó la instalación de gas y me explicó todo.' } });
  await prisma.review.create({ data: { professionalId: createdProfs[3].id, clientId: createdClients[2].id, rating: 4, comment: 'Muy buena atención. Quedó todo funcionando perfecto.' } });
  await prisma.review.create({ data: { professionalId: createdProfs[3].id, clientId: createdClients[3].id, rating: 5, comment: 'La mejor gasista que encontramos. Super recomendable.' } });
  await prisma.review.create({ data: { professionalId: createdProfs[3].id, clientId: createdClients[1].id, rating: 4, comment: 'Buen trabajo, aunque tardó un poco en llegar.' } });

  // Electricista Miguel (id 5) - 3 reseñas ⭐
  await prisma.review.create({ data: { professionalId: createdProfs[5].id, clientId: createdClients[0].id, rating: 5, comment: 'Muy conforme. Cambió todo el tablero eléctrico y quedó perfecto.' } });
  await prisma.review.create({ data: { professionalId: createdProfs[5].id, clientId: createdClients[1].id, rating: 4, comment: 'Buen trabajo. Instaló varios tomas y luces.' } });
  await prisma.review.create({ data: { professionalId: createdProfs[5].id, clientId: createdClients[3].id, rating: 5, comment: 'Profesional y con buena onda. Lo llamaría de nuevo.' } });

  // Pintor Laura (id 7) - 2 reseñas ⭐
  await prisma.review.create({ data: { professionalId: createdProfs[7].id, clientId: createdClients[0].id, rating: 5, comment: 'Pintó toda la casa. Quedó hermoso, muy prolijo.' } });
  await prisma.review.create({ data: { professionalId: createdProfs[7].id, clientId: createdClients[2].id, rating: 5, comment: 'Muy recomendable. Precio justo y trabajo de calidad.' } });

  // Carpintero Pedro (id 8) - 1 reseña ⭐⭐⭐
  await prisma.review.create({ data: { professionalId: createdProfs[8].id, clientId: createdClients[1].id, rating: 3, comment: 'El trabajo quedó bien pero tardó más de lo acordado.' } });

  // Albañil Sofía (id 10) - 3 reseñas ⭐
  await prisma.review.create({ data: { professionalId: createdProfs[10].id, clientId: createdClients[0].id, rating: 5, comment: 'Refaccionó todo el baño. Quedó espectacular, super recomendable su equipo.' } });
  await prisma.review.create({ data: { professionalId: createdProfs[10].id, clientId: createdClients[2].id, rating: 4, comment: 'Buen trabajo en la cocina. Los plazos se cumplieron.' } });
  await prisma.review.create({ data: { professionalId: createdProfs[10].id, clientId: createdClients[3].id, rating: 5, comment: 'Excelente albañil. Muy detallista y responsable.' } });

  // ============================================================
  // TRABAJOS (JOBS) - para demostrar el flujo completo
  // ============================================================
  console.log('Creando trabajos...');

  // Trabajo PENDIENTE: Juan solicita presupuesto a Plomero Carlos
  await prisma.job.create({
    data: {
      professionalId: createdProfs[0].id,
      clientId: createdClients[0].id,
      description: 'Necesito cambiar el tanque de agua del baño. Está oxidado y pierde. Me gustaría saber costo y disponibilidad.',
      status: 'PENDING',
    },
  });

  // Trabajo EN CURSO: María contrata a Gasista Ana
  await prisma.job.create({
    data: {
      professionalId: createdProfs[3].id,
      clientId: createdClients[1].id,
      description: 'Cambio de calefón. El actual no funciona bien y necesito instalar uno nuevo. Debe ser certificado.',
      status: 'IN_PROGRESS',
    },
  });

  // Trabajo COMPLETADO: Gastón con Electricista Miguel (falta pago)
  await prisma.job.create({
    data: {
      professionalId: createdProfs[5].id,
      clientId: createdClients[2].id,
      description: 'Instalación de 6 spots LED empotrables en living, más 2 tomas nuevos en la cocina.',
      amount: 45000,
      commission: 3600,
      status: 'COMPLETED',
      completedAt: new Date('2026-06-15'),
    },
  });

  // Trabajo COMPLETADO y PAGADO: Valentina con Pintor Laura
  await prisma.job.create({
    data: {
      professionalId: createdProfs[7].id,
      clientId: createdClients[3].id,
      description: 'Pintar living, comedor y pasillo. Lijado, enduido y dos manos de pintura látex.',
      amount: 85000,
      commission: 6800,
      status: 'PAID',
      completedAt: new Date('2026-06-10'),
    },
  });

  // Trabajo PENDIENTE: Juan con Carpintero Pedro
  await prisma.job.create({
    data: {
      professionalId: createdProfs[8].id,
      clientId: createdClients[0].id,
      description: 'Necesito un placard a medida de 2.40m de ancho por 2.10m de alto, con 4 puertas corredizas.',
      status: 'PENDING',
    },
  });

  // Trabajo EN CURSO: Gastón con Albañil Sofía
  await prisma.job.create({
    data: {
      professionalId: createdProfs[10].id,
      clientId: createdClients[2].id,
      description: 'Reforma completa del baño: cambiar revestimientos, inodoro, bacha y colocar mampara.',
      amount: 350000,
      commission: 28000,
      status: 'IN_PROGRESS',
    },
  });

  // Trabajo CANCELADO: María con Cerrajero Martín
  await prisma.job.create({
    data: {
      professionalId: createdProfs[11].id,
      clientId: createdClients[1].id,
      description: 'Cambio de cerradura de puerta principal. Modelo doble paleta.',
      status: 'CANCELLED',
    },
  });

  // Trabajo COMPLETADO: Juan con Electricista Luciana
  await prisma.job.create({
    data: {
      professionalId: createdProfs[6].id,
      clientId: createdClients[0].id,
      description: 'Colocación de timbre con cámara y portero eléctrico.',
      amount: 32000,
      commission: 2560,
      status: 'COMPLETED',
      completedAt: new Date('2026-06-17'),
    },
  });

  console.log('\n========================================');
  console.log('✅ SEED COMPLETADO');
  console.log('========================================');
  console.log(`   ${createdProfs.length} profesionales`);
  console.log(`   ${createdClients.length} clientes`);
   console.log(`   17 reseñas`);
  console.log(`   8 trabajos`);
  console.log('========================================');
  console.log('\nUsuarios de prueba:');
  console.log('  Profesionales → email: *@test.com | pass: 123456');
  console.log('  Clientes      → email: *@test.com | pass: 123456');
  console.log('');
}

main()
  .catch((e) => {
    console.error('Error en seed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
