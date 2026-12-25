"use client";
import { useEffect, useState, useRef } from "react";
import {
  Gift,
  Volume2,
  VolumeX,
  LockKeyhole,
  Mail,
  MapPin,
  Star,
  X,
  Check,
  House as Casa,
} from "lucide-react";
import MapBoard, { type Mission, num, sector } from "./Map";
import Admin, { api, type AccountInfo } from "./Admin";
import Cards, { type CardMessage } from "./Cards";
import LiveChat from "./LiveChat";
import { House, Santa } from "./art";
import { createClient } from "../lib/supabase/client";
export default function Page() {
  const [missions, set] = useState<Mission[]>([]),
    [mode, setMode] = useState<"local" | "supabase">("local"),
    [account, setAccount] = useState<AccountInfo>(null),
    [authMode, setAuthMode] = useState<"signin" | "signup">("signin"),
    [authNote, setAuthNote] = useState(""),
    [panel, show] = useState(""),
    [house, pick] = useState(0),
    [team, name] = useState(""),
    [on, sound] = useState(true),
    [fly, animate] = useState(0),
    [busy, wait] = useState(false),
    [error, err] = useState(""),
    [toast, msg] = useState(""),
    [ready, ok] = useState(false),
    [cards, setCards] = useState<CardMessage[]>([]),
    [selectedCard, setSelectedCard] = useState<CardMessage | null>(null),
    [placingCard, setPlacingCard] = useState<CardMessage | null>(null),
    [replyRecipient, setReplyRecipient] = useState("");
  const ding = useRef<HTMLAudioElement>(null),
    counter = useRef(0),
    dialog = useRef<HTMLDialogElement>(null);
  const lit = missions.filter((m) => m.lit && m.house !== fly).length,
    current = missions.find((m) => m.house === house),
    mine = missions.filter((m) => m.mine);
  function open(n: number) {
    if (fly) return;
    pick(n);
    err("");
    setAuthNote("");
    show("home");
  }
  function close() {
    err("");
    setAuthNote("");
    show("");
  }
  async function refresh() {
    const id = ++counter.current;
    try {
      const r = await api("list");
      if (id === counter.current) {
        set(r.missions);
        const nextMode = r.mode === "supabase" ? "supabase" : "local";
        setMode(nextMode);
        if (nextMode === "supabase") {
          setAccount(r.user || null);
          if (r.user?.teamName && !localStorage.rutaName) {
            name(r.user.teamName);
          }
        }
        ok(true);
        err("");
      }
    } catch (e) {
      if (id === counter.current) {
        ok(false);
        err(e instanceof Error ? e.message : "Revisa tu conexión.");
      }
    }
  }
  async function refreshCards() {
    try {
      const r = await api("cards");
      setCards(r.cards || []);
    } catch {
      // Silencioso en carga inicial del mapa; el modal de Tarjetas muestra el detalle si hay error
    }
  }
  useEffect(() => {
    if (!localStorage.rutaDevice) localStorage.rutaDevice = crypto.randomUUID();
    name(localStorage.rutaName || "");
    sound(localStorage.rutaSound !== "off");
    refresh();
    refreshCards();
    const sb = createClient();
    if (sb) {
      const channel = sb
        .channel("missions-and-cards-live")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "missions" },
          () => {
            refresh();
          },
        )
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "cards" },
          () => {
            refreshCards();
          },
        )
        .subscribe();
      const onVis = () => {
        if (!document.hidden) {
          refresh();
          refreshCards();
        }
      };
      document.addEventListener("visibilitychange", onVis);
      function startMovingCard(c: CardMessage) {
    close();
    setPlacingCard(c);
  }
  async function handlePlaceCard([pos_x, pos_y]: [number, number]) {
    if (!placingCard) return;
    const target = placingCard;
    setPlacingCard(null);
    try {
      const r = await api("move-card", { id: target.id, pos_x, pos_y });
      setCards(r.cards || []);
      if (on && ding.current) {
        ding.current.currentTime = 0;
        ding.current.play().catch(() => {});
      }
      msg("📍 ¡Ubicaste la casita de " + target.sender + " en el mapa!");
    } catch (e) {
      msg(e instanceof Error ? e.message : "No se pudo mover la casita.");
    }
  }
  return () => {
        document.removeEventListener("visibilitychange", onVis);
        sb.removeChannel(channel);
      };
    }
    const t = setInterval(() => {
      if (!document.hidden && !dialog.current?.open) {
        refresh();
        refreshCards();
      }
    }, 7000);
    function startMovingCard(c: CardMessage) {
    close();
    setPlacingCard(c);
  }
  async function handlePlaceCard([pos_x, pos_y]: [number, number]) {
    if (!placingCard) return;
    const target = placingCard;
    setPlacingCard(null);
    try {
      const r = await api("move-card", { id: target.id, pos_x, pos_y });
      setCards(r.cards || []);
      if (on && ding.current) {
        ding.current.currentTime = 0;
        ding.current.play().catch(() => {});
      }
      msg("📍 ¡Ubicaste la casita de " + target.sender + " en el mapa!");
    } catch (e) {
      msg(e instanceof Error ? e.message : "No se pudo mover la casita.");
    }
  }
  return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (panel) {
      if (!dialog.current?.open) dialog.current?.showModal();
      dialog.current?.scrollTo(0, 0);
    } else dialog.current?.close();
  }, [panel]);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => msg(""), 3700);
    function startMovingCard(c: CardMessage) {
    close();
    setPlacingCard(c);
  }
  async function handlePlaceCard([pos_x, pos_y]: [number, number]) {
    if (!placingCard) return;
    const target = placingCard;
    setPlacingCard(null);
    try {
      const r = await api("move-card", { id: target.id, pos_x, pos_y });
      setCards(r.cards || []);
      if (on && ding.current) {
        ding.current.currentTime = 0;
        ding.current.play().catch(() => {});
      }
      msg("📍 ¡Ubicaste la casita de " + target.sender + " en el mapa!");
    } catch (e) {
      msg(e instanceof Error ? e.message : "No se pudo mover la casita.");
    }
  }
  return () => clearTimeout(id);
  }, [toast]);
  async function act(action: string) {
    wait(true);
    err("");
    ++counter.current;
    try {
      const r = await api(action, { house, team: team.trim() });
      set(r.missions);
      localStorage.rutaName = team.trim();
      ok(true);
      if (action === "take") show("home");
      else {
        close();
        if (action === "deliver") {
          animate(house);
          if (on && ding.current) {
            ding.current.currentTime = 0;
            ding.current.play().catch(() => {});
          }
          setTimeout(() => {
            animate(0);
            if (r.missions.filter((m: Mission) => m.lit).length === 27)
              show("win");
            else msg("¡Iluminaste la casita " + num(house) + "!");
          }, 1550);
        } else msg("La casita vuelve a estar disponible.");
      }
    } catch (e) {
      await refresh();
      err(e instanceof Error ? e.message : "No se pudo guardar.");
    } finally {
      wait(false);
    }
  }
  async function submitAuth(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const email = String(d.get("email") || "").trim();
    const password = String(d.get("password") || "").trim();
    const teamName = String(d.get("team") || team).trim();
    wait(true);
    err("");
    setAuthNote("");
    try {
      const r = await api(authMode, { email, password, team: teamName });
      if (r.needsConfirmation) {
        setAuthNote(r.message || "Revisa tu correo para confirmar tu cuenta.");
        setAuthMode("signin");
      } else {
        set(r.missions || []);
        setAccount(r.user || null);
        if (teamName) {
          name(teamName);
          localStorage.rutaName = teamName;
        } else if (r.user?.teamName) {
          name(r.user.teamName);
          localStorage.rutaName = r.user.teamName;
        }
        msg("¡Sesión iniciada!");
      }
    } catch (ex) {
      err(ex instanceof Error ? ex.message : "No se pudo iniciar sesión.");
    } finally {
      wait(false);
    }
  }
  const volunteerAuthForm = (
    <form onSubmit={submitAuth}>
      <p>
        {authMode === "signin"
          ? "Inicia sesión con tu cuenta de voluntario para tomar misiones y mantenerlas sincronizadas en tu celular."
          : "Crea tu cuenta de voluntario para participar en Navidad Barrio Maquehue."}
      </p>
      {authMode === "signup" && (
        <label>
          Nombre del trineo
          <input
            name="team"
            required
            defaultValue={team}
            maxLength={40}
            placeholder="Ej. Familia Millar"
          />
        </label>
      )}
      <label>
        Correo electrónico
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="tu@correo.cl"
        />
      </label>
      <label>
        Clave
        <input
          name="password"
          type="password"
          autoComplete={authMode === "signup" ? "new-password" : "current-password"}
          required
          minLength={8}
          maxLength={120}
          placeholder="Mínimo 8 caracteres"
        />
      </label>
      <button className="primary wide" disabled={busy}>
        {authMode === "signin" ? "Entrar con mi cuenta" : "Crear cuenta"}
      </button>
      <button
        type="button"
        className="quiet wide"
        onClick={() => {
          err("");
          setAuthNote("");
          setAuthMode(authMode === "signin" ? "signup" : "signin");
        }}
      >
        {authMode === "signin"
          ? "¿Primera vez? Crear cuenta de voluntario"
          : "Ya tengo cuenta · Iniciar sesión"}
      </button>
      {authNote && <p className="hint">{authNote}</p>}
    </form>
  );
  const teamInput = (
    <label>
      Nombre del trineo
      <input
        readOnly={mine.length > 0}
        required
        value={team}
        maxLength={40}
        placeholder="Ej. Familia Millar"
        onChange={(e) => name(e.target.value)}
      />
    </label>
  );
  function startMovingCard(c: CardMessage) {
    close();
    setPlacingCard(c);
  }
  async function handlePlaceCard([pos_x, pos_y]: [number, number]) {
    if (!placingCard) return;
    const target = placingCard;
    setPlacingCard(null);
    try {
      const r = await api("move-card", { id: target.id, pos_x, pos_y });
      setCards(r.cards || []);
      if (on && ding.current) {
        ding.current.currentTime = 0;
        ding.current.play().catch(() => {});
      }
      msg("📍 ¡Ubicaste la casita de " + target.sender + " en el mapa!");
    } catch (e) {
      msg(e instanceof Error ? e.message : "No se pudo mover la casita.");
    }
  }
  return (
    <>
      <header>
        <div className="brand">
          <div className="avatar">
            <Santa face />
          </div>
          <div>
            <h1>Navidad Barrio Maquehue</h1>
            <div className="city">
              <MapPin /> Padre Las Casas
            </div>
          </div>
        </div>
        <div className="goal">
          <Star fill="#ffdb71" />
          <div>
            <div className="goaltext">
              <strong>{lit} / 27</strong> casitas iluminadas
            </div>
            <div className="track">
              <span style={{ width: (lit / 27) * 100 + "%" }} />
            </div>
          </div>
        </div>
        <div className="controls">
          <button
            title={on ? "Silenciar" : "Activar sonido"}
            aria-label={on ? "Silenciar" : "Activar sonido"}
            onClick={() => {
              localStorage.rutaSound = on ? "off" : "on";
              sound(!on);
            }}
          >
            {on ? <Volume2 /> : <VolumeX />}
          </button>
          <button
            aria-label="Tarjetas de Navidad"
            title="Tarjetas de Navidad en vivo"
            disabled={!!fly}
            onClick={() => {
              setReplyRecipient("");
              show("cards");
            }}
          >
            <Mail />
            <span>{cards.length > 0 ? `Tarjetas (${cards.length})` : "Tarjetas"}</span>
          </button>
          <button
            aria-label="Administración"
            title="Administración"
            disabled={!!fly}
            onClick={() => show("admin")}
          >
            <LockKeyhole />
            <span>Admin</span>
          </button>
          <button
            className="primary"
            aria-label="Mi trineo"
            disabled={!!fly}
            onClick={() => show("team")}
          >
            <Gift />
            <span>Mi trineo</span>
          </button>
        </div>
      </header>
      <MapBoard
        missions={missions}
        cards={cards}
        open={open}
        openCard={(c) => {
          setSelectedCard(c);
          show("card-view");
        }}
        placingCard={placingCard}
        onPlaceCard={handlePlaceCard}
        onCancelPlace={() => setPlacingCard(null)}
        fly={fly}
        focus={0}
      />
      <aside className="goal-meter" aria-label="Meta de 10.000 personas">
        <div className="meter-eyebrow">🎄 Meta Navidad</div>
        <div className="meter-value">
          <strong>{cards.length.toLocaleString("es-CL")}</strong>
          <span>/ 10.000</span>
        </div>
        <div className="meter-label">personas sumadas</div>
        <div className="meter-bar" role="progressbar" aria-valuenow={cards.length} aria-valuemax={10000}>
          <span
            style={{
              width: Math.min(100, Math.max(cards.length > 0 ? 4 : 0, (cards.length / 10000) * 100)) + "%",
            }}
          />
        </div>
        <button
          type="button"
          className="primary meter-btn"
          onClick={() => {
            setReplyRecipient("");
            show("cards");
          }}
        >
          + Sumarme
        </button>
      </aside>
      <LiveChat
        cards={cards}
        defaultSender={team || account?.teamName || ""}
        onSenderChange={(n) => name(n)}
        onCardsUpdated={(list) => setCards(list)}
        onCardSent={() => {
          if (on && ding.current) {
            ding.current.currentTime = 0;
            ding.current.play().catch(() => {});
          }
        }}
        onOpenFullWall={() => {
          setReplyRecipient("");
          show("cards");
        }}
        onMoveCard={startMovingCard}
      />
      <audio preload="auto" ref={ding} src="/campana.wav" />
      {(toast || (!panel && error)) && (
        <div className="toast" role="status">
          {toast || error}
        </div>
      )}
      <dialog
        ref={dialog}
        onCancel={close}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
        aria-label={panel === "admin" ? "Administración" : "Navidad Barrio Maquehue"}
      >
        <div className="content">
          <button className="close" aria-label="Cerrar" onClick={close}>
            <X />
          </button>
          {panel === "admin" && <Admin close={close} refresh={refresh} />}
          {panel === "cards" && (
            <Cards
              defaultSender={team || account?.teamName || ""}
              initialRecipient={replyRecipient}
              isAdmin={account?.role === "admin"}
              onSenderChange={(n) => name(n)}
              onCardsUpdated={(list) => setCards(list)}
              onCardSent={() => {
                if (on && ding.current) {
                  ding.current.currentTime = 0;
                  ding.current.play().catch(() => {});
                }
              }}
              onMoveCard={startMovingCard}
            />
          )}
          {panel === "card-view" && selectedCard && (
            <>
              <div className="eyebrow">
                <Star fill="#ffdb71" /> Casita de Bendición
              </div>
              <div className="bigHouse lit">
                <House n={1} lit taken={false} />
              </div>
              <h2>{selectedCard.sender}</h2>
              <p style={{ color: "#ffdc89", fontWeight: 700 }}>
                Para: {selectedCard.recipient}
              </p>
              <article className="xmas-card">
                <p className="xmas-msg">“{selectedCard.message}”</p>
              </article>
              <button
                className="primary wide"
                onClick={() => {
                  setReplyRecipient(selectedCard.sender);
                  show("cards");
                }}
              >
                <Mail /> Enviar una bendición a {selectedCard.sender}
              </button>
              <button
                className="wide"
                onClick={() => startMovingCard(selectedCard)}
              >
                📍 Mover esta casita en el mapa
              </button>
              <button className="quiet wide" onClick={close}>
                Volver al mapa
              </button>
            </>
          )}
          {panel === "home" && (
            <>
              <div className="eyebrow">
                <MapPin />
                Maquehue {sector(house)}
              </div>
              <div className={"bigHouse " + (current?.lit ? "lit" : "")}>
                <House
                  n={house}
                  lit={!!current?.lit}
                  taken={!!current && !current.lit}
                />
              </div>
              <h2>Casita {num(house)}</h2>
              {!current ? (
                mode === "supabase" && !account ? (
                  volunteerAuthForm
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      act("take");
                    }}
                  >
                    <p>
                      Elige un nombre para tu equipo y reserva esta entrega.
                      Cuando entregues el regalo, vuelve aquí para encender las
                      luces.
                    </p>
                    {teamInput}
                    <button
                      className="primary wide"
                      disabled={busy || !ready || !team.trim()}
                    >
                      <Gift /> Tomar esta misión
                    </button>
                  </form>
                )
              ) : current.lit ? (
                <>
                  <p>¡Regalo entregado! Esta casita ya ilumina Maquehue.</p>
                  <button className="wide" onClick={close}>
                    Volver al mapa
                  </button>
                </>
              ) : current.mine ? (
                <>
                  <p>
                    Tu trineo tiene esta misión. Confirma solo cuando hayas
                    entregado el regalo.
                  </p>
                  <button
                    className="primary wide"
                    disabled={busy}
                    onClick={() => act("deliver")}
                  >
                    <Check /> ¡Entregado!
                  </button>
                  <button
                    className="quiet wide"
                    disabled={busy}
                    onClick={() => act("release")}
                  >
                    Liberar misión
                  </button>
                </>
              ) : (
                <p>Otro trineo ya está a cargo de esta entrega.</p>
              )}
            </>
          )}
          {panel === "team" && (
            <>
              <div className="eyebrow">
                <Gift />
                Mi trineo
              </div>
              <h2>Mis misiones</h2>
              {mode === "supabase" && !account ? (
                volunteerAuthForm
              ) : !mine.length ? (
                <>
                  <p>
                    Toca una casita para tomar una misión. Cada entrega enciende
                    una luz en el mapa.
                  </p>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      localStorage.rutaName = team.trim();
                      close();
                    }}
                  >
                    {teamInput}
                    <button className="primary wide" disabled={!team.trim()}>
                      Guardar y volver
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <h3>{team || localStorage.rutaName || account?.email}</h3>
                  {mine.map((m) => (
                    <button
                      className="task"
                      key={m.house}
                      onClick={() => open(m.house)}
                    >
                      <Casa /> Casita {num(m.house)}
                      <small>{m.lit ? "Iluminada" : "Pendiente"}</small>
                    </button>
                  ))}
                </>
              )}
              {mode === "supabase" && account && (
                <button
                  className="quiet wide"
                  onClick={async () => {
                    await api("signout").catch(() => {});
                    setAccount(null);
                    await refresh();
                    msg("Sesión cerrada.");
                  }}
                >
                  Cerrar sesión ({account.email})
                </button>
              )}
              <p className="hint">
                {mode === "supabase"
                  ? "Tus misiones quedan sincronizadas en tiempo real con tu cuenta. Las direcciones y los teléfonos quedan en Administración."
                  : "Las misiones de tu trineo corresponden a este navegador. Las direcciones y los teléfonos quedan en Administración."}
              </p>
            </>
          )}
          {panel === "win" && (
            <>
              <div className="hero">
                <Santa />
              </div>
              <h2>¡Iluminamos Maquehue!</h2>
              <p>
                27 hogares, 27 regalos. Gracias por compartir la luz de la
                Navidad.
              </p>
              <button className="primary wide" onClick={close}>
                Ver las 27 luces
              </button>
            </>
          )}
          {error && panel !== "admin" && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
        </div>
      </dialog>
    </>
  );
}
