import { type ChangeEvent, type CSSProperties, useRef, useState } from "react";
import { importFavourites } from "../redux/favourites";
import { useAppSelector, useAppStore } from "../redux/hooks";
import { HUB, MONO } from "../universes/shared";
import { downloadBackup, parseBackup } from "./backup";

const countAll = (favourites: Record<string, unknown[]>) =>
  Object.values(favourites).reduce((sum, list) => sum + list.length, 0);

/** Export and import buttons, to move a collection between browsers. */
export const BackupActions = ({ pill }: { pill: CSSProperties }) => {
  const store = useAppStore();
  const favourites = useAppSelector((state) => state.favourites);
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const button = { ...pill, fontSize: 12, cursor: "pointer" };

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const { files } = e.target;
    const file = files?.[0];
    if (!file) return;
    try {
      const imported = parseBackup(await file.text());
      const before = countAll(store.getState().favourites);
      store.dispatch(importFavourites(imported));
      const added = countAll(store.getState().favourites) - before;
      setMessage(
        added
          ? `${added} ${added === 1 ? "character" : "characters"} added`
          : "Nothing new in that file",
      );
    } catch {
      setMessage("That file isn't a Zukan collection");
    }
    // Lets the same file be picked again.
    if (input.current) input.current.value = "";
  };

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: 8,
        alignItems: "center",
      }}
    >
      {countAll(favourites) > 0 && (
        <button
          type="button"
          onClick={() => downloadBackup(favourites)}
          style={button}
        >
          Export
        </button>
      )}
      <button
        type="button"
        onClick={() => input.current?.click()}
        style={button}
      >
        Import
      </button>
      <input
        ref={input}
        type="file"
        accept="application/json,.json"
        aria-label="Collection file"
        onChange={onFile}
        hidden
      />
      <span
        role="status"
        style={{ fontFamily: MONO, fontSize: 12, color: HUB.inkSecondary }}
      >
        {message}
      </span>
    </div>
  );
};
