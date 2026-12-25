import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { initDB } from "../lib/db.ts";
import { handle } from "../lib/ruta.ts";

const family = {
  house: 15,
  name: "Familia de prueba",
  address: "Dirección ficticia",
  phone: "56900000000",
};
function client(db) {
  const device = randomUUID();
  return async (
    action,
    values = {},
    expected = 200,
    host = "127.0.0.1:3000",
  ) => {
    const req = new Request("http://" + host + "/api/ruta", {
      method: "POST",
      headers: {
        host,
        origin: "http://" + host,
        "x-ruta": "1",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        action,
        device,
        team: "Equipo de prueba",
        ...values,
      }),
    });
    const res = await handle(req, db);
    const body = await res.json();
    assert.equal(
      res.status,
      expected,
      action + " " + JSON.stringify(body.error),
    );
    return body;
  };
}
function memory(t) {
  const db = initDB(":memory:");
  t.after(() => db.close());
  return client(db);
}
test("La agenda se inicia vacía y se bloquea al cerrar", async (t) => {
  const call = memory(t),
    password = randomUUID();
  await call("agenda", {}, 401);
  assert.equal((await call("check")).configured, false);
  const { session: token } = await call("setup", { password });
  await call("setup", { password }, 409);
  await call("login", { password: randomUUID() }, 403);
  assert.deepEqual((await call("agenda", { token })).families, []);
  await call("lock", { token });
  await call("agenda", { token }, 401);
  assert.ok((await call("login", { password })).session);
  await call("check", {}, 403, "otro.example");
});
test("Alta, teléfono, cambio de sector y edición simultánea", async (t) => {
  const call = memory(t),
    { session: token } = await call("setup", { password: randomUUID() });
  await call("save", family, 401);
  await call("save", { ...family, token, phone: "incompleto" }, 400);
  const first = (await call("save", { ...family, token })).families[0];
  await call("save", { ...family, token }, 409);
  const next = (await call("save", { ...first, original: 15, house: 2, token }))
    .families[0];
  assert.equal(next.house, 2);
  await call("save", { ...first, token, original: 15 }, 409);
  await call("take", { house: 2 });
  await call("save", { ...next, original: 2, house: 15, token }, 409);
  assert.deepEqual((await call("remove", { ...next, token })).families, []);
  assert.equal((await call("list")).missions.length, 1);
});
test("Solo el trineo que reservó puede entregar y el mapa omite los datos privados", async (t) => {
  const call = memory(t),
    other = randomUUID(),
    { session: token } = await call("setup", { password: randomUUID() });
  await call("save", { ...family, token });
  await call("take", { house: 15 });
  await call("take", { house: 15, device: other }, 409);
  await call("deliver", { house: 15, device: other }, 409);
  await call("release", { house: 15, device: other }, 409);
  const m = (await call("deliver", { house: 15 })).missions[0];
  assert.deepEqual(Object.keys(m).sort(), ["house", "lit", "mine", "stamp"]);
  assert.equal(m.lit, 1);
  await call("reset", { ...m }, 401);
  await call("reset", { ...m, token });
  assert.deepEqual((await call("list")).missions, []);
  assert.equal(
    (await call("agenda", { token })).families[0].phone,
    family.phone,
  );
});
test("Se pueden iluminar las 27 casas y solo esas 27", async (t) => {
  const call = memory(t);
  for (let house = 1; house <= 27; house++) {
    await call("take", { house });
    await call("deliver", { house });
  }
  assert.equal((await call("list")).missions.filter((m) => m.lit).length, 27);
  await call("take", { house: 28 }, 400);
  await call("take", { house: 0 }, 400);
});
test("La base persiste al reiniciar y las sesiones vencen", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "trineo-"));
  const path = join(dir, "agenda.sqlite");
  let db = initDB(path);
  t.after(() => {
    db.close();
    rmSync(dir, { recursive: true, force: true });
  });
  const password = randomUUID(),
    call = client(db),
    { session: token } = await call("setup", { password });
  await call("save", { ...family, token });
  db.exec("UPDATE sessions SET expiry=0");
  db.close();
  db = initDB(path);
  const again = client(db);
  await again("agenda", { token }, 401);
  const login = await again("login", { password });
  assert.equal(
    (await again("agenda", { token: login.session })).families[0].name,
    family.name,
  );
});
test("Las tarjetas navideñas en vivo se envían, listan y solo Admin puede borrarlas", async (t) => {
  const call = memory(t);
  assert.deepEqual((await call("cards")).cards, []);
  await call("send-card", { sender: "", message: "Hola" }, 400);
  await call("send-card", { sender: "Familia Prueba", message: "" }, 400);
  const res = await call("send-card", {
    sender: "Familia Prueba",
    recipient: "Todo Barrio Maquehue",
    message: "¡Feliz Navidad vecinos!",
    theme: "tree",
  });
  assert.equal(res.cards.length, 1);
  assert.equal(res.cards[0].sender, "Familia Prueba");
  assert.equal(res.cards[0].theme, "tree");
  const cardId = res.cards[0].id;
  const moved = await call("move-card", { id: cardId, pos_x: 520, pos_y: 210 });
  assert.equal(moved.cards[0].pos_x, 520);
  assert.equal(moved.cards[0].pos_y, 210);
  await call("delete-card", { id: cardId }, 401);
  const { session: token } = await call("setup", { password: randomUUID() });
  const after = await call("delete-card", { id: cardId, token });
  assert.deepEqual(after.cards, []);
});
