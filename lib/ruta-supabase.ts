import { randomUUID } from "node:crypto";
import { createServerSupabase } from "./supabase/server";

const reply = (body: object, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const fail = (error: string, status = 400) => reply({ error }, status);

type ProfileRow = {
  id: string;
  role: "volunteer" | "admin";
  team_name: string;
};

type MissionRow = {
  house: number;
  team: string;
  owner_id: string;
  lit: boolean;
  stamp: number;
};

type FamilyRow = {
  house: number;
  name: string;
  address: string;
  phone: string;
  version: string;
};

type CardRow = {
  id: string;
  sender: string;
  recipient: string;
  message: string;
  theme: "star" | "tree" | "gift" | "sleigh";
  stamp: number;
  pos_x?: number | null;
  pos_y?: number | null;
};

export async function handleSupabase(req: Request) {
  const host = req.headers.get("host") || "";
  const origin = req.headers.get("origin");
  if (
    origin &&
    origin !== "http://" + host &&
    origin !== "https://" + host
  ) {
    return fail("Origen no permitido.", 403);
  }
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    req.headers.get("sec-fetch-site") === "cross-site" ||
    req.headers.get("x-ruta") !== "1"
  ) {
    return fail("Solicitud no válida.", 403);
  }

  const b = (await req.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!b) return fail("Datos incompletos.");

  const str = (key: string) =>
    typeof b[key] === "string" ? (b[key] as string).trim() : "";
  const act = str("action");
  const h = Number(b.house);
  const now = Date.now();
  const validHouse = Number.isInteger(h) && h > 0 && h <= 27;

  const supabase = await createServerSupabase();

  const getCurrentAccount = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;
    const { data: profile } = await supabase
      .from("profiles")
      .select("id, role, team_name")
      .eq("id", user.id)
      .maybeSingle<ProfileRow>();
    return {
      id: user.id,
      email: user.email || "",
      role: (profile?.role || "volunteer") as "volunteer" | "admin",
      teamName: profile?.team_name || "",
    };
  };

  const listState = async () => {
    const account = await getCurrentAccount();
    const { data, error } = await supabase
      .from("missions")
      .select("house, lit, stamp, owner_id")
      .order("stamp", { ascending: true });

    if (error)
      return fail(
        `No se pudo cargar el mapa (${error.message || "error de conexión"}).`,
        500,
      );

    const missions = ((data || []) as Pick<
      MissionRow,
      "house" | "lit" | "stamp" | "owner_id"
    >[]).map((m) => ({
      house: m.house,
      lit: m.lit ? 1 : 0,
      stamp: Number(m.stamp),
      mine: account && m.owner_id === account.id ? 1 : 0,
    }));

    return reply({
      mode: "supabase",
      missions,
      user: account
        ? {
            email: account.email,
            role: account.role,
            teamName: account.teamName,
          }
        : null,
    });
  };

  const listCards = async () => {
    let { data, error } = await supabase
      .from("cards")
      .select("id, sender, recipient, message, theme, stamp, pos_x, pos_y")
      .order("stamp", { ascending: false })
      .limit(100);
    // Respaldo automático si aún no se ha ejecutado 003_card_position.sql en Supabase
    if (error && /pos_x|pos_y|column/i.test(error.message || "")) {
      const fallback = await supabase
        .from("cards")
        .select("id, sender, recipient, message, theme, stamp")
        .order("stamp", { ascending: false })
        .limit(100);
      data = fallback.data as typeof data;
      error = fallback.error;
    }
    if (error)
      return fail(
        `No se pudieron cargar las tarjetas navideñas (${error.message || "error de conexión"}).`,
        500,
      );
    return reply({
      mode: "supabase",
      cards: ((data || []) as CardRow[]).map((c) => ({
        ...c,
        stamp: Number(c.stamp),
        pos_x: c.pos_x ?? null,
        pos_y: c.pos_y ?? null,
      })),
    });
  };

  // -------------------- TARJETAS Y CHAT NAVIDEÑO EN VIVO --------------------
  if (act === "cards") return listCards();

  if (act === "send-card") {
    const sender = str("sender");
    const recipient = str("recipient") || "Todo Barrio Maquehue";
    const message = str("message");
    const theme = ["star", "tree", "gift", "sleigh"].includes(str("theme"))
      ? str("theme")
      : "star";

    if (!sender || sender.length > 50)
      return fail("Escribe tu nombre o el de tu familia (máx. 50 caracteres).");
    if (recipient.length > 50)
      return fail("El destinatario debe tener máximo 50 caracteres.");
    if (!message || message.length > 280)
      return fail("Escribe un mensaje navideño (máx. 280 caracteres).");

    const { error } = await supabase.from("cards").insert({
      sender,
      recipient,
      message,
      theme,
      stamp: now,
    });
    if (error)
      return fail(
        `No se pudo enviar la tarjeta (${error.message || "intenta de nuevo"}).`,
        500,
      );
    return listCards();
  }

  if (act === "move-card") {
    const id = str("id");
    const px = Math.round(Number(b.pos_x));
    const py = Math.round(Number(b.pos_y));
    if (!id) return fail("Tarjeta no encontrada.");
    if (
      !Number.isFinite(px) ||
      !Number.isFinite(py) ||
      px < 340 ||
      px > 860 ||
      py < 20 ||
      py > 430
    ) {
      return fail("Elige una ubicación dentro del mapa de Padre Las Casas.");
    }
    const { error } = await supabase
      .from("cards")
      .update({ pos_x: px, pos_y: py })
      .eq("id", id);
    if (error)
      return fail(
        `No se pudo mover la casita (${error.message || "ejecuta 003_card_position.sql en Supabase"}).`,
        500,
      );
    return listCards();
  }

  // -------------------- MAPA PÚBLICO --------------------
  if (act === "list") return listState();

  // -------------------- AUTENTICACIÓN VOLUNTARIOS / ADMIN --------------------
  if (act === "signup") {
    const email = str("email").toLowerCase();
    const password = str("password");
    const teamName = str("team");
    if (!email || !email.includes("@"))
      return fail("Ingresa un correo válido.");
    if (password.length < 8 || password.length > 120)
      return fail("Usa una clave de 8 a 120 caracteres.");
    if (teamName.length > 40)
      return fail("El nombre del trineo debe tener máximo 40 caracteres.");

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { team_name: teamName } },
    });
    if (error) return fail(error.message || "No se pudo crear la cuenta.", 400);
    if (!data.session) {
      return reply({
        mode: "supabase",
        needsConfirmation: true,
        message: "Revisa tu correo para confirmar tu cuenta y luego inicia sesión.",
      });
    }
    return listState();
  }

  if (act === "signin") {
    const email = str("email").toLowerCase();
    const password = str("password");
    if (!email || !password) return fail("Ingresa tu correo y clave.");
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) return fail("Correo o clave incorrectos.", 403);
    return listState();
  }

  if (act === "signout" || act === "lock") {
    await supabase.auth.signOut();
    return reply({ ok: true, mode: "supabase" });
  }

  // -------------------- MISIONES (VOLUNTARIOS AUTENTICADOS) --------------------
  if (act === "take" || act === "release" || act === "deliver") {
    const account = await getCurrentAccount();
    if (!account) {
      return fail("Inicia sesión en Mi trineo para tomar o actualizar misiones.", 401);
    }
    if (!validHouse) return fail("Selecciona una casita.");

    const team = str("team") || account.teamName;
    if (!team || team.length > 40)
      return fail("Escribe el nombre del trineo.");

    if (team !== account.teamName) {
      await supabase
        .from("profiles")
        .update({ team_name: team })
        .eq("id", account.id);
    }

    if (act === "take") {
      const { error } = await supabase.from("missions").insert({
        house: h,
        team,
        owner_id: account.id,
        lit: false,
        stamp: now,
      });
      if (error) {
        return fail("Esta misión ya cambió. Revisa el mapa.", 409);
      }
      return listState();
    }

    if (act === "deliver") {
      const { data, error } = await supabase
        .from("missions")
        .update({ lit: true, stamp: now, updated_at: new Date().toISOString() })
        .eq("house", h)
        .eq("owner_id", account.id)
        .eq("lit", false)
        .select("house");
      if (error || !data?.length) {
        return fail("Esta misión ya cambió. Revisa el mapa.", 409);
      }
      return listState();
    }

    // release
    const { data, error } = await supabase
      .from("missions")
      .delete()
      .eq("house", h)
      .eq("owner_id", account.id)
      .eq("lit", false)
      .select("house");
    if (error || !data?.length) {
      return fail("Esta misión ya cambió. Revisa el mapa.", 409);
    }
    return listState();
  }

  // -------------------- ADMINISTRACIÓN (SOLO ROLE = 'admin') --------------------
  if (act === "check") {
    const account = await getCurrentAccount();
    return reply({
      configured: true,
      mode: "supabase",
      isAdmin: account?.role === "admin",
      user: account
        ? {
            email: account.email,
            role: account.role,
            teamName: account.teamName,
          }
        : null,
    });
  }

  if (act === "login") {
    const email = str("email").toLowerCase();
    const password = str("password");
    if (!email || !password)
      return fail("Ingresa tu correo y clave de administración.");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) return fail("La clave o el correo no coinciden.", 403);

    const account = await getCurrentAccount();
    if (!account || account.role !== "admin") {
      return fail("Esta cuenta no tiene permisos de administración.", 403);
    }
    return reply({ session: "cookie", mode: "supabase" });
  }

  // A partir de aquí, solo administradores autenticados
  const adminAccount = await getCurrentAccount();
  if (!adminAccount || adminAccount.role !== "admin") {
    return fail("Vuelve a ingresar con una cuenta de administración.", 401);
  }

  if (act === "delete-card") {
    const id = str("id");
    if (!id) return fail("Tarjeta no encontrada.");
    const { error } = await supabase.from("cards").delete().eq("id", id);
    if (error) return fail("No se pudo eliminar la tarjeta.", 500);
    return listCards();
  }

  if (act === "save" || act === "remove" || act === "reset") {
    if (!validHouse) return fail("Selecciona una casita.");

    if (act === "reset") {
      const { data, error } = await supabase
        .from("missions")
        .delete()
        .eq("house", h)
        .eq("stamp", Number(b.stamp))
        .select("house");
      if (error || !data?.length) {
        return fail(
          "La casita está ocupada o se modificó. Actualiza la agenda.",
          409,
        );
      }
    } else if (act === "remove") {
      const { data, error } = await supabase
        .from("families")
        .delete()
        .eq("house", h)
        .eq("version", str("version"))
        .select("house");
      if (error || !data?.length) {
        return fail(
          "La casita está ocupada o se modificó. Actualiza la agenda.",
          409,
        );
      }
    } else {
      const name = str("name");
      const phone = str("phone");
      const addr = str("address");
      const prev = Number(b.original);
      const version = str("version");

      if (
        !name ||
        name.length > 80 ||
        !addr ||
        addr.length > 200 ||
        !/^56[2-9]\d{8}$/.test(phone)
      ) {
        return fail("Revisa el nombre, la dirección y el teléfono chileno.");
      }

      const nextVersion = randomUUID();
      if (version && prev !== h) {
        const { data: conflict } = await supabase
          .from("missions")
          .select("house")
          .in("house", [prev, h]);
        if (conflict && conflict.length > 0) {
          return fail("Libera las misiones antes de cambiar de casita.", 409);
        }
      }

      if (version) {
        const { data, error } = await supabase
          .from("families")
          .update({
            house: h,
            name,
            address: addr,
            phone,
            version: nextVersion,
            updated_at: new Date().toISOString(),
          })
          .eq("house", prev)
          .eq("version", version)
          .select("house");
        if (error || !data?.length) {
          return fail(
            "La casita está ocupada o se modificó. Actualiza la agenda.",
            409,
          );
        }
      } else {
        const { error } = await supabase.from("families").insert({
          house: h,
          name,
          address: addr,
          phone,
          version: nextVersion,
        });
        if (error) {
          return fail(
            "La casita está ocupada o se modificó. Actualiza la agenda.",
            409,
          );
        }
      }
    }
  } else if (act !== "agenda") {
    return fail("Acción no disponible.");
  }

  const [{ data: families, error: famErr }, { data: teams, error: teamErr }] =
    await Promise.all([
      supabase
        .from("families")
        .select("house, name, address, phone, version")
        .order("house", { ascending: true }),
      supabase
        .from("missions")
        .select("house, team, lit, stamp")
        .order("stamp", { ascending: true }),
    ]);

  if (famErr || teamErr) {
    return fail("No se pudo cargar la agenda.", 500);
  }

  return reply({
    mode: "supabase",
    families: (families || []) as FamilyRow[],
    teams: ((teams || []) as Pick<MissionRow, "house" | "team" | "lit" | "stamp">[]).map(
      (t) => ({
        house: t.house,
        team: t.team,
        lit: t.lit ? 1 : 0,
        stamp: Number(t.stamp),
      }),
    ),
  });
}
