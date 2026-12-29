"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import type { GroupGame, PinnedGame, PinnedGamePosition } from "@tablefolk/contracts";
import { useApi } from "@/lib/api";

interface BggSearchResult {
  bggId: number;
  kind: "boardgame" | "boardgameexpansion";
  name: string;
  yearPublished: number | null;
}

interface PinnedGamesEditorProps {
  groupGames: GroupGame[];
  pinnedGames: PinnedGame[];
  onChange: (next: PinnedGame[]) => void;
  disabled?: boolean;
  compact?: boolean;
}

export function PinnedGamesEditor({
  groupGames,
  pinnedGames,
  onChange,
  disabled = false,
  compact = false,
}: PinnedGamesEditorProps) {
  const api = useApi();
  const t = useTranslations("pinnedGames");

  const [isAdding, setIsAdding] = useState(false);
  const [tab, setTab] = useState<"catalog" | "bgg" | "manual">("catalog");

  // Catalog filter
  const [catalogFilter, setCatalogFilter] = useState("");
  const [selectedPosition, setSelectedPosition] = useState<PinnedGamePosition>("first");
  const [carrierInput, setCarrierInput] = useState("");

  // BGG search
  const [bggQuery, setBggQuery] = useState("");
  const [bggResults, setBggResults] = useState<BggSearchResult[]>([]);
  const [bggSearching, setBggSearching] = useState(false);
  const [bggError, setBggError] = useState("");

  // Manual entry
  const [manualName, setManualName] = useState("");
  const [manualMinutes, setManualMinutes] = useState("45");

  useEffect(() => {
    if (tab !== "bgg" || bggQuery.trim().length < 2) {
      setBggResults([]);
      setBggSearching(false);
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      setBggSearching(true);
      setBggError("");
      try {
        const data = await api<{ games: BggSearchResult[] }>(
          `/v1/catalog/search?q=${encodeURIComponent(bggQuery.trim())}`
        );
        if (!cancelled) {
          const seen = new Set<number>();
          setBggResults(
            data.games.filter((g) => {
              if (seen.has(g.bggId)) return false;
              seen.add(g.bggId);
              return true;
            })
          );
        }
      } catch (err) {
        if (!cancelled) {
          setBggResults([]);
          setBggError(err instanceof Error ? err.message : t("bggSearchError"));
        }
      } finally {
        if (!cancelled) setBggSearching(false);
      }
    }, 400);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [api, bggQuery, tab, t]);

  const filteredCatalog = groupGames
    .filter((g) => {
      const q = catalogFilter.trim().toLowerCase();
      if (!q) return true;
      return g.name.toLowerCase().includes(q);
    })
    .slice(0, 12);

  function createId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return `pin-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function addCatalogGame(g: GroupGame) {
    if (pinnedGames.some((p) => p.bggId === g.bggId)) return;
    const next: PinnedGame = {
      id: createId(),
      source: "catalog",
      bggId: g.bggId,
      name: g.name,
      estimatedMinutes: g.playingTime && g.playingTime >= 5 ? g.playingTime : 45,
      position: selectedPosition,
      carrierDisplayName: carrierInput.trim() || null,
      coverUrl: g.coverUrl ?? null,
      minPlayers: g.minPlayers ?? null,
      maxPlayers: g.effectiveMaxPlayers ?? g.maxPlayers ?? null,
      weight: g.weight ?? null,
    };
    onChange([...pinnedGames, next]);
    setCatalogFilter("");
    setCarrierInput("");
    setIsAdding(false);
  }

  function addBggGame(g: BggSearchResult) {
    if (pinnedGames.some((p) => p.bggId === g.bggId)) return;
    const next: PinnedGame = {
      id: createId(),
      source: "bgg",
      bggId: g.bggId,
      name: g.name,
      estimatedMinutes: 60,
      position: selectedPosition,
      carrierDisplayName: carrierInput.trim() || null,
    };
    onChange([...pinnedGames, next]);
    setBggQuery("");
    setBggResults([]);
    setCarrierInput("");
    setIsAdding(false);
  }

  function addManualGame() {
    const trimmed = manualName.trim();
    if (!trimmed) return;
    const mins = Math.max(5, Math.min(720, Number(manualMinutes) || 45));
    const next: PinnedGame = {
      id: createId(),
      source: "manual",
      bggId: null,
      name: trimmed,
      estimatedMinutes: mins,
      position: selectedPosition,
      carrierDisplayName: carrierInput.trim() || null,
    };
    onChange([...pinnedGames, next]);
    setManualName("");
    setManualMinutes("45");
    setCarrierInput("");
    setIsAdding(false);
  }

  function updatePin(id: string, patch: Partial<PinnedGame>) {
    onChange(pinnedGames.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }

  function removePin(id: string) {
    onChange(pinnedGames.filter((p) => p.id !== id));
  }

  return (
    <div
      style={{
        border: "1px solid var(--border, #e5e0d8)",
        borderRadius: "10px",
        padding: compact ? "10px 12px" : "12px 14px",
        background: "var(--surface-muted, #faf8f5)",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
        <div>
          <strong style={{ fontSize: "13px" }}>📌 {t("title")}</strong>
          <p style={{ margin: "2px 0 0", fontSize: "12px", color: "var(--muted)" }}>
            {t("subtitle")}
          </p>
        </div>
        {!disabled && (
          <button
            type="button"
            className="button-quiet"
            style={{ fontSize: "12px", padding: "4px 10px" }}
            onClick={() => setIsAdding((prev) => !prev)}
          >
            {isAdding ? t("cancelAdd") : `+ ${t("addButton")}`}
          </button>
        )}
      </div>

      {pinnedGames.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {pinnedGames.map((pin) => (
            <div
              key={pin.id}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "6px",
                padding: "8px 10px",
                background: "#fff",
                border: "1px solid var(--border, #e5e0d8)",
                borderRadius: "8px",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap", minWidth: 0 }}>
                  <span style={{ fontWeight: 600, fontSize: "13px" }}>{pin.name}</span>
                  <span
                    style={{
                      fontSize: "11px",
                      padding: "1px 6px",
                      borderRadius: "999px",
                      background: pin.source === "catalog" ? "#eef6ee" : pin.source === "bgg" ? "#eef2ff" : "#fef3c7",
                      color: pin.source === "catalog" ? "#166534" : pin.source === "bgg" ? "#3730a3" : "#92400e",
                    }}
                  >
                    {t(`source.${pin.source}`)}
                  </span>
                </div>
                {!disabled && (
                  <button
                    type="button"
                    aria-label={t("remove")}
                    onClick={() => removePin(pin.id)}
                    style={{
                      background: "transparent",
                      border: "none",
                      cursor: "pointer",
                      fontSize: "14px",
                      color: "var(--muted)",
                      padding: "2px 6px",
                    }}
                  >
                    ✕
                  </button>
                )}
              </div>

              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "12px", margin: 0 }}>
                  <span>{t("positionLabel")}:</span>
                  <select
                    value={pin.position}
                    disabled={disabled}
                    onChange={(e) => updatePin(pin.id, { position: e.target.value as PinnedGamePosition })}
                    style={{ fontSize: "12px", padding: "3px 6px", width: "auto" }}
                  >
                    <option value="first">{t("position.first")}</option>
                    <option value="main">{t("position.main")}</option>
                    <option value="flexible">{t("position.flexible")}</option>
                  </select>
                </label>

                <label style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "12px", margin: 0 }}>
                  <span>{t("minutesLabel")}:</span>
                  <input
                    type="number"
                    min={5}
                    max={720}
                    disabled={disabled}
                    value={pin.estimatedMinutes}
                    onChange={(e) =>
                      updatePin(pin.id, {
                        estimatedMinutes: Math.max(5, Math.min(720, Number(e.target.value) || 45)),
                      })
                    }
                    style={{ fontSize: "12px", padding: "3px 6px", width: "68px" }}
                  />
                </label>

                <label style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "12px", margin: 0, flex: "1 1 130px" }}>
                  <span>🎒</span>
                  <input
                    type="text"
                    disabled={disabled}
                    placeholder={t("carrierPlaceholder")}
                    value={pin.carrierDisplayName ?? ""}
                    onChange={(e) => updatePin(pin.id, { carrierDisplayName: e.target.value || null })}
                    style={{ fontSize: "12px", padding: "3px 6px", width: "100%" }}
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      )}

      {isAdding && !disabled && (
        <div
          style={{
            borderTop: "1px dashed var(--border, #d6d0c4)",
            paddingTop: "10px",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
            {(["catalog", "bgg", "manual"] as const).map((key) => (
              <button
                key={key}
                type="button"
                className={`filter-chip ${tab === key ? "filter-chip-active" : ""}`}
                style={{ fontSize: "12px", padding: "4px 10px" }}
                onClick={() => setTab(key)}
              >
                {t(`tab.${key}`)}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "12px", margin: 0 }}>
              <span>{t("positionLabel")}:</span>
              <select
                value={selectedPosition}
                onChange={(e) => setSelectedPosition(e.target.value as PinnedGamePosition)}
                style={{ fontSize: "12px", padding: "4px 8px", width: "auto" }}
              >
                <option value="first">{t("position.first")}</option>
                <option value="main">{t("position.main")}</option>
                <option value="flexible">{t("position.flexible")}</option>
              </select>
            </label>
            <input
              type="text"
              placeholder={t("carrierPlaceholder")}
              value={carrierInput}
              onChange={(e) => setCarrierInput(e.target.value)}
              style={{ fontSize: "12px", padding: "4px 8px", flex: "1 1 140px" }}
            />
          </div>

          {tab === "catalog" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <input
                type="text"
                placeholder={t("catalogSearchPlaceholder")}
                value={catalogFilter}
                onChange={(e) => setCatalogFilter(e.target.value)}
                style={{ fontSize: "13px", padding: "6px 10px" }}
              />
              {filteredCatalog.length === 0 ? (
                <p style={{ margin: 0, fontSize: "12px", color: "var(--muted)" }}>{t("noCatalogMatches")}</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "4px", maxHeight: "180px", overflowY: "auto" }}>
                  {filteredCatalog.map((g) => {
                    const already = pinnedGames.some((p) => p.bggId === g.bggId);
                    return (
                      <button
                        key={g.bggId}
                        type="button"
                        disabled={already}
                        onClick={() => addCatalogGame(g)}
                        style={{
                          textAlign: "left",
                          padding: "6px 10px",
                          borderRadius: "6px",
                          border: "1px solid var(--border, #e5e0d8)",
                          background: already ? "#f3f4f6" : "#fff",
                          cursor: already ? "not-allowed" : "pointer",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          fontSize: "13px",
                        }}
                      >
                        <span>{g.name}</span>
                        <span style={{ fontSize: "11px", color: "var(--muted)" }}>
                          {already ? t("alreadyPinned") : `~${g.playingTime ?? 45}m`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === "bgg" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <input
                type="text"
                placeholder={t("bggSearchPlaceholder")}
                value={bggQuery}
                onChange={(e) => setBggQuery(e.target.value)}
                style={{ fontSize: "13px", padding: "6px 10px" }}
              />
              {bggSearching && <p style={{ margin: 0, fontSize: "12px", color: "var(--muted)" }}>{t("searchingBgg")}</p>}
              {bggError && <p style={{ margin: 0, fontSize: "12px", color: "#b91c1c" }}>{bggError}</p>}
              {bggResults.length > 0 && (
                <div style={{ display: "flex", flexDirection: "column", gap: "4px", maxHeight: "180px", overflowY: "auto" }}>
                  {bggResults.slice(0, 10).map((g) => {
                    const already = pinnedGames.some((p) => p.bggId === g.bggId);
                    return (
                      <button
                        key={g.bggId}
                        type="button"
                        disabled={already}
                        onClick={() => addBggGame(g)}
                        style={{
                          textAlign: "left",
                          padding: "6px 10px",
                          borderRadius: "6px",
                          border: "1px solid var(--border, #e5e0d8)",
                          background: already ? "#f3f4f6" : "#fff",
                          cursor: already ? "not-allowed" : "pointer",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          fontSize: "13px",
                        }}
                      >
                        <span>
                          {g.name} {g.yearPublished ? `(${g.yearPublished})` : ""}
                        </span>
                        <span style={{ fontSize: "11px", color: "var(--muted)" }}>
                          {already ? t("alreadyPinned") : "+ BGG"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === "manual" && (
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
              <input
                type="text"
                placeholder={t("manualNamePlaceholder")}
                value={manualName}
                onChange={(e) => setManualName(e.target.value)}
                style={{ fontSize: "13px", padding: "6px 10px", flex: "2 1 180px" }}
              />
              <input
                type="number"
                min={5}
                max={720}
                value={manualMinutes}
                onChange={(e) => setManualMinutes(e.target.value)}
                style={{ fontSize: "13px", padding: "6px 8px", width: "76px" }}
                title={t("minutesLabel")}
              />
              <button
                type="button"
                className="button"
                style={{ fontSize: "12px", padding: "6px 12px" }}
                disabled={!manualName.trim()}
                onClick={addManualGame}
              >
                {t("addManualButton")}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
