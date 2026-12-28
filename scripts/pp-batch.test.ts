import assert from "node:assert/strict";
import test from "node:test";

import { createPrototypeMockStore } from "../src/prototype/mock-store/mock-store";
import { procesarDecisionesPp } from "../src/prototype/ports/pp-batch";
import { calcularNuevaFecha, fechaSantiago } from "../src/views/proteccion-patrimonial/pp-date";

const createStore = () =>
  createPrototypeMockStore({ read: () => null, write: () => {}, remove: () => {} });
const instante = new Date("2027-01-05T02:00:00Z");
const mixed = {
  casoId: "casoEvaluar",
  alcance: "gestiones",
  capi: "Capi CX",
  version: 1,
  decisiones: { gestionEvaluar1: "extender", gestionEvaluar2: "archivar" },
};

test("decisiones mixtas actualizan solo afectadas, cancelan pendientes y encolan sin envío", () => {
  const store = createStore();
  procesarDecisionesPp(store, mixed, instante);
  const { entities } = store.getSnapshot();
  const extendida = entities.gestion.find((record) => record.id === "gestionEvaluar1");
  const archivada = entities.gestion.find((record) => record.id === "gestionEvaluar2");
  assert.equal(extendida?.fechaVencimiento, "2027-01-18");
  assert.equal(extendida?.extensionNumero, 2);
  assert.equal(extendida?.activa, true);
  assert.equal(archivada?.activa, false);
  assert.equal(
    entities.gestion.find((record) => record.id === "gestionEvaluar3")?.etapa,
    "En redacción",
  );
  assert.equal(
    entities.plazo.find((record) => record.gestionId === archivada?.id)?.estado,
    "cancelado",
  );
  assert.equal(
    entities.tarea.find((record) => record.gestionId === archivada?.id)?.estado,
    "cancelada",
  );
  assert.equal(
    entities.caso.find((record) => record.id === "casoEvaluar")?.tareaEstado,
    "ejecutada",
  );
  assert.equal(entities.caso.find((record) => record.id === "casoEvaluar")?.estado, "activo");
  assert.deepEqual(
    entities.comunicacion.map((record) => record.estado),
    ["enCola", "enCola"],
  );
});

test("validación fallida revierte el conjunto completo y deja tarea pendiente", () => {
  const store = createStore();
  const antes = structuredClone(store.getSnapshot());
  assert.throws(
    () =>
      procesarDecisionesPp(
        store,
        { ...mixed, decisiones: { gestionEvaluar1: "extender" } },
        instante,
      ),
    /Asigna una decisión/,
  );
  assert.deepEqual(store.getSnapshot(), antes);
});

test("rechaza IDs de otro caso y versiones obsoletas sin cambios", () => {
  const store = createStore();
  const antes = structuredClone(store.getSnapshot());
  assert.throws(() =>
    procesarDecisionesPp(
      store,
      { ...mixed, decisiones: { gestionEvaluar1: "extender", gestionArchivar1: "archivar" } },
      instante,
    ),
  );
  assert.throws(
    () => procesarDecisionesPp(store, { ...mixed, version: 2 }, instante),
    /caso cambió/,
  );
  assert.deepEqual(store.getSnapshot(), antes);
});

test("reintento idéntico es idempotente y una nueva decisión no se reaplica", () => {
  const store = createStore();
  procesarDecisionesPp(store, mixed, instante);
  const terminado = structuredClone(store.getSnapshot());
  procesarDecisionesPp(store, mixed, instante);
  assert.deepEqual(store.getSnapshot(), terminado);
  assert.throws(
    () =>
      procesarDecisionesPp(
        store,
        { ...mixed, decisiones: { gestionEvaluar1: "archivar", gestionEvaluar2: "archivar" } },
        instante,
      ),
    /ya fue ejecutada/,
  );
  assert.deepEqual(store.getSnapshot(), terminado);
});

test("archivo de caso incluye gestiones avanzadas y cancela tareas y plazos", () => {
  const store = createStore();
  procesarDecisionesPp(
    store,
    { casoId: "casoEvaluar", alcance: "caso", capi: "Capi CX", decisiones: {}, version: 1 },
    instante,
  );
  const { entities } = store.getSnapshot();
  assert.equal(
    entities.gestion.filter((record) => record.casoId === "casoEvaluar" && record.activa === false)
      .length,
    4,
  );
  assert.equal(
    entities.tarea.filter(
      (record) => record.casoId === "casoEvaluar" && record.estado === "cancelada",
    ).length,
    4,
  );
  assert.equal(
    entities.plazo.filter(
      (record) => record.casoId === "casoEvaluar" && record.estado === "cancelado",
    ).length,
    4,
  );
  assert.equal(entities.comunicacion.length, 4);
  assert.equal(entities.caso.find((record) => record.id === "casoEvaluar")?.estado, "archivado");
  assert.equal(entities.caso.find((record) => record.id === "casoArchivar")?.estado, "activo");
});

test("variante de extensiones agotadas rechaza extender de forma atómica", () => {
  const store = createStore();
  const antes = structuredClone(store.getSnapshot());
  assert.throws(
    () =>
      procesarDecisionesPp(
        store,
        {
          casoId: "casoArchivar",
          alcance: "gestiones",
          capi: "Capi Ops",
          version: 1,
          decisiones: { gestionArchivar1: "extender", gestionArchivar2: "archivar" },
        },
        instante,
      ),
    /agotó sus extensiones/,
  );
  assert.deepEqual(store.getSnapshot(), antes);
});

test("fecha de extensión parte desde ejecución en Chile, excluye inicio y fines de semana", () => {
  assert.equal(fechaSantiago(instante), "2027-01-04");
  assert.equal(calcularNuevaFecha(fechaSantiago(instante)), "2027-01-18");
  assert.equal(calcularNuevaFecha("2026-12-25"), "2027-01-08");
});

test("archivo individual con extensiones agotadas conserva las gestiones que siguen su flujo", () => {
  const store = createStore();
  procesarDecisionesPp(
    store,
    {
      casoId: "casoArchivar",
      alcance: "gestiones",
      capi: "Capi Ops",
      version: 1,
      decisiones: { gestionArchivar1: "archivar", gestionArchivar2: "archivar" },
    },
    instante,
  );
  const { entities } = store.getSnapshot();
  const caso = entities.caso.find((record) => record.id === "casoArchivar");
  assert.equal(caso?.estado, "activo");
  assert.equal(caso?.tareaEstado, "ejecutada");
  assert.equal(
    entities.gestion.filter((record) => record.casoId === caso?.id && !record.activa).length,
    2,
  );
  assert.equal(
    entities.gestion.find((record) => record.id === "gestionArchivar3")?.etapa,
    "En redacción",
  );
  assert.equal(
    entities.tarea.find((record) => record.gestionId === "gestionArchivar3")?.estado,
    "pendiente",
  );
  assert.equal(entities.comunicacion.length, 2);
});

test("Capi CX no concede la extraordinaria; Capi Ops sí, y nadie pasa de ella", () => {
  const con = (extensionNumero: number) => {
    const store = createStore();
    store.transact((draft) => {
      for (const gestion of draft.entities.gestion) {
        if (gestion.casoId === "casoEvaluar") gestion.extensionNumero = extensionNumero;
      }
    });
    return store;
  };
  assert.throws(() => procesarDecisionesPp(con(2), mixed, instante), /agotó sus extensiones/);
  assert.doesNotThrow(() => procesarDecisionesPp(con(2), { ...mixed, capi: "Capi Ops" }, instante));
  assert.throws(
    () => procesarDecisionesPp(con(3), { ...mixed, capi: "Capi Ops" }, instante),
    /agotó sus extensiones/,
  );
});

test("sin gestiones activas el caso se archiva aunque se decida una a una", () => {
  const store = createStore();
  store.transact((draft) => {
    for (const gestion of draft.entities.gestion) {
      if (gestion.casoId === "casoArchivar" && !gestion.requiereDecision) gestion.activa = false;
    }
  });
  procesarDecisionesPp(
    store,
    {
      casoId: "casoArchivar",
      alcance: "gestiones",
      capi: "Capi Ops",
      version: 1,
      decisiones: { gestionArchivar1: "archivar", gestionArchivar2: "archivar" },
    },
    instante,
  );
  const caso = store.getSnapshot().entities.caso.find((record) => record.id === "casoArchivar");
  assert.equal(caso?.estado, "archivado");
});
