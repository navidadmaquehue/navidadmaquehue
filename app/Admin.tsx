"use client";
import { useEffect, useState, useRef } from "react";
import {
  LockKeyhole,
  Plus,
  MapPin,
  MessageCircle,
  Phone,
  Trash2,
  Pencil,
  Search,
  Users,
  House,
  RotateCcw,
} from "lucide-react";
import { num, sector, type Mission } from "./Map";
import type { CardMessage } from "./Cards";
export type AccountInfo = {
  email: string;
  role: "volunteer" | "admin";
  teamName: string;
} | null;
type Family = {
  name: string;
  address: string;
  phone: string;
  house: number;
  version: string;
};
export async function api(action: string, data: object = {}) {
  const res = await fetch("/api/ruta", {
    method: "POST",
    headers: { "content-type": "application/json", "x-ruta": "1" },
    body: JSON.stringify({ ...data, action, device: localStorage.rutaDevice }),
  });
  const body = (await res
    .json()
    .catch(() => ({ error: "No se pudo conectar. Inténtalo de nuevo." }))) as {
    error?: string;
    mode?: "local" | "supabase";
    configured: boolean;
    isAdmin?: boolean;
    user?: AccountInfo;
    needsConfirmation?: boolean;
    message?: string;
    session: string;
    families: Family[];
    teams: Mission[];
    missions: Mission[];
    cards?: CardMessage[];
  };
  if (!res.ok || body.error)
    throw new Error(body.error || "No se pudo conectar.");
  return body;
}
const clean = (x: string) =>
  x
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const fmt = (x: string) =>
  "+56 " + x.slice(2, 3) + " " + x.slice(3, 7) + " " + x.slice(7);
const empty = { name: "", phone: "", address: "", version: "", house: 0 };
export default function Admin({
  close,
  refresh,
}: {
  close: () => void;
  refresh: () => void;
}) {
  const [page, setPage] = useState("loading"),
    [cloud, setCloud] = useState(false),
    [families, setFamilies] = useState<Family[]>([]),
    [teams, setTeams] = useState<Mission[]>([]),
    [error, err] = useState(""),
    [busy, wait] = useState(false),
    [q, search] = useState(""),
    [area, filter] = useState(0),
    [orig, setOrig] = useState(0),
    [record, edit] = useState(empty),
    [zone, setZone] = useState(1),
    token = useRef(""),
    cloudRef = useRef(false),
    [confirm, ask] = useState(""),
    [tab, setTab] = useState("families");
  const go = (p: string) => {
    setPage(p);
    err("");
    ask("");
  };
  useEffect(() => {
    api("check")
      .then(async (r) => {
        const isCloud = r.mode === "supabase";
        cloudRef.current = isCloud;
        setCloud(isCloud);
        if (isCloud && r.isAdmin) {
          token.current = "cookie";
          await read();
          return;
        }
        go(r.configured ? "login" : "setup");
      })
      .catch((e) => err(e.message));
    return () => {
      if (token.current && !cloudRef.current)
        api("lock", { token: token.current }).catch(() => {});
    };
  }, []);
  useEffect(() => {
    if (!token.current || cloud) return;
    const t = setTimeout(close, 895000);
    return () => clearTimeout(t);
  }, [!!token.current, cloud]);
  async function run(fn: () => Promise<void>) {
    if (busy) return;
    wait(true);
    err("");
    try {
      await fn();
    } catch (e) {
      err(e instanceof Error ? e.message : "Inténtalo de nuevo.");
    } finally {
      wait(false);
    }
  }
  async function read(action = "agenda", values: object = {}) {
    const r = await api(action, { token: token.current, ...values });
    setFamilies(r.families);
    setTeams(r.teams);
    go("agenda");
    search("");
    filter(0);
    refresh();
  }
  const houses = Array.from({ length: 27 }, (_, i) => i + 1),
    free = (z: number, old = 0) =>
      houses.filter(
        (n) =>
          sector(n) === z &&
          (n === old || !families.some((f) => f.house === n)),
      );
  function form(f?: Family) {
    const n = f?.house || free(area || 1)[0] || free(2)[0] || free(1)[0];
    setOrig(f?.house || 0);
    edit(f || { ...empty, house: n });
    setZone(sector(n));
    go("form");
  }
  const shown = families.filter(
    (f) =>
      (!area || sector(f.house) === area) &&
      clean(
        [f.name, f.address, f.phone, fmt(f.phone), num(f.house)].join(" "),
      ).includes(clean(q.trim())),
  );
  const available = free(zone, orig);
  return (
    <>
      <div className="eyebrow">
        <LockKeyhole /> Administración
      </div>
      {page === "loading" && <p>Abriendo la agenda…</p>}
      {(page === "setup" || page === "login") && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const d = new FormData(e.currentTarget);
            const email = String(d.get("email") || "").trim();
            const password = String(d.get("password") || "").trim();
            if (
              page === "setup" &&
              password !== String(d.get("confirm")).trim()
            )
              return err("Las claves deben coincidir.");
            run(async () => {
              const r = await api(page, cloud ? { email, password } : { password });
              token.current = r.session;
              await read();
            });
          }}
        >
          <h2>
            {page === "setup"
              ? "Crea tu clave de administración"
              : "Agenda de familias"}
          </h2>
          <p>
            {cloud
              ? "Ingresa con tu cuenta de administrador de Navidad Barrio Maquehue para consultar los contactos y las direcciones."
              : page === "setup"
                ? "Crea una clave para la agenda de este equipo. No necesitas un usuario. Guarda la clave porque no hay recuperación automática."
                : "Ingresa tu clave para consultar los contactos y las direcciones."}
          </p>
          {cloud && (
            <label>
              Correo de administrador
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="admin@ejemplo.cl"
              />
            </label>
          )}
          <label>
            Clave de administración
            <input
              name="password"
              type="password"
              autoComplete={
                page === "setup" ? "new-password" : "current-password"
              }
              required
              minLength={cloud ? 8 : 10}
              maxLength={120}
              placeholder={cloud ? "Tu clave de acceso" : "Mínimo 10 caracteres"}
            />
          </label>
          {page === "setup" && (
            <label>
              Repetir clave
              <input
                name="confirm"
                type="password"
                autoComplete="new-password"
                required
                minLength={10}
              />
            </label>
          )}
          <button className="primary wide" disabled={busy}>
            {page === "setup" ? "Crear clave y abrir agenda" : "Abrir agenda"}
          </button>
        </form>
      )}
      {page === "agenda" && (
        <>
          <h2>Agenda de familias</h2>
          <div className="row">
            <span>{families.length} de 27 familias registradas</span>
            <button
              className="quiet"
              onClick={() => {
                if (cloud) {
                  api("lock")
                    .catch(() => {})
                    .finally(() => {
                      refresh();
                      close();
                    });
                } else {
                  close();
                }
              }}
            >
              {cloud ? "Cerrar sesión" : "Bloquear"}
            </button>
          </div>
          <div className="tabs">
            <button
              aria-pressed={tab === "families"}
              onClick={() => setTab("families")}
            >
              <Users /> Familias
            </button>
            <button
              aria-pressed={tab === "missions"}
              onClick={() => setTab("missions")}
            >
              <House /> Misiones
            </button>
          </div>
          {tab === "families" ? (
            <>
              <button
                className="primary wide"
                disabled={families.length === 27}
                onClick={() => form()}
              >
                <Plus /> Agregar familia
              </button>
              {!!families.length && (
                <>
                  <div className="search">
                    <Search />
                    <input
                      type="search"
                      placeholder="Buscar familia, teléfono o dirección"
                      value={q}
                      onChange={(e) => search(e.target.value)}
                    />
                  </div>
                  <div className="filters">
                    {[0, 1, 2].map((a) => (
                      <button
                        key={a}
                        aria-pressed={area === a}
                        onClick={() => filter(a)}
                      >
                        {a ? "Maquehue " + a : "Todas"}
                      </button>
                    ))}
                  </div>
                </>
              )}
              {!shown.length && (
                <p>
                  {families.length
                    ? "No encontramos coincidencias."
                    : "Agrega la primera familia para asociar su dirección y teléfono a una casita."}
                </p>
              )}
              {shown.map((f) => (
                <article key={f.house}>
                  <div className="row">
                    <small>
                      Maquehue {sector(f.house)} · Casita {num(f.house)}
                    </small>
                    <button className="quiet" onClick={() => form(f)}>
                      <Pencil /> Editar
                    </button>
                  </div>
                  <h3>{f.name}</h3>
                  <a
                    className="address"
                    target="_blank"
                    rel="noreferrer"
                    href={
                      "https://www.google.com/maps/search/?api=1&query=" +
                      encodeURIComponent(f.address + ", Padre Las Casas, Chile")
                    }
                  >
                    <MapPin />
                    {f.address}
                  </a>
                  <p>{fmt(f.phone)}</p>
                  <div className="actions">
                    <a
                      target="_blank"
                      rel="noreferrer"
                      className="wa"
                      href={"https://wa.me/" + f.phone}
                    >
                      <MessageCircle /> WhatsApp
                    </a>
                    <a href={"tel:+" + f.phone}>
                      <Phone /> Llamar
                    </a>
                  </div>
                </article>
              ))}
              <p className="hint">
                Para llamar por WhatsApp, abre el chat y toca el teléfono.
                «Llamar» usa la línea telefónica.
              </p>
            </>
          ) : (
            <>
              {!teams.length && <p>Aún no hay misiones tomadas.</p>}
              {teams.map((t) => (
                <article key={t.house}>
                  <small>
                    Casita {num(t.house)} · {t.lit ? "Entregada" : "Asignada"}
                  </small>
                  <h3>{t.team}</h3>
                  <p>
                    {families.find((f) => f.house === t.house)?.name ||
                      "Sin familia registrada"}
                  </p>
                  {confirm === String(t.house) ? (
                    <>
                      <p>
                        Se eliminará la asignación y la casita quedará apagada.
                        Se conservará la ficha familiar.
                      </p>
                      <div className="actions">
                        <button onClick={() => ask("")}>Cancelar</button>
                        <button
                          className="danger"
                          disabled={busy}
                          onClick={() =>
                            run(() =>
                              read("reset", { house: t.house, stamp: t.stamp }),
                            )
                          }
                        >
                          Confirmar
                        </button>
                      </div>
                    </>
                  ) : (
                    <button onClick={() => ask(String(t.house))}>
                      <RotateCcw /> Liberar casita
                    </button>
                  )}
                </article>
              ))}
            </>
          )}
          <p className="hint">
            La agenda se bloquea al cerrar esta vista o después de 15 minutos.
          </p>
        </>
      )}
      {page === "form" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            let phone = record.phone.replace(/[\s()+.-]/g, "");
            if (phone.length === 9) phone = "56" + phone;
            if (!/^56[2-9]\d{8}$/.test(phone))
              return err(
                "Usa un número chileno de nueve dígitos, con o sin +56.",
              );
            run(() => read("save", { ...record, phone, original: orig }));
          }}
        >
          <h2>{orig ? "Editar familia" : "Agregar familia"}</h2>
          <label>
            Nombre de la familia o contacto
            <input
              autoComplete="off"
              value={record.name}
              placeholder="Familia González"
              required
              maxLength={80}
              onChange={(e) => edit({ ...record, name: e.target.value })}
            />
          </label>
          <div className="fields">
            <label>
              Sector
              <select
                value={zone}
                onChange={(e) => {
                  const z = +e.target.value;
                  setZone(z);
                  edit({ ...record, house: free(z, orig)[0] || 0 });
                }}
              >
                {[1, 2].map((z) => (
                  <option key={z} value={z}>
                    Maquehue {z}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Casita
              <select
                required
                value={record.house || ""}
                onChange={(e) => edit({ ...record, house: +e.target.value })}
              >
                {!available.length && <option value="">Sector lleno</option>}
                {available.map((n) => (
                  <option key={n} value={n}>
                    N.º {num(n)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Dirección en Padre Las Casas
            <input
              autoComplete="off"
              placeholder="Calle, número, villa o referencia"
              required
              maxLength={200}
              value={record.address}
              onChange={(e) => edit({ ...record, address: e.target.value })}
            />
          </label>
          <label>
            Teléfono / WhatsApp
            <input
              type="tel"
              autoComplete="off"
              placeholder="+56 9 XXXX XXXX"
              required
              maxLength={24}
              value={record.phone}
              onChange={(e) => edit({ ...record, phone: e.target.value })}
            />
          </label>
          <p className="hint">
            La dirección solo se ve en la agenda. El mapa muestra posiciones de
            ejemplo.
          </p>
          {teams.find((t) => t.house === record.house) && (
            <p>Esta casita ya tiene una misión asignada o entregada.</p>
          )}
          <div className="actions">
            <button type="button" onClick={() => go("agenda")}>
              Cancelar
            </button>
            <button className="primary" disabled={busy || !record.house}>
              Guardar familia
            </button>
          </div>
          {orig > 0 &&
            (confirm === "remove" ? (
              <article>
                <p>
                  ¿Eliminar el contacto y la dirección? El estado de la misión
                  se conservará.
                </p>
                <div className="actions">
                  <button type="button" onClick={() => ask("")}>
                    Cancelar
                  </button>
                  <button
                    type="button"
                    className="danger"
                    disabled={busy}
                    onClick={() =>
                      run(() =>
                        read("remove", {
                          house: orig,
                          version: record.version,
                        }),
                      )
                    }
                  >
                    Sí, eliminar
                  </button>
                </div>
              </article>
            ) : (
              <button
                type="button"
                className="quiet delete"
                onClick={() => ask("remove")}
              >
                <Trash2 /> Eliminar familia
              </button>
            ))}
        </form>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
