"use client";
import { useEffect, useRef, useState } from "react";
import {
  Mail,
  Send,
  Reply,
  MessageCircle,
  Trash2,
  Sparkles,
  Users,
} from "lucide-react";
import { api } from "./Admin";
import { createClient } from "../lib/supabase/client";

export type CardMessage = {
  id: string;
  sender: string;
  recipient: string;
  message: string;
  theme: "star" | "tree" | "gift" | "sleigh";
  stamp: number;
  pos_x?: number | null;
  pos_y?: number | null;
};

const THEMES: { id: CardMessage["theme"]; icon: string; label: string }[] = [
  { id: "star", icon: "⭐", label: "Estrella" },
  { id: "tree", icon: "🎄", label: "Árbol" },
  { id: "gift", icon: "🎁", label: "Regalo" },
  { id: "sleigh", icon: "🛷", label: "Trineo" },
];

const ALL_LABEL = "Todo Barrio Maquehue";

const BLESSING_PRESETS = [
  {
    label: "🙏 Bendición y Año Nuevo",
    text: "¡Feliz Navidad! Que Dios bendiga grandemente a su familia con mucha felicidad, salud, paz y un Nuevo Año lleno de bendiciones.",
  },
  {
    label: "🎄 Luz y Alegría",
    text: "Les enviamos un abrazo navideño lleno de cariño. Que la luz de esta Navidad ilumine su hogar y el nuevo año llegue colmado de alegrías.",
  },
  {
    label: "❤️ Amor en Familia",
    text: "Deseamos de todo corazón mucha felicidad, unión familiar y un próspero Año Nuevo lleno de paz y bendiciones para ustedes.",
  },
];

function formatStamp(stamp: number) {
  try {
    return new Date(stamp).toLocaleString("es-CL", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export default function Cards({
  defaultSender,
  initialRecipient,
  isAdmin,
  onSenderChange,
  onCardsUpdated,
  onCardSent,
  onMoveCard,
}: {
  defaultSender: string;
  initialRecipient?: string;
  isAdmin: boolean;
  onSenderChange: (name: string) => void;
  onCardsUpdated: (cards: CardMessage[]) => void;
  onCardSent?: () => void;
  onMoveCard?: (c: CardMessage) => void;
}) {
  const [cards, setCards] = useState<CardMessage[]>([]),
    [sender, setSender] = useState(defaultSender),
    [recipient, setRecipient] = useState(initialRecipient || ALL_LABEL),
    [message, setMessage] = useState(""),
    [theme, setTheme] = useState<CardMessage["theme"]>("star"),
    [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [sentNotice, setSentNotice] = useState("");
  const msgInputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (initialRecipient) setRecipient(initialRecipient);
  }, [initialRecipient]);

  async function loadCards() {
    try {
      const r = await api("cards");
      const list = r.cards || [];
      setCards(list);
      onCardsUpdated(list);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudieron cargar las tarjetas.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCards();
    const sb = createClient();
    if (sb) {
      const channel = sb
        .channel("cards-live")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "cards" },
          () => {
            loadCards();
          },
        )
        .subscribe();
      return () => {
        sb.removeChannel(channel);
      };
    }
    const timer = setInterval(loadCards, 5000);
    return () => clearInterval(timer);
  }, []);

  // Lista única de personas/familias que ya se han sumado al muro
  const people = Array.from(
    new Set(
      cards
        .map((c) => c.sender.trim())
        .filter(Boolean),
    ),
  );

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    const cleanSender = sender.trim();
    const cleanRecipient = recipient.trim() || ALL_LABEL;
    const cleanMessage = message.trim();
    if (!cleanSender || !cleanMessage) return;

    setBusy(true);
    setError("");
    setSentNotice("");
    try {
      const r = await api("send-card", {
        sender: cleanSender,
        recipient: cleanRecipient,
        message: cleanMessage,
        theme,
      });
      const list = r.cards || [];
      setCards(list);
      onCardsUpdated(list);
      onCardSent?.();
      onSenderChange(cleanSender);
      localStorage.rutaName = cleanSender;
      setMessage("");
      setSentNotice("¡Tu casita de bendición ya brilla en el mapa de Maquehue!");
      setTimeout(() => setSentNotice(""), 3500);
    } catch (ex) {
      setError(ex instanceof Error ? ex.message : "No se pudo enviar la tarjeta.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    if (!isAdmin || busy) return;
    setBusy(true);
    setError("");
    try {
      const r = await api("delete-card", { id });
      const list = r.cards || [];
      setCards(list);
      onCardsUpdated(list);
    } catch (ex) {
      setError(ex instanceof Error ? ex.message : "No se pudo eliminar la tarjeta.");
    } finally {
      setBusy(false);
    }
  }

  function replyTo(name: string) {
    setRecipient(name);
    msgInputRef.current?.focus();
    msgInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function buildWhatsAppUrl(c: CardMessage) {
    const icon = THEMES.find((t) => t.id === c.theme)?.icon || "🎄";
    const text = [
      `${icon} *Tarjeta de Navidad · Navidad Barrio Maquehue*`,
      `💌 *Para:* ${c.recipient}`,
      `✨ "${c.message}"`,
      `🎅 *Con cariño:* ${c.sender}`,
    ].join("\n");
    return "https://wa.me/?text=" + encodeURIComponent(text);
  }

  return (
    <>
      <div className="eyebrow">
        <Mail /> Tarjetas en vivo
      </div>
      <h2>Muro Navideño</h2>
      <p>
        Agrega tu nombre o el de tu familia y envía una tarjeta de Navidad en
        vivo al barrio o a quienes ya se han sumado.
      </p>

      {people.length > 0 && (
        <div className="people-box">
          <small className="people-title">
            <Users /> Familias y vecinos conectados ({people.length}) — toca un nombre para escribirle:
          </small>
          <div className="people-chips">
            <button
              type="button"
              className={recipient === ALL_LABEL ? "chip active" : "chip"}
              onClick={() => setRecipient(ALL_LABEL)}
            >
              🎄 Todos
            </button>
            {people.map((person) => (
              <button
                type="button"
                key={person}
                className={recipient === person ? "chip active" : "chip"}
                onClick={() => replyTo(person)}
              >
                {person}
              </button>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={handleSend} className="card-form">
        <label>
          Tu nombre o familia
          <input
            required
            maxLength={50}
            value={sender}
            placeholder="Ej. Familia Millar"
            onChange={(e) => setSender(e.target.value)}
          />
        </label>

        <label>
          Para quién es la tarjeta
          <input
            maxLength={50}
            value={recipient}
            placeholder={ALL_LABEL}
            onChange={(e) => setRecipient(e.target.value)}
          />
        </label>

        <div className="theme-picker" role="group" aria-label="Sello navideño">
          {THEMES.map((t) => (
            <button
              type="button"
              key={t.id}
              aria-pressed={theme === t.id}
              onClick={() => setTheme(t.id)}
            >
              <span>{t.icon}</span> {t.label}
            </button>
          ))}
        </div>

        <label>
          Mensaje de bendición y Año Nuevo
          <div className="people-chips" style={{ marginTop: 8 }}>
            {BLESSING_PRESETS.map((p) => (
              <button
                type="button"
                key={p.label}
                className="chip"
                onClick={() => setMessage(p.text)}
              >
                {p.label}
              </button>
            ))}
          </div>
          <textarea
            ref={msgInputRef}
            required
            rows={3}
            maxLength={280}
            value={message}
            placeholder="¡Feliz Navidad! Que Dios bendiga a su familia con mucha felicidad y un Nuevo Año lleno de bendiciones..."
            onChange={(e) => setMessage(e.target.value)}
          />
        </label>

        <button
          className="primary wide"
          disabled={busy || !sender.trim() || !message.trim()}
        >
          <Send /> Encender casita y enviar bendición
        </button>

        {sentNotice && (
          <p className="hint" role="status" style={{ color: "#ffdc89" }}>
            <Sparkles style={{ width: 15, display: "inline", verticalAlign: "-2px" }} />{" "}
            {sentNotice}
          </p>
        )}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </form>

      <div className="card-wall">
        <div className="row" style={{ marginTop: 22 }}>
          <h3>Mensajes en vivo ({cards.length})</h3>
        </div>
        {loading && <p className="hint">Cargando tarjetas navideñas…</p>}
        {!loading && !cards.length && (
          <p className="hint">
            Aún no hay tarjetas. ¡Sé la primera familia en dejar un saludo de
            Navidad! 🎄
          </p>
        )}
        {cards.map((c) => {
          const icon = THEMES.find((t) => t.id === c.theme)?.icon || "⭐";
          return (
            <article key={c.id} className={"xmas-card theme-" + c.theme}>
              <div className="row">
                <small>
                  {icon} Para: {c.recipient}
                </small>
                <span className="card-time">{formatStamp(c.stamp)}</span>
              </div>
              <p className="xmas-msg">“{c.message}”</p>
              <div className="row card-foot">
                <strong className="card-sender">— {c.sender}</strong>
                <div className="card-foot-btns">
                  <button
                    type="button"
                    className="quiet"
                    onClick={() => onMoveCard?.(c)}
                    title={"Mover la casita de " + c.sender + " en el mapa"}
                  >
                    📍 Ubicar
                  </button>
                  <button
                    type="button"
                    className="quiet"
                    onClick={() => replyTo(c.sender)}
                    title={"Responder a " + c.sender}
                  >
                    <Reply /> Responder
                  </button>
                  <a
                    className="quiet"
                    target="_blank"
                    rel="noreferrer"
                    href={buildWhatsAppUrl(c)}
                    title="Compartir tarjeta por WhatsApp"
                  >
                    <MessageCircle /> WhatsApp
                  </a>
                  {isAdmin && (
                    <button
                      type="button"
                      className="quiet"
                      onClick={() => handleDelete(c.id)}
                      title="Eliminar tarjeta"
                      style={{ color: "#ffb5af" }}
                    >
                      <Trash2 />
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
