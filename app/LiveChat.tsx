"use client";
import { useEffect, useRef, useState } from "react";
import { MessageCircle, Send, ChevronRight, ChevronLeft, Reply } from "lucide-react";
import { api } from "./Admin";
import type { CardMessage } from "./Cards";

const ICONS: Record<CardMessage["theme"], string> = {
  star: "⭐",
  tree: "🎄",
  gift: "🎁",
  sleigh: "🛷",
};

const ALL_LABEL = "Todo Barrio Maquehue";

function shortTime(stamp: number) {
  try {
    return new Date(stamp).toLocaleTimeString("es-CL", {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export default function LiveChat({
  cards,
  defaultSender,
  onSenderChange,
  onCardsUpdated,
  onCardSent,
  onOpenFullWall,
  onMoveCard,
}: {
  cards: CardMessage[];
  defaultSender: string;
  onSenderChange: (name: string) => void;
  onCardsUpdated: (cards: CardMessage[]) => void;
  onCardSent: () => void;
  onOpenFullWall: () => void;
  onMoveCard: (c: CardMessage) => void;
}) {
  const [open, setOpen] = useState(true),
    [sender, setSender] = useState(defaultSender),
    [recipient, setRecipient] = useState(ALL_LABEL),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (defaultSender && !sender) setSender(defaultSender);
  }, [defaultSender, sender]);

  // En celulares partir plegado para dejar el mapa libre
  useEffect(() => {
    if (window.innerWidth < 830) setOpen(false);
  }, []);

  async function sendQuick(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    const cleanSender = sender.trim();
    const cleanMsg = message.trim();
    if (!cleanSender || !cleanMsg) return;

    setBusy(true);
    setError("");
    try {
      const r = await api("send-card", {
        sender: cleanSender,
        recipient: recipient.trim() || ALL_LABEL,
        message: cleanMsg,
        theme: "star",
      });
      onCardsUpdated(r.cards || []);
      onCardSent();
      onSenderChange(cleanSender);
      localStorage.rutaName = cleanSender;
      setMessage("");
      setRecipient(ALL_LABEL);
    } catch (ex) {
      setError(ex instanceof Error ? ex.message : "No se pudo enviar.");
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        className="live-chat-tab"
        aria-label="Abrir chat navideño en vivo"
        onClick={() => setOpen(true)}
      >
        <ChevronLeft />
        <MessageCircle />
        <span>Chat en vivo ({cards.length})</span>
      </button>
    );
  }

  return (
    <aside className="live-chat" aria-label="Chat navideño en vivo">
      <div className="live-chat-head">
        <div className="live-chat-title">
          <span className="live-dot" />
          <strong>Chat en vivo</strong>
          <small>({cards.length})</small>
        </div>
        <div className="live-chat-head-btns">
          <button
            type="button"
            className="quiet"
            title="Abrir tarjetas completas"
            onClick={onOpenFullWall}
          >
            Tarjetas
          </button>
          <button
            type="button"
            className="live-chat-toggle"
            title="Ocultar chat"
            aria-label="Ocultar chat"
            onClick={() => setOpen(false)}
          >
            <ChevronRight />
          </button>
        </div>
      </div>

      <div className="live-chat-feed">
        {!cards.length ? (
          <div className="live-chat-empty">
            🎄 Aún no hay saludos. ¡Escribe una bendición para el barrio y enciende tu casita!
          </div>
        ) : (
          cards.map((c) => (
            <div key={c.id} className="live-chat-item">
              <div className="live-chat-meta">
                <span className="live-chat-sender">
                  {ICONS[c.theme] || "⭐"} {c.sender}
                </span>
                <span className="live-chat-time">{shortTime(c.stamp)}</span>
              </div>
              {c.recipient && c.recipient !== ALL_LABEL && (
                <div className="live-chat-to">Para: {c.recipient}</div>
              )}
              <div className="live-chat-text">{c.message}</div>
              <div className="live-chat-item-actions">
                <button
                  type="button"
                  className="live-chat-reply"
                  onClick={() => {
                    setRecipient(c.sender);
                    inputRef.current?.focus();
                  }}
                >
                  <Reply /> Responder
                </button>
                <button
                  type="button"
                  className="live-chat-reply"
                  onClick={() => onMoveCard(c)}
                  title="Mover esta casita en el mapa"
                >
                  📍 Mover casa
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <form className="live-chat-form" onSubmit={sendQuick}>
        {recipient !== ALL_LABEL && (
          <div className="live-chat-replying">
            <span>Para: <strong>{recipient}</strong></span>
            <button
              type="button"
              className="quiet"
              onClick={() => setRecipient(ALL_LABEL)}
            >
              ✕
            </button>
          </div>
        )}
        <input
          type="text"
          maxLength={50}
          required
          value={sender}
          placeholder="Tu nombre o familia"
          onChange={(e) => setSender(e.target.value)}
        />
        <div className="live-chat-send-row">
          <input
            ref={inputRef}
            type="text"
            maxLength={280}
            required
            value={message}
            placeholder="Escribe una bendición..."
            onChange={(e) => setMessage(e.target.value)}
          />
          <button
            type="submit"
            className="primary live-chat-send-btn"
            disabled={busy || !sender.trim() || !message.trim()}
            aria-label="Enviar mensaje"
            title="Enviar mensaje"
          >
            <Send />
          </button>
        </div>
        {error && <div className="live-chat-err">{error}</div>}
      </form>
    </aside>
  );
}
