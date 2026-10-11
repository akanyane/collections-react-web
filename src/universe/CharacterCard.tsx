import { motion } from "motion/react";
import type { CSSProperties, PointerEvent } from "react";
import type { Character, Universe } from "../universes/types";

interface CharacterCardProps {
  universe: Universe;
  character: Character;
  index: number;
  /** Flips the card from its hidden pose into place (signature entry). */
  entered: boolean;
  reduce: boolean;
  compact: boolean;
  favourite: boolean;
  onToggleFavourite: () => void;
}

/** Entry order within each group of six cards, e.g. scatter for Rick and Morty. */
const entryOrder = (order: number[], index: number) =>
  (order[index % order.length] ?? index % order.length) +
  Math.floor(index / order.length) * order.length;

const initials = (name: string) =>
  name
    .split(/[\s-]/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2);

const tiltMove = (reduce: boolean) => (e: PointerEvent<HTMLDivElement>) => {
  if (e.pointerType !== "mouse") return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  if (!reduce) {
    el.style.transform = `perspective(700px) rotateX(${(0.5 - y) * 16}deg) rotateY(${(x - 0.5) * 20}deg) scale(1.03)`;
  }
  el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
  el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
  el.style.setProperty("--h", "1");
};

const tiltLeave = (e: PointerEvent<HTMLDivElement>) => {
  const el = e.currentTarget;
  el.style.transition = "transform 400ms cubic-bezier(.2,.8,.2,1)";
  el.style.transform = "none";
  el.style.setProperty("--h", "0");
  setTimeout(() => {
    el.style.transition = "";
  }, 420);
};

export const CharacterCard = ({
  universe,
  character,
  index,
  entered,
  reduce,
  compact,
  favourite,
  onToggleFavourite,
}: CharacterCardProps) => {
  const { theme, altPrefix } = universe;
  const { card, motion: m, color } = theme;
  const delay = entryOrder(m.order, index) * m.stagger;

  const outer: CSSProperties = entered
    ? {
        opacity: 1,
        transform: "none",
        filter: "blur(0px)",
        transition: reduce
          ? `opacity 220ms linear ${index * 30}ms`
          : `transform ${m.duration}ms ${m.easing} ${delay}ms, opacity 160ms linear ${delay}ms, filter ${Math.round(m.duration * 0.8)}ms ease-out ${delay}ms`,
      }
    : {
        opacity: 0,
        transform: reduce ? "none" : m.hidden(index),
        filter: !reduce && m.blur ? "blur(10px)" : "blur(0px)",
        transition: "none",
      };

  const nameStyle = compact
    ? {
        ...card.name,
        fontSize: Math.round(Number(card.name.fontSize) * 0.68),
      }
    : card.name;

  return (
    <div style={{ height: "100%", transformOrigin: "50% 60%", ...outer }}>
      <div
        onPointerMove={tiltMove(reduce)}
        onPointerLeave={tiltLeave}
        style={{
          height: "100%",
          transition: "transform 180ms ease-out",
          transformStyle: "preserve-3d",
          willChange: "transform",
        }}
      >
        <article style={card.box}>
          <div style={card.well}>
            {character.image ? (
              <img
                src={character.image}
                alt={altPrefix + character.name}
                loading="lazy"
                decoding="async"
                style={{ display: "block", ...card.img }}
              />
            ) : (
              <div
                role="img"
                aria-label={altPrefix + character.name}
                style={card.placeholder}
              >
                {initials(character.name)}
              </div>
            )}
          </div>
          <h3 style={{ margin: 0, ...nameStyle }}>{character.name}</h3>
          {!compact && character.meta.length > 0 && (
            <div style={card.meta}>{character.meta.join(" · ")}</div>
          )}
          <div aria-hidden="true" style={card.hover} />
          <motion.button
            type="button"
            aria-pressed={favourite}
            aria-label={`${favourite ? "Remove" : "Add"} ${character.name} ${favourite ? "from" : "to"} your collection`}
            onClick={onToggleFavourite}
            animate={
              reduce ? undefined : { scale: favourite ? [1, 1.3, 1] : 1 }
            }
            whileTap={reduce ? undefined : { scale: 0.85 }}
            transition={{ duration: 0.35, ease: [0.34, 1.56, 0.64, 1] }}
            style={{
              position: "absolute",
              top: 14,
              right: 14,
              width: 40,
              height: 40,
              display: "grid",
              placeItems: "center",
              borderRadius: 999,
              cursor: "pointer",
              border: `2px solid ${favourite ? color.onPrimary : "rgba(255,255,255,.7)"}`,
              background: favourite ? color.primary : "rgba(0,0,0,.45)",
              color: favourite ? color.onPrimary : "#FFFFFF",
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.1 4.3 2.4.7-1.3 2.2-2.4 4.3-2.4 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"
                fill={favourite ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
          </motion.button>
        </article>
      </div>
    </div>
  );
};
