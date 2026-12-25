import type { DatabaseSync } from "node:sqlite";
import { scrypt, timingSafeEqual, randomUUID, createHash } from "node:crypto";
import { promisify } from "node:util";
const derive = promisify(scrypt);
const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");
const reply = (body: object, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const fail = (error: string, s = 400) => reply({ error }, s);

async function hash(p: string, salt: string) {
  return (await derive(p, salt, 64)) as Buffer;
}
export async function handle(req: Request, db: DatabaseSync) {
  const host = req.headers.get("host") || "";
  const origin = req.headers.get("origin");
  if (
    !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host) ||
    (origin && origin !== "http://" + host && origin !== "https://" + host)
  )
    return fail("Esta edición se ejecuta solo en tu equipo.", 403);
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    req.headers.get("sec-fetch-site") === "cross-site" ||
    req.headers.get("x-ruta") !== "1"
  )
    return fail("Solicitud no válida.", 403);
  const b = (await req.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!b) return fail("Datos incompletos.");
  const str = (key: string) =>
    typeof b[key] === "string" ? (b[key] as string).trim() : "";
  const act = str("action"),
    h = Number(b.house),
    now = Date.now(),
    token = str("token") ? digest(str("token")) : "",
    device = str("device");
  if (!/^[a-f0-9-]{36}$/.test(device)) return fail("Vuelve a cargar el mapa.");
  const owner = digest(device);
  const sql = (s: string, ...args: (number | string)[]) => {
    const stmt = db.prepare(s);
    return {
      run: () => stmt.run(...args),
      first: <T = unknown>() => stmt.get(...args) as T | undefined,
      all: () => stmt.all(...args),
    };
  };
  const valid = Number.isInteger(h) && h > 0 && h <= 27;
  const state = async () =>
    reply({
      missions: sql(
        "SELECT house,lit,stamp,(owner = ?) AS mine FROM missions ORDER BY stamp",
        owner,
      ).all(),
    });
  const cardList = () =>
    reply({
      cards: sql(
        "SELECT id, sender, recipient, message, theme, stamp, pos_x, pos_y FROM cards ORDER BY stamp DESC LIMIT 100",
      ).all(),
    });
  if (act === "cards") return cardList();
  if (act === "send-card") {
    const sender = str("sender");
    const recipient = str("recipient") || "Todo Barrio Maquehue";
    const message = str("message");
    const theme = ["star", "tree", "gift", "sleigh"].includes(str("theme"))
      ? str("theme")
      : "star";
    const px = Number.isInteger(Number(b.pos_x)) && Number(b.pos_x) >= 340 && Number(b.pos_x) <= 860 ? Number(b.pos_x) : null;
    const py = Number.isInteger(Number(b.pos_y)) && Number(b.pos_y) >= 20 && Number(b.pos_y) <= 430 ? Number(b.pos_y) : null;
    if (!sender || sender.length > 50)
      return fail("Escribe tu nombre o el de tu familia (máx. 50 caracteres).");
    if (recipient.length > 50)
      return fail("El destinatario debe tener máximo 50 caracteres.");
    if (!message || message.length > 280)
      return fail("Escribe un mensaje navideño (máx. 280 caracteres).");
    if (px !== null && py !== null) {
      sql(
        "INSERT INTO cards (id, sender, recipient, message, theme, stamp, pos_x, pos_y) VALUES (?,?,?,?,?,?,?,?)",
        randomUUID(),
        sender,
        recipient,
        message,
        theme,
        now,
        px,
        py,
      ).run();
    } else {
      sql(
        "INSERT INTO cards (id, sender, recipient, message, theme, stamp) VALUES (?,?,?,?,?,?)",
        randomUUID(),
        sender,
        recipient,
        message,
        theme,
        now,
      ).run();
    }
    return cardList();
  }
  if (act === "move-card") {
    const id = str("id");
    const px = Math.round(Number(b.pos_x));
    const py = Math.round(Number(b.pos_y));
    if (!id) return fail("Tarjeta no encontrada.");
    if (!Number.isFinite(px) || !Number.isFinite(py) || px < 340 || px > 860 || py < 20 || py > 430)
      return fail("Elige una ubicación dentro del mapa de Padre Las Casas.");
    const changed = sql("UPDATE cards SET pos_x=?, pos_y=? WHERE id=?", px, py, id).run();
    if (!changed.changes) return fail("No se encontró esa casita.", 404);
    return cardList();
  }
  if (act === "list") return state();
  if (act === "take" || act === "release" || act === "deliver") {
    if (!valid) return fail("Selecciona una casita.");
    const team = str("team");
    if (!team || team.length > 40) return fail("Escribe el nombre del trineo.");
    const result = (
      act === "take"
        ? sql(
            "INSERT OR IGNORE INTO missions (house,team,owner,stamp) VALUES (?,?,?,?)",
            h,
            team,
            owner,
            now,
          )
        : act === "deliver"
          ? sql(
              "UPDATE missions SET lit=1,stamp=? WHERE house=? AND owner=? AND lit=0",
              now,
              h,
              owner,
            )
          : sql(
              "DELETE FROM missions WHERE house=? AND owner=? AND lit=0",
              h,
              owner,
            )
    ).run();
    if (!result.changes)
      return fail("Esta misión ya cambió. Revisa el mapa.", 409);
    return state();
  }
  const admin = sql("SELECT * FROM admin WHERE id=1").first<{
    salt: string;
    pass: string;
    until: number;
    tries: number;
  }>();
  if (act === "check") return reply({ configured: !!admin });
  if (act === "login" || act === "setup") {
    if ((act === "setup") === !!admin)
      return fail("Vuelve a abrir Administración.", 409);
    const pass = str("password");
    if (pass.length < 10 || pass.length > 120)
      return fail("Usa una clave de 10 a 120 caracteres.");
    if (admin) {
      if (admin.until > now && admin.tries >= 5)
        return fail("Espera 5 minutos antes de volver a intentar.", 429);
      const update = sql(
        "UPDATE admin SET tries=CASE WHEN until>? THEN tries+1 ELSE 1 END, until=CASE WHEN until>? THEN until ELSE ? END WHERE id=1 AND (until<=? OR tries<5)",
        now,
        now,
        now + 300000,
        now,
      ).run();
      if (!update.changes)
        return fail("Espera 5 minutos antes de volver a intentar.", 429);
      if (
        !timingSafeEqual(
          await hash(pass, admin.salt),
          Buffer.from(admin.pass, "hex"),
        )
      )
        return fail("La clave no coincide.", 403);
      sql("UPDATE admin SET tries=0,until=0 WHERE id=1").run();
    } else {
      const salt = randomUUID();
      const made = sql(
        "INSERT OR IGNORE INTO admin(id,salt,pass) VALUES(1,?,?)",
        salt,
        (await hash(pass, salt)).toString("hex"),
      ).run();
      if (!made.changes) return fail("La agenda ya tiene una clave.", 409);
    }
    const session = randomUUID() + randomUUID();
    sql("DELETE FROM sessions WHERE expiry<=?", now).run();
    sql(
      "INSERT INTO sessions VALUES(?,?)",
      digest(session),
      now + 900000,
    ).run();
    return reply({ session });
  }
  if (
    !admin ||
    !token ||
    !sql(
      "SELECT 1 FROM sessions WHERE token=? AND expiry>?",
      token,
      now,
    ).first()
  )
    return fail("Vuelve a ingresar tu clave de administración.", 401);
  if (act === "lock") {
    sql("DELETE FROM sessions WHERE token=?", token).run();
    return reply({ ok: true });
  }
  if (act === "delete-card") {
    const id = str("id");
    if (!id) return fail("Tarjeta no encontrada.");
    sql("DELETE FROM cards WHERE id=?", id).run();
    return cardList();
  }
  if (act === "save" || act === "remove" || act === "reset") {
    if (!valid) return fail("Selecciona una casita.");
    let change;
    if (act === "reset")
      change = sql(
        "DELETE FROM missions WHERE house=? AND stamp=?",
        h,
        Number(b.stamp),
      );
    else if (act === "remove")
      change = sql(
        "DELETE FROM families WHERE house=? AND version=?",
        h,
        str("version"),
      );
    else {
      const name = str("name"),
        phone = str("phone"),
        addr = str("address"),
        prev = Number(b.original);
      if (
        !name ||
        name.length > 80 ||
        !addr ||
        addr.length > 200 ||
        !/^56[2-9]\d{8}$/.test(phone)
      )
        return fail("Revisa el nombre, la dirección y el teléfono chileno.");
      const v = randomUUID();
      if (
        str("version") &&
        prev !== h &&
        sql("SELECT 1 FROM missions WHERE house=? OR house=?", prev, h).first()
      )
        return fail("Libera las misiones antes de cambiar de casita.", 409);
      change = str("version")
        ? sql(
            "UPDATE OR IGNORE families SET house=?, name=?,address=?,phone=?,version=? WHERE house=? AND version=?",
            h,
            name,
            addr,
            phone,
            v,
            prev,
            str("version"),
          )
        : sql(
            "INSERT OR IGNORE INTO families VALUES(?,?,?,?,?)",
            h,
            name,
            addr,
            phone,
            v,
          );
    }
    if (!change.run().changes)
      return fail(
        "La casita está ocupada o se modificó. Actualiza la agenda.",
        409,
      );
  } else if (act !== "agenda") return fail("Acción no disponible.");
  return reply({
    families: sql("SELECT * FROM families ORDER BY house").all(),
    teams: sql("SELECT house,team,lit,stamp FROM missions").all(),
  });
}
