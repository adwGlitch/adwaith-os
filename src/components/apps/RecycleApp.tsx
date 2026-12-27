"use client";

import { useState } from "react";
import { useWm } from "@/components/os/WindowManager";
import { useDialog } from "@/components/os/DialogHost";
import { PixelIcon } from "@/components/os/PixelIcon";
import { Pane } from "./common";

const ITEMS = [
  {
    id: "notes",
    icon: "doc",
    name: "breadboard_debug_log.txt",
    note: "Note to self: always verify common GND before blaming the microcontroller firmware.",
  },
  {
    id: "draft",
    icon: "doc",
    name: "hackathon_ideas_v3_final.md",
    note: "Sketches for sensor fusion, edge vision, and smart safety wearables.",
  },
  {
    id: "secret",
    icon: "lock",
    name: "definitely_not_a_project.exe",
    note: "",
  },
  {
    id: "arcade",
    icon: "game",
    name: "chip_snake_rom.bin",
    note: "",
  },
] as const;

/** Interactive Recycle Bin with restore/empty joke dialog and secret project/game unlocks. */
export function RecycleApp() {
  const { open } = useWm();
  const showDialog = useDialog();
  const [emptied, setEmptied] = useState(false);
  const [sel, setSel] = useState<(typeof ITEMS)[number]["id"] | null>(null);
  const item = ITEMS.find((i) => i.id === sel);

  const emptyBin = () => {
    showDialog({
      title: "Recycle Bin",
      icon: "warn",
      heading: "Empty the Recycle Bin?",
      message: "Are you sure you want to delete these 4 nostalgic artifacts? (You can restore them right back.)",
      buttons: [
        {
          label: "Empty Bin",
          primary: true,
          onClick: () => {
            setEmptied(true);
            setSel(null);
          },
        },
        { label: "Cancel" },
      ],
    });
  };

  return (
    <Pane label="Recycle Bin">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="!mb-0 !text-[22px]">Recycle Bin</h1>
          <p className="!mt-0 text-[14px] text-[var(--c-ink-2)]">
            {emptied ? "0 items. Looking very tidy." : `${ITEMS.length} items. Select one to inspect or restore.`}
          </p>
        </div>
        {emptied ? (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setEmptied(false)}>
            Restore All Items
          </button>
        ) : (
          <button type="button" className="btn btn-sm" onClick={emptyBin}>
            Empty Recycle Bin
          </button>
        )}
      </div>

      {!emptied ? (
        <ul className="m-0 mt-2 list-none p-0" style={{ maxWidth: "none" }}>
          {ITEMS.map((i) => (
            <li key={i.id}>
              <button
                type="button"
                className="flex w-full items-center gap-3 border border-transparent px-2 py-1.5 text-left hover:bg-[var(--c-paper-2)] focus-visible:border-[var(--c-navy)]"
                aria-pressed={sel === i.id}
                onClick={() => setSel(i.id)}
                style={sel === i.id ? { background: "var(--c-navy)", color: "#fff" } : undefined}
              >
                <PixelIcon name={i.icon} size={24} />
                <span className="font-[family-name:var(--font-mono)] text-[13.5px]">{i.name}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {!emptied && item && (
        <div className="groupbox mt-5" role="region" aria-live="polite">
          <span className="groupbox-label">{item.name}</span>
          {item.id === "secret" ? (
            <>
              <p className="!mt-0">
                Hidden executable detected: unlocks <b>ADWAITH_CORE.exe</b> (Secret Project Zero — this personal OS).
              </p>
              <button type="button" className="btn btn-primary" onClick={() => open("hidden")}>
                Restore and run ADWAITH_CORE.exe
              </button>
            </>
          ) : item.id === "arcade" ? (
            <>
              <p className="!mt-0">
                Retro silicon cartridge image: <b>CHIP_SNAKE.exe</b> — guide the signal trace across the board.
              </p>
              <button type="button" className="btn btn-primary" onClick={() => open("snake")}>
                Boot CHIP_SNAKE.exe
              </button>
            </>
          ) : (
            <p className="!my-0">{item.note}</p>
          )}
        </div>
      )}
    </Pane>
  );
}
