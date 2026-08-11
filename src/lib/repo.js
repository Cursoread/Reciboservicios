/**
 * Capa de "repositorio": funciones de alto nivel que usan las páginas y las
 * acciones del servidor. Aquí vive la regla de negocio de cuándo se debe
 * recalcular un recibo (cada vez que cambia la ocupación de un apartamento
 * en un periodo, todos los recibos de ese periodo se vuelven a calcular).
 *
 * MIGRADO A SUPABASE: antes estos datos vivían en data/db.json (ver
 * src/lib/db.js, ya no se usa). Ahora cada función habla directamente con
 * las tablas de supabase/migracion_supabase.sql a través del cliente de
 * src/lib/supabaseAdmin.js (secret key, solo servidor).
 *
 * Todas las funciones ahora son `async` — quien las llama debe usar `await`.
 */
const { getSupabaseAdmin } = require("./supabaseAdmin");
const { id } = require("./id");
const { personaDiasDeTramos, calcularCuotas } = require("./calculo");
const { parseFecha, formatFecha, sumarDias, etiquetaMes } = require("./fechas");

const DIAS_PERIODO = 30; // Agua, Luz y Gas se facturan por 30 días calendario

function sb() {
  return getSupabaseAdmin();
}

function chequear(error, contexto) {
  if (error) throw new Error(`Supabase (${contexto}): ${error.message}`);
}

// ---------- Mapeo snake_case (Supabase) <-> camelCase (resto de la app) ----------

function rowApartamento(r) {
  if (!r) return null;
  return {
    id: r.id,
    codigo: r.codigo,
    nombre: r.nombre,
    piso: r.piso,
    personasBase: r.personas_base,
    activo: r.activo,
    familia: r.familia,
  };
}

function rowPeriodo(r) {
  if (!r) return null;
  return {
    id: r.id,
    etiqueta: r.etiqueta,
    fechaInicio: r.fecha_inicio,
    fechaFin: r.fecha_fin,
    cerrado: r.cerrado,
    esActual: r.es_actual,
    activo: r.activo,
    activoRecibos: r.activo_recibos,
    activoApto: r.activo_apto,
    permiteComprobante: r.permite_comprobante,
  };
}

function rowOcupacion(r) {
  if (!r) return null;
  return {
    id: r.id,
    apartamentoId: r.apartamento_id,
    periodoId: r.periodo_id,
    fechaInicio: r.fecha_inicio,
    fechaFin: r.fecha_fin,
    numPersonas: r.num_personas,
    nota: r.nota,
  };
}

function rowRecibo(r) {
  if (!r) return null;
  return {
    id: r.id,
    periodoId: r.periodo_id,
    tipoServicio: r.tipo_servicio,
    montoTotal: r.monto_total,
    fechaRegistro: r.fecha_registro,
    facturaUrl: r.factura_url,
  };
}

function rowDetalle(r) {
  if (!r) return null;
  return {
    id: r.id,
    reciboId: r.recibo_id,
    apartamentoId: r.apartamento_id,
    personaDias: r.persona_dias,
    proporcion: r.proporcion,
    montoAPagar: r.monto_a_pagar,
  };
}

function rowPago(r) {
  if (!r) return null;
  return {
    id: r.id,
    detalleId: r.detalle_id,
    estado: r.estado,
    monto: r.monto,
    fechaPago: r.fecha_pago,
    comprobanteUrl: r.comprobante_url,
    metodo: r.metodo,
    fechaSubidaComprobante: r.fecha_subida_comprobante,
    comentarioAdmin: r.comentario_admin,
    descargaHabilitada: r.descarga_habilitada,
    ocultoParaApto: r.oculto_para_apto,
  };
}

// ---------- Apartamentos ----------

async function getApartamentos() {
  const { data, error } = await sb().from("apartamentos").select("*").order("piso").order("codigo");
  chequear(error, "apartamentos");
  return (data || []).map(rowApartamento);
}

async function getApartamentoById(apartamentoId) {
  const { data, error } = await sb().from("apartamentos").select("*").eq("id", apartamentoId).maybeSingle();
  chequear(error, "apartamentos");
  return rowApartamento(data);
}

async function getApartamentoByCodigo(codigo) {
  const { data, error } = await sb().from("apartamentos").select("*").ilike("codigo", codigo).maybeSingle();
  chequear(error, "apartamentos");
  return rowApartamento(data);
}

async function actualizarApartamento(apartamentoId, cambios) {
  const patch = {};
  if (cambios.nombre !== undefined) patch.nombre = cambios.nombre;
  if (cambios.personasBase !== undefined) patch.personas_base = Number(cambios.personasBase);
  if (cambios.familia !== undefined) patch.familia = cambios.familia;

  const { data, error } = await sb()
    .from("apartamentos")
    .update(patch)
    .eq("id", apartamentoId)
    .select()
    .maybeSingle();
  chequear(error, "apartamentos");
  if (!data) throw new Error("Apartamento no encontrado");
  return rowApartamento(data);
}

// ---------- Periodos ----------

async function getPeriodos() {
  const { data, error } = await sb().from("periodos").select("*").order("fecha_inicio", { ascending: false });
  chequear(error, "periodos");
  return (data || []).map(rowPeriodo);
}

/**
 * El periodo "actual" (el que ven por defecto Dashboard, Recibos y el
 * dashboard de cada apartamento) es el que está marcado con `esActual`, NO
 * necesariamente el más reciente por fecha.
 */
async function getPeriodoActual() {
  const periodos = await getPeriodos();
  return periodos.find((p) => p.esActual) || periodos[0] || null;
}

async function getPeriodoById(periodoId) {
  const { data, error } = await sb().from("periodos").select("*").eq("id", periodoId).maybeSingle();
  chequear(error, "periodos");
  return rowPeriodo(data);
}

/** El periodo inmediatamente anterior (por fecha) al indicado, o null si es el más antiguo. */
async function getPeriodoAnterior(periodoId) {
  const periodos = await getPeriodos(); // más reciente primero
  const idx = periodos.findIndex((p) => p.id === periodoId);
  if (idx === -1 || idx === periodos.length - 1) return null;
  return periodos[idx + 1];
}

/** Historial de montos por servicio, periodo por periodo, del más antiguo al más reciente. */
async function getHistoricoServicios() {
  const periodos = [...(await getPeriodos())].sort((a, b) => (a.fechaInicio < b.fechaInicio ? -1 : 1));
  const { data: recibosData, error } = await sb().from("recibos").select("*");
  chequear(error, "recibos");
  const recibos = (recibosData || []).map(rowRecibo);
  return periodos.map((periodo) => {
    const delPeriodo = recibos.filter((r) => r.periodoId === periodo.id);
    const montos = {};
    for (const r of delPeriodo) montos[r.tipoServicio] = r.montoTotal;
    return { periodo, montos };
  });
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

/** Crea el periodo de 30 días calendario que empieza en `fechaInicioStr`, copiando la ocupación inicial de cada apartamento desde su "personasBase". */
async function crearPeriodoEnDb(fechaInicioStr) {
  const fechaInicio = parseFecha(fechaInicioStr);
  const fechaFin = sumarDias(fechaInicio, DIAS_PERIODO - 1);
  const periodo = {
    id: id(),
    etiqueta: etiquetaMes(fechaInicio),
    fecha_inicio: formatFecha(fechaInicio),
    fecha_fin: formatFecha(fechaFin),
    cerrado: false,
    es_actual: false,
    activo: true,
    activo_recibos: true,
    activo_apto: true,
    permite_comprobante: true,
  };
  const { error: errPeriodo } = await sb().from("periodos").insert(periodo);
  chequear(errPeriodo, "periodos");

  const apartamentos = await getApartamentos();
  const ocupaciones = apartamentos.map((apto) => ({
    id: id(),
    apartamento_id: apto.id,
    periodo_id: periodo.id,
    fecha_inicio: periodo.fecha_inicio,
    fecha_fin: periodo.fecha_fin,
    num_personas: apto.personasBase,
    nota: null,
  }));
  if (ocupaciones.length > 0) {
    const { error: errOcup } = await sb().from("ocupaciones").insert(ocupaciones);
    chequear(errOcup, "ocupaciones");
  }

  return rowPeriodo(periodo);
}

/** Crea un nuevo periodo desde el Dashboard ("+ Nuevo periodo") y lo marca como el periodo actual (el ciclo de facturación vigente). */
async function crearPeriodo(fechaInicioStr) {
  const periodo = await crearPeriodoEnDb(fechaInicioStr);
  const { error } = await sb().from("periodos").update({ es_actual: false }).neq("id", periodo.id);
  chequear(error, "periodos");
  const { error: error2 } = await sb().from("periodos").update({ es_actual: true }).eq("id", periodo.id);
  chequear(error2, "periodos");
  return periodo;
}

/** Estado (activo/inactivo en Cobros) de los 12 meses de un año, para pintar los botones rojo/verde en Ajustes → Recibos. `activo` es false si el mes ni siquiera tiene periodo creado todavía. */
async function getEstadoMesesAnio(anio) {
  const periodos = await getPeriodos();
  const meses = [];
  for (let mes = 1; mes <= 12; mes++) {
    const prefijo = `${anio}-${pad2(mes)}-01`;
    const periodo = periodos.find((p) => p.fechaInicio === prefijo) || null;
    meses.push({
      mes,
      anio,
      periodoId: periodo?.id || null,
      etiqueta: periodo?.etiqueta || null,
      activo: !!periodo?.activo,
      activoRecibos: !!periodo?.activoRecibos,
      activoApto: !!periodo?.activoApto,
      permiteComprobante: periodo ? periodo.permiteComprobante !== false : false,
    });
  }
  return meses;
}

async function _buscarOCrearPeriodoDelMes(mes, anio) {
  const fechaInicioStr = `${anio}-${pad2(mes)}-01`;
  const periodos = await getPeriodos();
  let periodo = periodos.find((p) => p.fechaInicio === fechaInicioStr);
  if (!periodo) periodo = await crearPeriodoEnDb(fechaInicioStr);
  return periodo;
}

/** Activa (verde) el mes indicado en Cobros y en Recibos — si el periodo de ese mes no existe todavía, lo crea. */
async function activarPeriodoDelMes({ mes, anio }) {
  const periodo = await _buscarOCrearPeriodoDelMes(mes, anio);
  const { data, error } = await sb()
    .from("periodos")
    .update({ activo: true, activo_recibos: true })
    .eq("id", periodo.id)
    .select()
    .maybeSingle();
  chequear(error, "periodos");
  return rowPeriodo(data);
}

/** Desactiva (rojo) el mes indicado: deja de mostrarse en Cobros y en Recibos, pero no borra ningún dato. */
async function desactivarPeriodoDelMes({ mes, anio }) {
  const fechaInicioStr = `${anio}-${pad2(mes)}-01`;
  const { data, error } = await sb()
    .from("periodos")
    .update({ activo: false, activo_recibos: false })
    .eq("fecha_inicio", fechaInicioStr)
    .select()
    .maybeSingle();
  chequear(error, "periodos");
  return rowPeriodo(data) || null;
}

/** Activa (verde) el mes indicado en la página Apartamentos ("Habitado en {mes} {año}"). */
async function activarApartamentoDelMes({ mes, anio }) {
  const periodo = await _buscarOCrearPeriodoDelMes(mes, anio);
  const { data, error } = await sb()
    .from("periodos")
    .update({ activo_apto: true })
    .eq("id", periodo.id)
    .select()
    .maybeSingle();
  chequear(error, "periodos");
  return rowPeriodo(data);
}

/** Desactiva (rojo) el mes indicado: deja de mostrarse en Apartamentos, pero no borra ningún dato. */
async function desactivarApartamentoDelMes({ mes, anio }) {
  const fechaInicioStr = `${anio}-${pad2(mes)}-01`;
  const { data, error } = await sb()
    .from("periodos")
    .update({ activo_apto: false })
    .eq("fecha_inicio", fechaInicioStr)
    .select()
    .maybeSingle();
  chequear(error, "periodos");
  return rowPeriodo(data) || null;
}

/** Check de Ajustes → Cobros/Recibos: permite que el apto adjunte comprobante de pago para ese mes. Si el periodo no existe todavía, lo crea. */
async function activarComprobanteDelMes({ mes, anio }) {
  const periodo = await _buscarOCrearPeriodoDelMes(mes, anio);
  const { data, error } = await sb()
    .from("periodos")
    .update({ permite_comprobante: true })
    .eq("id", periodo.id)
    .select()
    .maybeSingle();
  chequear(error, "periodos");
  return rowPeriodo(data);
}

/** Desmarca el check: el apto deja de ver la opción de adjuntar comprobante para ese mes (lo que ya haya enviado antes se sigue viendo igual). */
async function desactivarComprobanteDelMes({ mes, anio }) {
  const fechaInicioStr = `${anio}-${pad2(mes)}-01`;
  const { data, error } = await sb()
    .from("periodos")
    .update({ permite_comprobante: false })
    .eq("fecha_inicio", fechaInicioStr)
    .select()
    .maybeSingle();
  chequear(error, "periodos");
  return rowPeriodo(data) || null;
}

// ---------- Ocupación (personas por apartamento dentro de un periodo) ----------

async function getOcupaciones(periodoId) {
  const { data, error } = await sb().from("ocupaciones").select("*").eq("periodo_id", periodoId);
  chequear(error, "ocupaciones");
  return (data || []).map(rowOcupacion);
}

async function getOcupacionesDeApartamento(periodoId, apartamentoId) {
  const { data, error } = await sb()
    .from("ocupaciones")
    .select("*")
    .eq("periodo_id", periodoId)
    .eq("apartamento_id", apartamentoId)
    .order("fecha_inicio");
  chequear(error, "ocupaciones");
  return (data || []).map(rowOcupacion);
}

/** Agrega un tramo de ocupación (ej. "desde el día 15 quedaron 6 personas") y recalcula automáticamente todos los recibos ya registrados de ese periodo para reflejar el cambio. */
async function agregarTramoOcupacion({ periodoId, apartamentoId, fechaInicio, fechaFin, numPersonas, nota }) {
  const nuevoId = id();
  const { error } = await sb().from("ocupaciones").insert({
    id: nuevoId,
    periodo_id: periodoId,
    apartamento_id: apartamentoId,
    fecha_inicio: fechaInicio,
    fecha_fin: fechaFin,
    num_personas: Number(numPersonas),
    nota: nota || null,
  });
  chequear(error, "ocupaciones");
  await recalcularRecibosDePeriodo(periodoId);
  return nuevoId;
}

async function eliminarTramoOcupacion(tramoId) {
  const { data: tramo, error: errSel } = await sb().from("ocupaciones").select("periodo_id").eq("id", tramoId).maybeSingle();
  chequear(errSel, "ocupaciones");
  if (!tramo) return;
  const { error } = await sb().from("ocupaciones").delete().eq("id", tramoId);
  chequear(error, "ocupaciones");
  await recalcularRecibosDePeriodo(tramo.periodo_id);
}

// ---------- Recibos y su prorrateo ----------

async function getRecibos(periodoId) {
  const { data, error } = await sb().from("recibos").select("*").eq("periodo_id", periodoId);
  chequear(error, "recibos");
  return (data || []).map(rowRecibo);
}

/** Forma por defecto de un registro de pago recién creado. */
function pagoVacio(detalleId) {
  return {
    id: id(),
    detalle_id: detalleId,
    estado: "PENDIENTE",
    monto: null,
    fecha_pago: null,
    comprobante_url: null,
    metodo: null,
    fecha_subida_comprobante: null,
    comentario_admin: null,
    descarga_habilitada: true,
    oculto_para_apto: false,
  };
}

async function getReciboPorTipo(periodoId, tipoServicio) {
  const { data, error } = await sb()
    .from("recibos")
    .select("*")
    .eq("periodo_id", periodoId)
    .eq("tipo_servicio", tipoServicio)
    .maybeSingle();
  chequear(error, "recibos");
  return rowRecibo(data);
}

/** Calcula (o vuelve a calcular) los persona-días de cada apartamento para un periodo. */
async function calcularPersonaDiasPorApartamento(periodoId) {
  const apartamentos = await getApartamentos();
  const ocupaciones = await getOcupaciones(periodoId);
  return apartamentos.map((apto) => {
    const tramos = ocupaciones
      .filter((o) => o.apartamentoId === apto.id)
      .map((o) => ({
        fechaInicio: parseFecha(o.fechaInicio),
        fechaFin: parseFecha(o.fechaFin),
        numPersonas: o.numPersonas,
      }));
    return { apartamentoId: apto.id, personaDias: personaDiasDeTramos(tramos) };
  });
}

/** Registra (o actualiza el monto de) el recibo de un servicio para un periodo, y calcula la cuota de cada apartamento. */
async function registrarRecibo({ periodoId, tipoServicio, montoTotal }) {
  let recibo = await getReciboPorTipo(periodoId, tipoServicio);
  if (!recibo) {
    const nuevo = {
      id: id(),
      periodo_id: periodoId,
      tipo_servicio: tipoServicio,
      monto_total: Number(montoTotal),
      fecha_registro: new Date().toISOString(),
    };
    const { error } = await sb().from("recibos").insert(nuevo);
    chequear(error, "recibos");
    recibo = rowRecibo(nuevo);
  } else {
    const { error } = await sb().from("recibos").update({ monto_total: Number(montoTotal) }).eq("id", recibo.id);
    chequear(error, "recibos");
    recibo.montoTotal = Number(montoTotal);
  }

  const entradas = await calcularPersonaDiasPorApartamento(periodoId);
  const resultados = calcularCuotas(recibo.montoTotal, entradas);

  const { data: detallesExistentes, error: errDet } = await sb().from("detalles").select("*").eq("recibo_id", recibo.id);
  chequear(errDet, "detalles");

  for (const r of resultados) {
    const existente = (detallesExistentes || []).find((d) => d.apartamento_id === r.apartamentoId);
    if (!existente) {
      const nuevoDetalle = {
        id: id(),
        recibo_id: recibo.id,
        apartamento_id: r.apartamentoId,
        persona_dias: r.personaDias,
        proporcion: r.proporcion,
        monto_a_pagar: r.montoAPagar,
      };
      const { error: errIns } = await sb().from("detalles").insert(nuevoDetalle);
      chequear(errIns, "detalles");
      const { error: errPago } = await sb().from("pagos").insert(pagoVacio(nuevoDetalle.id));
      chequear(errPago, "pagos");
    } else {
      const { error: errUpd } = await sb()
        .from("detalles")
        .update({ persona_dias: r.personaDias, proporcion: r.proporcion, monto_a_pagar: r.montoAPagar })
        .eq("id", existente.id);
      chequear(errUpd, "detalles");
    }
  }

  return recibo;
}

/** Guarda la URL del archivo de la factura original (la del proveedor del servicio) que el admin carga para un recibo. */
async function guardarFactura({ reciboId, facturaUrl }) {
  const { data, error } = await sb().from("recibos").update({ factura_url: facturaUrl }).eq("id", reciboId).select().maybeSingle();
  chequear(error, "recibos");
  if (!data) throw new Error("Recibo no encontrado");
  return rowRecibo(data);
}

/** Vuelve a calcular todos los recibos de un periodo (se llama cuando cambia la ocupación). */
async function recalcularRecibosDePeriodo(periodoId) {
  const recibos = await getRecibos(periodoId);
  for (const r of recibos) {
    await registrarRecibo({ periodoId, tipoServicio: r.tipoServicio, montoTotal: r.montoTotal });
  }
}

// ---------- Detalles y pagos ----------

async function getDetallesDeRecibo(reciboId) {
  const { data, error } = await sb().from("detalles").select("*").eq("recibo_id", reciboId);
  chequear(error, "detalles");
  const detalles = (data || []).map(rowDetalle);
  const apartamentos = await getApartamentos();
  const { data: pagosData, error: errPagos } = await sb().from("pagos").select("*");
  chequear(errPagos, "pagos");
  const pagos = (pagosData || []).map(rowPago);
  return detalles.map((d) => ({
    ...d,
    apartamento: apartamentos.find((a) => a.id === d.apartamentoId) || null,
    pago: pagos.find((p) => p.detalleId === d.id) || null,
  }));
}

/** Todas las cuotas (Agua/Luz/Gas) de un apartamento en un periodo, con su estado de pago. */
async function getCuotasDeApartamento(periodoId, apartamentoId) {
  const recibos = await getRecibos(periodoId);
  const reciboIds = recibos.map((r) => r.id);
  if (reciboIds.length === 0) return [];
  const { data: detallesData, error: errDet } = await sb()
    .from("detalles")
    .select("*")
    .in("recibo_id", reciboIds)
    .eq("apartamento_id", apartamentoId);
  chequear(errDet, "detalles");
  const detalles = (detallesData || []).map(rowDetalle);
  const detalleIds = detalles.map((d) => d.id);
  let pagos = [];
  if (detalleIds.length > 0) {
    const { data: pagosData, error: errPago } = await sb().from("pagos").select("*").in("detalle_id", detalleIds);
    chequear(errPago, "pagos");
    pagos = (pagosData || []).map(rowPago);
  }
  return recibos.map((r) => {
    const detalle = detalles.find((d) => d.reciboId === r.id) || null;
    const pago = detalle ? pagos.find((p) => p.detalleId === detalle.id) || null : null;
    return { recibo: r, detalle, pago };
  });
}

async function _getOrCrearPago(detalleId) {
  const { data, error } = await sb().from("pagos").select("*").eq("detalle_id", detalleId).maybeSingle();
  chequear(error, "pagos");
  if (data) return rowPago(data);
  const nuevo = pagoVacio(detalleId);
  const { error: errIns } = await sb().from("pagos").insert(nuevo);
  chequear(errIns, "pagos");
  return rowPago(nuevo);
}

async function marcarPago({ detalleId, estado, monto, fechaPago, metodo }) {
  const pago = await _getOrCrearPago(detalleId);
  const patch = { estado };
  if (monto !== undefined) patch.monto = Number(monto);
  if (fechaPago) patch.fecha_pago = fechaPago;
  if (metodo !== undefined) patch.metodo = metodo;
  const { data, error } = await sb().from("pagos").update(patch).eq("id", pago.id).select().maybeSingle();
  chequear(error, "pagos");
  return rowPago(data);
}

/** Guarda el comprobante que sube el arrendatario, con la fecha exacta de carga. */
async function guardarComprobante({ detalleId, comprobanteUrl, fechaSubidaComprobante }) {
  const pago = await _getOrCrearPago(detalleId);
  const patch = {
    comprobante_url: comprobanteUrl,
    fecha_subida_comprobante: fechaSubidaComprobante || new Date().toISOString().slice(0, 10),
  };
  const { data, error } = await sb().from("pagos").update(patch).eq("id", pago.id).select().maybeSingle();
  chequear(error, "pagos");
  return rowPago(data);
}

/** El admin deja un comentario y/o cambia la visibilidad/descarga de un comprobante. */
async function actualizarComprobante({ detalleId, comentarioAdmin, descargaHabilitada, ocultoParaApto }) {
  const pago = await _getOrCrearPago(detalleId);
  const patch = {};
  if (comentarioAdmin !== undefined) patch.comentario_admin = comentarioAdmin;
  if (descargaHabilitada !== undefined) patch.descarga_habilitada = descargaHabilitada;
  if (ocultoParaApto !== undefined) patch.oculto_para_apto = ocultoParaApto;
  const { data, error } = await sb().from("pagos").update(patch).eq("id", pago.id).select().maybeSingle();
  chequear(error, "pagos");
  return rowPago(data);
}

/** Todas las cuotas (Agua/Luz/Gas x apartamento) de TODOS los periodos que tengan algún recibo registrado. Del más reciente al más antiguo. */
async function listarCuotasCobros() {
  const [detallesRes, recibosRes, periodosRes, apartamentosRes, pagosRes] = await Promise.all([
    sb().from("detalles").select("*"),
    sb().from("recibos").select("*"),
    sb().from("periodos").select("*"),
    sb().from("apartamentos").select("*"),
    sb().from("pagos").select("*"),
  ]);
  chequear(detallesRes.error, "detalles");
  chequear(recibosRes.error, "recibos");
  chequear(periodosRes.error, "periodos");
  chequear(apartamentosRes.error, "apartamentos");
  chequear(pagosRes.error, "pagos");

  const detalles = (detallesRes.data || []).map(rowDetalle);
  const recibos = (recibosRes.data || []).map(rowRecibo);
  const periodos = (periodosRes.data || []).map(rowPeriodo);
  const apartamentos = (apartamentosRes.data || []).map(rowApartamento);
  const pagos = (pagosRes.data || []).map(rowPago);

  const filas = detalles.map((detalle) => {
    const recibo = recibos.find((r) => r.id === detalle.reciboId) || null;
    const periodo = recibo ? periodos.find((p) => p.id === recibo.periodoId) : null;
    const apartamento = apartamentos.find((a) => a.id === detalle.apartamentoId) || null;
    const pago = pagos.find((p) => p.detalleId === detalle.id) || null;
    return { pago, detalle, recibo, periodo, apartamento };
  });
  filas.sort((a, b) => {
    const fa = a.pago?.fechaSubidaComprobante || "";
    const fb = b.pago?.fechaSubidaComprobante || "";
    return fa < fb ? 1 : fa > fb ? -1 : 0;
  });
  return filas;
}

// ---------- Resúmenes para el dashboard ----------

// Orden preferido de columnas cuando hay varios servicios; cualquier tipo de
// servicio que no esté en esta lista simplemente se agrega al final.
const ORDEN_SERVICIOS = ["AGUA", "LUZ", "GAS"];

async function resumenPeriodo(periodoId) {
  const recibos = await getRecibos(periodoId);
  const apartamentos = await getApartamentos();

  const porServicio = recibos.map((r) => ({ tipoServicio: r.tipoServicio, montoTotal: r.montoTotal }));

  const serviciosPresentes = [...new Set(recibos.map((r) => r.tipoServicio))].sort(
    (a, b) => ORDEN_SERVICIOS.indexOf(a) - ORDEN_SERVICIOS.indexOf(b)
  );

  const reciboIds = recibos.map((r) => r.id);
  const { data: detallesData, error: errDet } = reciboIds.length
    ? await sb().from("detalles").select("*").in("recibo_id", reciboIds)
    : { data: [], error: null };
  chequear(errDet, "detalles");
  const detalles = (detallesData || []).map(rowDetalle);
  const detalleIds = detalles.map((d) => d.id);
  const { data: pagosData, error: errPago } = detalleIds.length
    ? await sb().from("pagos").select("*").in("detalle_id", detalleIds)
    : { data: [], error: null };
  chequear(errPago, "pagos");
  const pagos = (pagosData || []).map(rowPago);

  const ocupaciones = await getOcupaciones(periodoId);

  let totalRecaudado = 0;
  let totalPendiente = 0;
  const porApartamento = apartamentos.map((apto) => {
    let recaudado = 0;
    let pendiente = 0;
    const montosPorServicio = {};
    let todosPagados = serviciosPresentes.length > 0;
    for (const r of recibos) {
      const detalle = detalles.find((d) => d.reciboId === r.id && d.apartamentoId === apto.id);
      if (!detalle) continue;
      const pago = pagos.find((p) => p.detalleId === detalle.id);
      const pagado = !!pago && (pago.estado === "PAGADO" || pago.estado === "APROBADO");
      montosPorServicio[r.tipoServicio] = { monto: detalle.montoAPagar, pagado, detalleId: detalle.id };
      if (pagado) recaudado += detalle.montoAPagar;
      else pendiente += detalle.montoAPagar;
      if (!pagado) todosPagados = false;
    }
    totalRecaudado += recaudado;
    totalPendiente += pendiente;

    // Tramos de ocupación del apartamento en este periodo: si hay más de
    // uno (como el caso "Piso 12"/Piso 3), se marca la fila para mostrar un
    // aviso de que hubo variación de personas en el mes.
    const tramos = ocupaciones
      .filter((o) => o.apartamentoId === apto.id)
      .sort((a, b) => (a.fechaInicio < b.fechaInicio ? -1 : 1));
    const variacionOcupacion = tramos.length > 1;
    const detalleTramos = tramos.map((t) => `${t.numPersonas} pers. (${t.fechaInicio} a ${t.fechaFin})`).join(" → ");

    return {
      apartamento: apto,
      montosPorServicio,
      recaudado,
      pendiente,
      total: recaudado + pendiente,
      alDia: todosPagados,
      variacionOcupacion,
      detalleTramos,
    };
  });

  // Costo por persona-mes de cada servicio: monto_total / total_personaDias
  // (la constante que usa el prorrateo) multiplicado por los 30 días del
  // periodo. Como detalle.montoAPagar = proporcion * montoTotal y
  // proporcion = personaDias / totalPersonaDias, ese costo diario es igual
  // a montoAPagar / personaDias en cualquier apartamento con personaDias >
  // 0 — por eso sirve como referencia incluso cuando un apartamento (como
  // Piso 3) tuvo distinta cantidad de personas dentro del mismo mes: el
  // costo por persona no cambia, lo que cambia es cuántos días cada quien
  // estuvo ahí.
  const costoPorPersonaMes = {};
  for (const r of recibos) {
    const detalleConPersonas = detalles.find((d) => d.reciboId === r.id && d.personaDias > 0);
    const costoPorPersonaDia = detalleConPersonas ? detalleConPersonas.montoAPagar / detalleConPersonas.personaDias : 0;
    costoPorPersonaMes[r.tipoServicio] = costoPorPersonaDia * DIAS_PERIODO;
  }

  return { porServicio, serviciosPresentes, porApartamento, totalRecaudado, totalPendiente, costoPorPersonaMes };
}

async function historialDeApartamento(apartamentoId) {
  const periodos = await getPeriodos();
  const resultado = [];
  for (const periodo of periodos) {
    resultado.push({ periodo, cuotas: await getCuotasDeApartamento(periodo.id, apartamentoId) });
  }
  return resultado;
}

/**
 * Estado de cuenta de un apartamento considerando TODOS los periodos (no
 * solo el actual). Se usa para decidir si se emite un "paz y salvo" o un
 * "certificado de mora" y para listar exactamente qué queda pendiente.
 */
async function getEstadoCuentaApartamento(apartamentoId) {
  const historial = await historialDeApartamento(apartamentoId);
  const itemsPendientes = [];
  let totalPendiente = 0;
  for (const { periodo, cuotas } of historial) {
    for (const c of cuotas) {
      if (!c.detalle) continue;
      const pagado = c.pago && (c.pago.estado === "PAGADO" || c.pago.estado === "APROBADO");
      if (!pagado) {
        itemsPendientes.push({ periodo, tipoServicio: c.recibo.tipoServicio, monto: c.detalle.montoAPagar });
        totalPendiente += c.detalle.montoAPagar;
      }
    }
  }
  return { alPaz: itemsPendientes.length === 0, totalPendiente, itemsPendientes };
}

module.exports = {
  DIAS_PERIODO,
  getApartamentos,
  getApartamentoById,
  getApartamentoByCodigo,
  actualizarApartamento,
  getPeriodos,
  getPeriodoActual,
  getPeriodoById,
  getPeriodoAnterior,
  getHistoricoServicios,
  crearPeriodo,
  getOcupaciones,
  getOcupacionesDeApartamento,
  agregarTramoOcupacion,
  eliminarTramoOcupacion,
  getRecibos,
  getReciboPorTipo,
  registrarRecibo,
  guardarFactura,
  recalcularRecibosDePeriodo,
  getDetallesDeRecibo,
  getCuotasDeApartamento,
  marcarPago,
  guardarComprobante,
  actualizarComprobante,
  listarCuotasCobros,
  resumenPeriodo,
  historialDeApartamento,
  getEstadoCuentaApartamento,
  getEstadoMesesAnio,
  activarPeriodoDelMes,
  desactivarPeriodoDelMes,
  activarApartamentoDelMes,
  desactivarApartamentoDelMes,
  activarComprobanteDelMes,
  desactivarComprobanteDelMes,
};
