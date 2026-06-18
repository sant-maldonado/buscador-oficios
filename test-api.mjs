const BASE = 'http://localhost:3001/api';
let token = '';
let userId = 0;
let profId = 0;

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = 'Bearer ' + token;

  const url = BASE + path;
  const method = options.method || 'GET';
  console.log('\n\x1b[36m[REQ] ' + method + ' ' + url + '\x1b[0m');

  const res = await fetch(url, { ...options, headers });
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    console.log('   Status: ' + res.status);
    console.log('   Respuesta (no JSON): ' + text.slice(0, 200));
    return { _raw: text, _status: res.status };
  }

  console.log('  [' + res.status + '] ' + JSON.stringify(data).slice(0, 400));

  if (!res.ok) {
    const err = new Error(data && data.error ? data.error : 'Error ' + res.status);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

function line(title) {
  console.log('\n\x1b[35m--- ' + title + ' ---\x1b[0m');
}

async function main() {
  console.log('\x1b[35m==================================');
  console.log('  API TEST - Buscador de Oficios');
  console.log('==================================\x1b[0m');
  console.log('Backend: ' + BASE);
  console.log('Asegurate de tener: cd backend && npm run dev\n');

  let passed = 0;
  let failed = 0;
  const results = [];

  async function run(name, fn) {
    try {
      await fn();
      passed++;
      results.push([name, true]);
      console.log('   \x1b[32m✓\x1b[0m ' + name);
    } catch (err) {
      failed++;
      results.push([name, false]);
      console.log('   \x1b[31m✗\x1b[0m ' + name + ': ' + err.message);
    }
  }

  // ── TEST 1: Health ──
  line('TEST 1: Health Check');
  await run('GET /api/health', async () => {
    const data = await request('/health');
    if (data.status !== 'ok') throw new Error('Status no es ok: ' + JSON.stringify(data));
  });

  // ── TEST 2: Login profesional ──
  line('TEST 2: Login como profesional');
  await run('POST /auth/login (profesional)', async () => {
    const data = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'carlos@test.com', password: '123456', type: 'professional' }),
    });
    if (!data.token) throw new Error('No se recibió token');
    token = data.token;
    userId = data.user.id;
    console.log('   Token: ' + token.slice(0, 30) + '...');
    console.log('   Usuario: ' + data.user.name);
  });

  // ── TEST 3: Login cliente ──
  line('TEST 3: Login como cliente');
  await run('POST /auth/login (cliente)', async () => {
    const data = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'juan@test.com', password: '123456', type: 'client' }),
    });
    if (!data.token) throw new Error('No se recibió token');
    console.log('   Cliente: ' + data.user.name);
  });

  // ── TEST 4: Login fallido ──
  line('TEST 4: Login con credenciales inválidas');
  await run('Login con password incorrecto', async () => {
    try {
      await request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: 'carlos@test.com', password: 'WRONG', type: 'professional' }),
      });
      throw new Error('Debería haber fallado');
    } catch (err) {
      if (err.status !== 401) throw new Error('Status esperado 401, recibió ' + err.status);
    }
  });
  await run('Login con email inexistente', async () => {
    try {
      await request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: 'noexiste@test.com', password: '123456', type: 'professional' }),
      });
      throw new Error('Debería haber fallado');
    } catch (err) {
      if (err.status !== 401) throw new Error('Status esperado 401, recibió ' + err.status);
    }
  });

  // ── TEST 5: /me ──
  line('TEST 5: GET /auth/me (autenticado)');
  await run('GET /auth/me', async () => {
    const data = await request('/auth/me');
    if (!data.id) throw new Error('No devolvió datos del usuario');
    console.log('   Usuario: ' + data.name + ' (' + data.email + ')');
  });

  // ── TEST 6: /me sin token ──
  line('TEST 6: /me sin autenticación');
  await run('GET /auth/me sin token', async () => {
    const oldToken = token;
    token = '';
    try {
      await request('/auth/me');
      throw new Error('Debería haber fallado con 401');
    } catch (err) {
      if (err.status !== 401) throw new Error('Status esperado 401, recibió ' + err.status);
    }
    token = oldToken;
  });

  // ── TEST 7: Listar profesionales ──
  line('TEST 7: Buscar profesionales');
  await run('GET /professionals (todos)', async () => {
    const data = await request('/professionals');
    if (!data.data || data.data.length === 0) throw new Error('No hay profesionales');
    profId = data.data[0].id;
    console.log('   ' + data.total + ' profesionales encontrados');
    console.log('   Primeros: ' + data.data.map(function(p) { return p.name; }).slice(0, 3).join(', '));
  });
  await run('GET /professionals?trade=PLOMERO', async () => {
    const data = await request('/professionals?trade=PLOMERO');
    console.log('   ' + data.total + ' plomeros encontrados');
    if (data.total === 0) throw new Error('Debería haber plomeros');
  });
  await run('GET /professionals?city=CABA', async () => {
    const data = await request('/professionals?city=CABA');
    console.log('   ' + data.total + ' profesionales en CABA');
    if (data.total === 0) throw new Error('Debería haber profesionales en CABA');
  });

  // ── TEST 8: Oficios disponibles ──
  line('TEST 8: Metadatos');
  await run('GET /professionals/meta/trades', async () => {
    const data = await request('/professionals/meta/trades');
    if (!data.length) throw new Error('No devolvió oficios');
    console.log('   ' + data.length + ' oficios: ' + data.map(function(t) { return t.label; }).join(', '));
  });

  // ── TEST 9: Perfil detallado ──
  line('TEST 9: Perfil de profesional');
  await run('GET /professionals/:id', async () => {
    if (!profId) throw new Error('No hay profId');
    const data = await request('/professionals/' + profId);
    if (!data.id) throw new Error('No devolvió el perfil');
    console.log('   ' + data.name + ' - ' + data.trade);
    console.log('   Reseñas: ' + (data.reviews ? data.reviews.length : 0));
    console.log('   Calificación: ' + data.avgRating);
    console.log('   Plan: ' + data.plan);
    console.log('   Verificado: ' + data.verified);
    if (data.documentId) console.log('   Matrícula: ' + data.documentId);
  });

  // ── TEST 10: Registrar nuevo ──
  line('TEST 10: Registro');
  const newEmail = 'test' + Date.now() + '@test.com';
  await run('POST /auth/register/professional', async () => {
    const data = await request('/auth/register/professional', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Test Registro',
        email: newEmail,
        phone: '1155550000',
        password: '123456',
        trade: 'ELECTRICISTA',
        province: 'Buenos Aires',
        city: 'CABA',
      }),
    });
    if (!data.token) throw new Error('No se recibió token');
    console.log('   Nuevo profesional: ' + newEmail);
  });
  await run('Email duplicado (debe fallar)', async () => {
    try {
      await request('/auth/register/professional', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Test Duplicado',
          email: newEmail,
          phone: '1155550001',
          password: '123456',
          trade: 'PLOMERO',
          province: 'Buenos Aires',
          city: 'CABA',
        }),
      });
      throw new Error('Debería haber rechazado el duplicado');
    } catch (err) {
      if (err.status !== 409) throw new Error('Status esperado 409, recibió ' + err.status);
    }
  });

  // ── TEST 11: Reseña ──
  line('TEST 11: Reseñas');
  await run('Crear reseña (login como cliente)', async () => {
    const loginData = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'juan@test.com', password: '123456', type: 'client' }),
    });
    token = loginData.token;

    const data = await request('/reviews', {
      method: 'POST',
      body: JSON.stringify({ professionalId: profId, rating: 5, comment: 'Test de prueba desde el script' }),
    });
    console.log('   Reseña creada: id=' + data.id + ', rating=' + data.rating);
  });
  await run('Reseña duplicada (debe fallar)', async () => {
    try {
      await request('/reviews', {
        method: 'POST',
        body: JSON.stringify({ professionalId: profId, rating: 3, comment: 'Otra reseña' }),
      });
      throw new Error('Debería haber rechazado duplicado');
    } catch (err) {
      if (err.status !== 409) throw new Error('Status esperado 409, recibió ' + err.status);
      console.log('   Control de duplicados OK (409)');
    }
  });

  // ── TEST 12: Trabajos ──
  line('TEST 12: Trabajos (flujo completo)');
  let jobId = null;
  await run('Crear trabajo (cliente)', async () => {
    const data = await request('/jobs', {
      method: 'POST',
      body: JSON.stringify({ professionalId: profId, description: 'Necesito arreglar una pérdida de agua urgente', amount: 25000 }),
    });
    if (!data.id) throw new Error('No se creó el trabajo');
    jobId = data.id;
    console.log('   Trabajo #' + jobId + ' creado: ' + data.status);
  });

  if (jobId) {
    await run('Profesional acepta (IN_PROGRESS)', async () => {
      const loginData = await request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: 'carlos@test.com', password: '123456', type: 'professional' }),
      });
      token = loginData.token;
      const data = await request('/jobs/' + jobId + '/status', {
        method: 'PATCH',
        body: JSON.stringify({ status: 'IN_PROGRESS' }),
      });
      if (data.status !== 'IN_PROGRESS') throw new Error('Estado no actualizado');
    });

    await run('Profesional completa (COMPLETED)', async () => {
      const data = await request('/jobs/' + jobId + '/status', {
        method: 'PATCH',
        body: JSON.stringify({ status: 'COMPLETED', amount: 25000 }),
      });
      if (data.status !== 'COMPLETED') throw new Error('Estado no actualizado');
      if (!data.commission) throw new Error('Comisión no calculada');
      console.log('   Comisión (8%): $' + data.commission);
    });

    await run('Cliente confirma pago (PAID)', async () => {
      const loginData = await request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: 'juan@test.com', password: '123456', type: 'client' }),
      });
      token = loginData.token;
      const data = await request('/jobs/' + jobId + '/status', {
        method: 'PATCH',
        body: JSON.stringify({ status: 'PAID' }),
      });
      if (data.status !== 'PAID') throw new Error('Estado no actualizado');
    });

    await run('Listar trabajos del cliente', async () => {
      const data = await request('/jobs');
      if (!data.length) throw new Error('No hay trabajos');
      console.log('   ' + data.length + ' trabajo(s)');
      data.forEach(function(j) {
        console.log('   #' + j.id + ' [' + j.status + '] $' + (j.amount || 0) + ' comisión: $' + (j.commission || 0));
      });
    });
  }

  // ── TEST 13: Editar perfil ──
  line('TEST 13: Editar perfil profesional');
  await run('PUT /professionals/profile', async () => {
    const loginData = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'carlos@test.com', password: '123456', type: 'professional' }),
    });
    token = loginData.token;

    const data = await request('/professionals/profile', {
      method: 'PUT',
      body: JSON.stringify({ name: 'Carlos (editado)', phone: '1155550199', description: 'Descripción actualizada desde test' }),
    });
    if (data.name !== 'Carlos (editado)') throw new Error('No se actualizó el nombre');
    console.log('   Perfil actualizado: ' + data.name);
  });

  // ── TEST 14: Validaciones ──
  line('TEST 14: Validaciones');
  await run('Registro sin name (debe fallar)', async () => {
    try {
      await request('/auth/register/professional', {
        method: 'POST',
        body: JSON.stringify({ email: 'a@b.com', password: '123456', trade: 'PLOMERO', province: 'BA', city: 'CABA' }),
      });
      throw new Error('Debería haber fallado');
    } catch (err) {
      if (err.status !== 400) throw new Error('Status esperado 400, recibió ' + err.status);
    }
  });
  await run('Registro con email inválido (debe fallar)', async () => {
    try {
      await request('/auth/register/professional', {
        method: 'POST',
        body: JSON.stringify({ name: 'Test', email: 'invalido', phone: '1155550000', password: '123456', trade: 'PLOMERO', province: 'BA', city: 'CABA' }),
      });
      throw new Error('Debería haber fallado');
    } catch (err) {
      if (err.status !== 400) throw new Error('Status esperado 400, recibió ' + err.status);
    }
  });

  // ── RESUMEN ──
  console.log('\n\x1b[35m==================================');
  console.log('  RESULTADOS');
  console.log('==================================\x1b[0m');
  results.forEach(function(r) {
    console.log('   ' + (r[1] ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m') + ' ' + r[0]);
  });
  console.log('\n\x1b[1m' + passed + ' pasaron, ' + failed + ' fallaron\x1b[0m');

  if (failed > 0) {
    console.log('\n\x1b[33m⚠ Posibles causas de fallo:\x1b[0m');
    console.log('   1. Backend no corriendo → cd backend && npm run dev');
    console.log('   2. DB vacía → cd backend && npx prisma db push && npm run prisma:seed');
    console.log('   3. DB no accesible → revisá DATABASE_URL en backend/.env');
    console.log('   4. Puerto incorrecto → backend usa :3001');
    console.log('   5. CORS → ya está habilitado en el backend');
  } else {
    console.log('\n\x1b[32m🎉 Todos los tests pasaron correctamente\x1b[0m');
  }
}

main().catch(function(err) {
  console.error('\n\x1b[31mError general:\x1b[0m', err.message);
  process.exit(1);
});
