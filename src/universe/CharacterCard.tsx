import { motion } from "motion/react";
import {
  type CSSProperties,
  type PointerEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { Character, Universe, UniverseTheme } from "../universes/types";

interface CharacterCardProps {
  universe: Universe;
  /** Take up two columns of the grid. */
  span: boolean;
  character: Character;
  index: number;
  /** Number of cards entering together (for orders like center-out). */
  count: number;
  /** Flips the card from its hidden pose into place (signature entry). */
  entered: boolean;
  reduce: boolean;
  compact: boolean;
  favourite: boolean;
  onToggleFavourite: () => void;
}

/** Position of a card in the entry sequence. */
const entrySlot = (
  order: UniverseTheme["motion"]["order"],
  index: number,
  count: number,
) => {
  if (typeof order === "function") return order(index, count);
  const group = order.length;
  return (
    (order[index % group] ?? index % group) + Math.floor(index / group) * group
  );
};

const initials = (name: string) =>
  name
    .split(/[\s-]/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2);

/** Copies an image's current frame to a canvas, at most `maxWidth` wide. */
const drawStill = (
  img: HTMLImageElement,
  canvas: HTMLCanvasElement | null,
  maxWidth: number,
) => {
  if (!canvas || !img.naturalWidth) return;
  const width = Math.min(maxWidth, img.naturalWidth);
  canvas.width = width;
  canvas.height = Math.max(
    1,
    Math.round((width * img.naturalHeight) / img.naturalWidth),
  );
  canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
};

/** Scales a text style's font size (compact cards), never below 9px. */
const scaled = (style: CSSProperties, factor: number): CSSProperties =>
  typeof style.fontSize === "number"
    ? { ...style, fontSize: Math.max(9, Math.round(style.fontSize * factor)) }
    : style;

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
  span,
  character,
  index,
  count,
  entered,
  reduce,
  compact,
  favourite,
  onToggleFavourite,
}: CharacterCardProps) => {
  const { theme, altPrefix } = universe;
  const { card, motion: m, color } = theme;
  const delay = entrySlot(m.order, index, count) * m.stagger;
  const rest = m.rest?.(index) ?? "none";
  // "loading" keeps the image invisible until we know it's a real one.
  const [image, setImage] = useState<"loading" | "ok" | "failed">(
    character.image ? "loading" : "failed",
  );

  const ambientRef = useRef<HTMLCanvasElement>(null);
  const stillRef = useRef<HTMLCanvasElement>(null);
  // Under reduced motion, animated images show their first frame only.
  const frozen = reduce && /\.gif(\/|\?|$)/i.test(character.image ?? "");
  const picture: CSSProperties = {
    display: "block",
    // Out of the flow, `contain` has a fixed box to fit in.
    ...(card.ambient ? { position: "absolute", inset: 0 } : {}),
    ...card.img,
  };
  const fade: CSSProperties = {
    opacity: image === "ok" ? 1 : 0,
    transition: reduce ? "none" : "opacity 200ms ease-out",
  };

  const outer: CSSProperties = entered
    ? {
        opacity: 1,
        transform: rest,
        filter: "none",
        transition: reduce
          ? `opacity 220ms linear ${index * 30}ms`
          : `transform ${m.duration}ms ${m.easing} ${delay}ms, opacity 160ms linear ${delay}ms, filter ${Math.round(m.duration * 0.8)}ms ease-out ${delay}ms`,
      }
    : {
        opacity: 0,
        transform: reduce ? rest : m.hidden(index),
        filter: !reduce && m.filterFrom ? m.filterFrom : "none",
        transition: "none",
      };

  const kicker = card.kicker?.text(character, index);
  const stamp = card.stamp?.text(character);
  const showExtra = !compact && character.extra && card.extra;

  return (
    <div
      style={{
        height: "100%",
        minHeight: 0,
        minWidth: 0,
        gridColumn: span ? "span 2" : undefined,
        transformOrigin: m.transformOrigin ?? "50% 60%",
        ...outer,
      }}
    >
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
        <article
          style={
            {
              ...card.box,
              "--tint": card.tint?.(character),
            } as CSSProperties
          }
        >
          {kicker && (
            <div style={scaled(card.kicker?.style ?? {}, compact ? 0.6 : 1)}>
              {kicker}
            </div>
          )}
          <div style={{ position: "relative", ...card.well }}>
            {image === "failed" ? (
              <EmptyImage
                theme={theme}
                character={character}
                compact={compact}
                reduce={reduce}
                fadeIn={Boolean(character.image)}
              />
            ) : (
              <>
                {card.ambient && (
                  <canvas
                    ref={ambientRef}
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      // Bigger than the well, so the blur has no pale edges.
                      transform: "scale(1.3)",
                      filter: "blur(18px) brightness(.8)",
                      ...fade,
                    }}
                  />
                )}
                {frozen && (
                  <canvas ref={stillRef} style={{ ...picture, ...fade }} />
                )}
                <img
                  src={character.image ?? undefined}
                  alt={altPrefix + character.name}
                  loading="lazy"
                  decoding="async"
                  onLoad={(e) => {
                    const img = e.currentTarget;
                    if (universe.isPlaceholderImage?.(img)) {
                      setImage("failed");
                      return;
                    }
                    // It gets blurred, so a thumbnail is plenty.
                    drawStill(img, ambientRef.current, 48);
                    drawStill(img, stillRef.current, img.naturalWidth);
                    setImage("ok");
                  }}
                  onError={() => setImage("failed")}
                  style={{
                    ...picture,
                    ...fade,
                    // Still there for screen readers.
                    ...(frozen && { opacity: 0 }),
                  }}
                />
                {card.imgOverlay && (
                  <div
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      inset: 0,
                      pointerEvents: "none",
                      background: card.imgOverlay,
                    }}
                  />
                )}
              </>
            )}
            {stamp && card.stamp && (
              <div style={scaled(card.stamp.style, compact ? 0.6 : 1)}>
                {stamp}
              </div>
            )}
            {/* In the image's corner, clear of headers like WANTED. */}
            <motion.button
              type="button"
              aria-pressed={favourite}
              aria-label={`${favourite ? "Remove" : "Add"} ${character.name} ${favourite ? "from" : "to"} your collection`}
              onClick={onToggleFavourite}
              animate={
                reduce
                  ? undefined
                  : {
                      transform: favourite
                        ? ["scale(1)", "scale(1.3)", "scale(1)"]
                        : "scale(1)",
                    }
              }
              whileTap={reduce ? undefined : { transform: "scale(0.85)" }}
              transition={{ duration: 0.35, ease: [0.34, 1.56, 0.64, 1] }}
              style={{
                position: "absolute",
                top: compact ? 6 : 8,
                right: compact ? 6 : 8,
                zIndex: 1,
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
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.1 4.3 2.4.7-1.3 2.2-2.4 4.3-2.4 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"
                  fill={favourite ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              </svg>
            </motion.button>
          </div>
          <h3 style={{ margin: 0, ...scaled(card.name, compact ? 0.75 : 1) }}>
            {character.name}
          </h3>
          {!compact && character.meta.length > 0 && (
            <div style={card.meta}>{character.meta.join(" · ")}</div>
          )}
          {showExtra && <div style={card.extra}>{character.extra}</div>}
          <div
            aria-hidden="true"
            style={reduce && card.hoverReduced ? card.hoverReduced : card.hover}
          />
        </article>
      </div>
    </div>
  );
};

interface EmptyImageProps {
  theme: UniverseTheme;
  character: Character;
  compact: boolean;
  reduce: boolean;
  /** Crossfade in when it replaces an image that failed. */
  fadeIn: boolean;
}

/** The universe's themed stand-in for a missing image. */
const EmptyImage = ({
  theme,
  character,
  compact,
  reduce,
  fadeIn,
}: EmptyImageProps) => {
  const { empty } = theme.card;
  const kana = empty.kind === "kana" && character.extra;
  const caption = !compact && empty.caption;
  return (
    <div
      role="img"
      aria-label={`No image available for ${character.name}`}
      className={fadeIn && !reduce ? "fade-in" : undefined}
      style={scaled(empty.box, compact ? 0.6 : 1)}
    >
      {kana ? (
        <FitText style={empty.text} size={compact ? 18 : 26}>
          {character.extra}
        </FitText>
      ) : (
        <span style={empty.text}>{initials(character.name)}</span>
      )}
      {caption && <span style={caption.style}>{caption.text}</span>}
    </div>
  );
};

/**
 * Shrinks its font size until the text fits its box vertically (min 9px).
 * Re-fits once web fonts load and whenever the box resizes.
 */
const FitText = ({
  style,
  size,
  children,
}: {
  style?: CSSProperties;
  size: number;
  children: React.ReactNode;
}) => {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      let fontSize = size;
      el.style.fontSize = `${fontSize}px`;
      while (fontSize > 9 && el.scrollHeight > el.clientHeight + 1) {
        fontSize -= 1;
        el.style.fontSize = `${fontSize}px`;
      }
    };
    fit();
    let active = true;
    document.fonts?.ready.then(() => active && fit());
    const observer = new ResizeObserver(fit);
    if (el.parentElement) observer.observe(el.parentElement);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [size]);

  return (
    <span ref={ref} style={{ ...style, fontSize: size }}>
      {children}
    </span>
  );
};
