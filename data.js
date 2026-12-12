/* ALVA SIGEM · modo sin conexión del administrador: caché de consultas y cola de cambios en IndexedDB */
(function () {
  var COLA = ['registrar_vale_entrada', 'registrar_vale_salida', 'registrar_gasto', 'registrar_movimiento_caja', 'registrar_pago_proveedor',
    'registrar_asiento_manual', 'abrir_caja', 'cerrar_caja', 'revisar_cierre', 'anular_venta', 'anular_gasto', 'registrar_devolucion', 'contabilizar_pendientes'];
  var LECT = ['saldos_proveedores', 'contar_pendientes_contables'];
  var CALC = ['libro_diario', 'libro_mayor', 'balance_comprobacion', 'estado_resultados', 'balance_general'];
  var CUENTAS = 'cuentas?select=id,codigo,nombre,tipo,naturaleza&order=codigo';
  var PRE = [
    'ventas?select=comprobante,fecha_hora,medio_pago,estado,total&order=fecha_hora&limit=2000',
    'gastos?select=fecha,categoria,descripcion,medio_pago,estado,importe&order=fecha&limit=2000',
    'cuentas?select=id,codigo,nombre&order=codigo',
    'cuentas?select=id,codigo,nombre&acepta_movimientos=eq.true&activa=eq.true&order=codigo',
    'vales_entrada?select=id,numero,fecha,total,estado,proveedor_id,documento_origen,responsable_recepcion,observaciones,vales_entrada_lineas(producto_id,cantidad,costo_unitario,importe)&order=numero.desc&limit=20',
    'vales_salida?select=id,numero,fecha,motivo,valor_total,estado,responsable,autorizado_nombre,observaciones,vales_salida_lineas(producto_id,cantidad,costo_unitario,valor)&order=numero.desc&limit=20',
    'proveedores?select=id,nombre'
  ];
  var r2 = function (x) { return Math.round((Number(x) + Number.EPSILON) * 100) / 100; };
  /* Libros y estados calculados en el teléfono con los asientos descargados (mismas reglas que el servidor) */
  var contab = {
    puro: function (f, b, A, cuentas) {
      b = b || {};
      var desde = b.p_desde || null, hasta = b.p_hasta || null, L = [];
      A.forEach(function (a, i) {
        a.asiento_lineas.forEach(function (l, j) { L.push({ a: a, seq: i, j: j, c: cuentas[l.cuenta_id], d: Number(l.debe), h: Number(l.haber) }); });
      });
      L = L.filter(function (x) { return x.c && (!desde || x.a.fecha >= desde) && (!hasta || x.a.fecha <= hasta); });
      var orden = function (x, y) { return x.a.fecha < y.a.fecha ? -1 : x.a.fecha > y.a.fecha ? 1 : (x.seq - y.seq) || (x.j - y.j); };
      var sum = function (arr, k) { return r2(arr.reduce(function (s, x) { return s + x[k]; }, 0)); };
      var porCuenta = function (arr) {
        var m = {};
        arr.forEach(function (x) { var o = m[x.c.id] || (m[x.c.id] = { c: x.c, d: 0, h: 0 }); o.d += x.d; o.h += x.h; });
        return Object.keys(m).map(function (k) { m[k].d = r2(m[k].d); m[k].h = r2(m[k].h); return m[k]; });
      };
      var porCodigo = function (x, y) { return x.c.codigo < y.c.codigo ? -1 : x.c.codigo > y.c.codigo ? 1 : 0; };
      if (f === 'libro_diario') {
        return L.slice().sort(function (x, y) {
          return (x.a.fecha < y.a.fecha ? -1 : x.a.fecha > y.a.fecha ? 1 : 0) || (x.seq - y.seq) || ((x.d === 0) - (y.d === 0)) || (x.c.codigo < y.c.codigo ? -1 : x.c.codigo > y.c.codigo ? 1 : 0);
        }).map(function (x) {
          return { asiento_id: x.a.id, numero: x.a.numero, fecha: x.a.fecha, concepto: x.a.concepto, referencia: x.a.referencia, origen_tipo: x.a.origen_tipo, es_reversa: !!x.a.reversa_de,
            cuenta_id: x.c.id, cuenta_codigo: x.c.codigo, cuenta_nombre: x.c.nombre, debe: x.d, haber: x.h };
        });
      }
      if (f === 'libro_mayor') {
        var c = cuentas[b.p_cuenta]; if (!c) throw new Error('La cuenta no existe.');
        var nat = function (x) { return c.naturaleza === 'deudora' ? x.d - x.h : x.h - x.d; };
        var todas = [];
        A.forEach(function (a, i) { a.asiento_lineas.forEach(function (l, j) { if (l.cuenta_id === c.id) todas.push({ a: a, seq: i, j: j, d: Number(l.debe), h: Number(l.haber) }); }); });
        var ant = r2(todas.filter(function (x) { return desde && x.a.fecha < desde; }).reduce(function (s, x) { return s + nat(x); }, 0));
        var mv = todas.filter(function (x) { return (!desde || x.a.fecha >= desde) && (!hasta || x.a.fecha <= hasta); }).sort(orden), acc = ant;
        var movs = mv.map(function (x) { acc = r2(acc + nat(x)); return { asiento_id: x.a.id, numero: x.a.numero, fecha: x.a.fecha, concepto: x.a.concepto, debe: x.d, haber: x.h, saldo: acc }; });
        var td = sum(mv, 'd'), th = sum(mv, 'h');
        return { cuenta: { id: c.id, codigo: c.codigo, nombre: c.nombre, tipo: c.tipo, naturaleza: c.naturaleza }, saldo_anterior: ant, movimientos: movs, total_debe: td, total_haber: th,
          saldo_final: r2(ant + (c.naturaleza === 'deudora' ? td - th : th - td)) };
      }
      if (f === 'balance_comprobacion') {
        var filas = porCuenta(L).sort(porCodigo).map(function (o) {
          return { cuenta_id: o.c.id, codigo: o.c.codigo, nombre: o.c.nombre, tipo: o.c.tipo, debe: o.d, haber: o.h, saldo_deudor: Math.max(r2(o.d - o.h), 0), saldo_acreedor: Math.max(r2(o.h - o.d), 0) };
        });
        var TD = sum(filas, 'debe'), TH = sum(filas, 'haber'), SD = sum(filas, 'saldo_deudor'), SA = sum(filas, 'saldo_acreedor');
        return { filas: filas, total_debe: TD, total_haber: TH, total_saldo_deudor: SD, total_saldo_acreedor: SA, cuadra: TD === TH && SD === SA };
      }
      if (f === 'estado_resultados') {
        var rs = porCuenta(L.filter(function (x) { return x.c.tipo === 'ingreso' || x.c.tipo === 'gasto'; })).sort(porCodigo).map(function (o) {
          return { tipo: o.c.tipo, codigo: o.c.codigo, nombre: o.c.nombre, importe: o.c.tipo === 'ingreso' ? r2(o.h - o.d) : r2(o.d - o.h) };
        });
        var ing = rs.filter(function (x) { return x.tipo === 'ingreso'; }), gas = rs.filter(function (x) { return x.tipo === 'gasto'; });
        var lim = function (x) { return { codigo: x.codigo, nombre: x.nombre, importe: x.importe }; }, nz = function (x) { return x.importe !== 0; };
        var ti = sum(ing, 'importe'), tg = sum(gas, 'importe');
        return { desde: desde, hasta: hasta, ingresos: ing.filter(nz).map(lim), gastos: gas.filter(nz).map(lim), total_ingresos: ti, total_gastos: tg, resultado: r2(ti - tg) };
      }
      if (f === 'balance_general') {
        var bs = porCuenta(L.filter(function (x) { return x.c.tipo === 'activo' || x.c.tipo === 'pasivo' || x.c.tipo === 'patrimonio'; })).sort(porCodigo).map(function (o) {
          return { tipo: o.c.tipo, codigo: o.c.codigo, nombre: o.c.nombre, importe: o.c.tipo === 'activo' ? r2(o.d - o.h) : r2(o.h - o.d) };
        });
        var g = function (t) { return bs.filter(function (x) { return x.tipo === t; }); }, lm = function (x) { return { codigo: x.codigo, nombre: x.nombre, importe: x.importe }; };
        var nz2 = function (x) { return x.importe !== 0; };
        var res = r2(L.filter(function (x) { return x.c.tipo === 'ingreso' || x.c.tipo === 'gasto'; }).reduce(function (s, x) { return s + x.h - x.d; }, 0));
        var ta = sum(g('activo'), 'importe'), tp = sum(g('pasivo'), 'importe'), tpt = sum(g('patrimonio'), 'importe');
        return { hasta: hasta, activos: g('activo').filter(nz2).map(lm), pasivos: g('pasivo').filter(nz2).map(lm), patrimonio: g('patrimonio').filter(nz2).map(lm),
          resultado_acumulado: res, total_activos: ta, total_pasivos: tp, total_patrimonio: tpt, total_pasivo_patrimonio: r2(tp + tpt + res), cuadra: ta === r2(tp + tpt + res) };
      }
      return null;
    },
    sync: async function (getRaw) {
      await ALVA.get(getRaw, CUENTAS);
      var s = await DB.leer('ASIENTOS'), st = s ? s.v : { ult: 0, a: [] };
      for (;;) {
        var rows = await getRaw('asientos?select=id,numero,fecha,concepto,referencia,origen_tipo,reversa_de,asiento_lineas(cuenta_id,debe,haber)&numero=gt.' + st.ult + '&order=numero&limit=500');
        if (!rows.length) break;
        st.a = st.a.concat(rows); st.ult = rows[rows.length - 1].numero;
        if (rows.length < 500) break;
      }
      await DB.guardar('ASIENTOS', st);
    },
    calc: async function (f, b) {
      var s = await DB.leer('ASIENTOS'), cu = await DB.leer('GET ' + CUENTAS);
      if (!s || !cu) return null;
      var cuentas = {}; cu.v.forEach(function (c) { cuentas[c.id] = c; });
      var A = s.v.a.slice(), c = await DB.cola();
      c.forEach(function (o) {
        if (o.est !== 'pend' || o.f !== 'registrar_asiento_manual') return;
        var x = o.b;
        A.push({ id: x.p_id, numero: 'pend.', fecha: x.p_fecha, concepto: x.p_concepto, referencia: x.p_referencia, origen_tipo: 'manual', reversa_de: null,
          asiento_lineas: x.p_lineas.map(function (l) { return { cuenta_id: l.cuenta_id, debe: l.debe || 0, haber: l.haber || 0 }; }) });
      });
      return contab.puro(f, b, A, cuentas);
    }
  };
  var net0 = function (e) { return e && e.message === 'Sin conexión'; };
  var open = function () {
    return new Promise(function (ok, ko) {
      var r = indexedDB.open('alva', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('cache'); r.result.createObjectStore('cola', { keyPath: 'id' }); };
      r.onsuccess = function () { ok(r.result); };
      r.onerror = function () { ko(r.error); };
    });
  };
  var tx = function (s, m, f) {
    return open().then(function (d) {
      return new Promise(function (ok, ko) {
        var t = d.transaction(s, m), q = f(t.objectStore(s));
        t.oncomplete = function () { ok(q && q.result); };
        t.onerror = t.onabort = function () { ko(t.error); };
      });
    });
  };
  var DB = {
    guardar: function (k, v) { return tx('cache', 'readwrite', function (s) { return s.put({ v: v, t: Date.now() }, k); }).catch(function () {}); },
    leer: function (k) { return tx('cache', 'readonly', function (s) { return s.get(k); }).catch(function () { return null; }); },
    cola: function () { return tx('cola', 'readonly', function (s) { return s.getAll(); }).then(function (x) { return (x || []).sort(function (a, b) { return a.t - b.t; }); }).catch(function () { return []; }); },
    poner: function (o) { return tx('cola', 'readwrite', function (s) { return s.put(o); }); },
    quitar: function (id) { return tx('cola', 'readwrite', function (s) { return s.delete(id); }); }
  };
  var net = function (e) { return e && e.message === 'Sin conexión'; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var desdeCache = function (k, e) {
    return DB.leer(k).then(function (c) { if (!c) throw e; ALVA.sinConexion = true; return c.v; });
  };
  window.ALVA = {
    DB: DB, contab: contab, sinConexion: false, localLibros: false, encolado: false,
    precargar: async function (getRaw) {
      if (!navigator.onLine || ALVA._p) return;
      ALVA._p = true;
      try {
        await contab.sync(getRaw);
        var t = await DB.leer('PRE_T');
        if (!t || Date.now() - t.t > 6 * 3600 * 1000) {
          for (var i = 0; i < PRE.length; i++) { try { await ALVA.get(getRaw, PRE[i]); } catch (e) { if (net(e)) return; } }
          await DB.guardar('PRE_T', 1);
        }
      } catch (e) {} finally { ALVA._p = false; }
    },
    get: function (raw, p) {
      var sin = new Error('Sin conexión');
      if (!navigator.onLine) return desdeCache('GET ' + p, sin);
      return raw(p).then(function (d) { DB.guardar('GET ' + p, d); return d; }, function (e) { if (!net(e)) throw e; return desdeCache('GET ' + p, e); });
    },
    rpc: function (raw, f, b) {
      if (CALC.indexOf(f) >= 0) {
        var kc = 'RPC ' + f + JSON.stringify(b || {});
        var fallo = function (e) {
          if (!net(e)) throw e;
          return contab.calc(f, b).then(function (r) {
            if (r == null) return desdeCache(kc, e);
            ALVA.sinConexion = true; ALVA.localLibros = true; return r;
          });
        };
        if (!navigator.onLine) return fallo(new Error('Sin conexión'));
        return raw(f, b).then(function (r) { DB.guardar(kc, r); return r; }, fallo);
      }
      if (LECT.indexOf(f) >= 0) {
        var k = 'RPC ' + f + JSON.stringify(b || {});
        if (!navigator.onLine) return desdeCache(k, new Error('Sin conexión'));
        return raw(f, b).then(function (d) { DB.guardar(k, d); return d; }, function (e) { if (!net(e)) throw e; return desdeCache(k, e); });
      }
      if (COLA.indexOf(f) < 0) return raw(f, b);
      var enc = function () {
        return DB.poner({ id: f === 'contabilizar_pendientes' ? 'contab' : crypto.randomUUID(), kind: 'rpc', f: f, b: b || {}, t: Date.now(), est: 'pend' })
          .then(function () { ALVA.encolado = true; return { pendiente: true }; });
      };
      if (!navigator.onLine) return enc();
      return raw(f, b).catch(function (e) { if (net(e)) return enc(); throw e; });
    },
    rest: function (raw, method, path, body) {
      var enc = function () {
        return DB.poner({ id: crypto.randomUUID(), kind: 'rest', method: method, path: path, body: body, t: Date.now(), est: 'pend' })
          .then(function () { ALVA.encolado = true; return { pendiente: true }; });
      };
      if (!navigator.onLine) return enc();
      return raw(method, path, body).catch(function (e) { if (net(e)) return enc(); throw e; });
    },
    vaciar: async function (rpcRaw, restRaw) {
      if (ALVA._v) return 0;
      ALVA._v = true;
      var n = 0;
      try {
        var c = await DB.cola();
        for (var i = 0; i < c.length; i++) {
          var o = c[i]; if (o.est !== 'pend') continue;
          try {
            if (o.kind === 'rest') await restRaw(o.method, o.path, o.body); else await rpcRaw(o.f, o.b);
            await DB.quitar(o.id); n++;
          } catch (e) { if (net(e)) break; o.est = 'error'; o.err = e.message; await DB.poner(o); }
        }
      } finally { ALVA._v = false; }
      return n;
    },
    estado: async function () { var c = await DB.cola(); return { pend: c.filter(function (x) { return x.est === 'pend'; }).length, err: c.filter(function (x) { return x.est === 'error'; }) }; },
    /* Muestra de inmediato lo guardado sin conexión, aunque el servidor aún no lo conozca */
    overlay: function (c, D) {
      c.forEach(function (o) {
        if (o.est !== 'pend') return;
        var b = o.body || o.b || {}, f = o.f;
        if (o.kind === 'rest') {
          var t = (/^\/rest\/v1\/(\w+)/.exec(o.path) || [])[1], id = (/id=eq\.([\w-]+)/.exec(o.path) || [])[1];
          if (t === 'productos' && D.prods) {
            if (o.method === 'POST') D.prods.push(Object.assign({ existencias: 0, activo: true }, b));
            else { var p = D.prods.find(function (x) { return x.id === id; }); if (p) Object.assign(p, b); }
          }
          if (t === 'proveedores' && D.sal && o.method === 'POST') D.sal.push({ proveedor_id: b.id, nombre: b.nombre, comprado: 0, pagado: 0, saldo: 0 });
          return;
        }
        var mover = function (lineas, signo) {
          (lineas || []).forEach(function (l) { var p = (D.prods || []).find(function (x) { return x.id === l.producto_id; }); if (p) p.existencias = Number(p.existencias) + signo * Number(l.cantidad); });
        };
        if (f === 'registrar_vale_entrada') {
          mover(b.p_lineas, 1);
          var s = D.sal && b.p_proveedor_id && D.sal.find(function (x) { return x.proveedor_id === b.p_proveedor_id; });
          if (s) { var tot = (b.p_lineas || []).reduce(function (a, l) { return a + l.cantidad * l.costo_unitario; }, 0); s.comprado = +s.comprado + tot; s.saldo = +s.saldo + tot; }
        }
        if (f === 'registrar_vale_salida') mover(b.p_lineas, -1);
        if (f === 'registrar_pago_proveedor' && D.sal) { var q = D.sal.find(function (x) { return x.proveedor_id === b.p_proveedor_id; }); if (q) { q.pagado = +q.pagado + +b.p_monto; q.saldo = +q.saldo - +b.p_monto; } }
        if (f === 'abrir_caja' && 'caja' in D) D.caja = { id: b.p_id, saldo_inicial: b.p_saldo_inicial };
        if (f === 'cerrar_caja' && 'caja' in D) D.caja = null;
        if (f === 'revisar_cierre' && D.cierres) D.cierres = D.cierres.filter(function (x) { return x.id !== b.p_id; });
        if (f === 'anular_venta' && D.ventas) { var v = D.ventas.find(function (x) { return x.id === b.p_venta_id; }); if (v) v.estado = 'anulada'; }
        if (f === 'anular_gasto' && D.gastos) { var g = D.gastos.find(function (x) { return x.id === b.p_id; }); if (g) g.estado = 'anulado'; }
      });
    },
    banner: function (st) {
      var h = '';
      if (ALVA.sinConexion || !navigator.onLine) h += '<div class="msg">Sin conexión: se muestran los últimos datos guardados y puedes seguir trabajando.</div>';
      if (ALVA.localLibros) h += '<div class="msg">Los libros y estados se calculan con lo contabilizado hasta la última conexión (más los asientos manuales pendientes).</div>';
      if (st.pend) h += '<div class="msg">' + st.pend + ' cambio(s) guardado(s) sin conexión; se enviarán solos al reconectar.</div>';
      st.err.forEach(function (o) {
        var n = o.f ? o.f.replace('registrar_', '').replace(/_/g, ' ') : 'cambio en ' + o.path.split('?')[0].split('/').pop();
        h += '<div class="msg bad">Rechazado al enviar (' + esc(n) + '): ' + esc(o.err) + ' <button class="sec" data-a="desc" data-id="' + o.id + '">Descartar</button></div>';
      });
      return h;
    }
  };
})();
