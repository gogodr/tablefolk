import { randomUUID } from "node:crypto";
import type { GroupGame, PinnedGame } from "@tablefolk/contracts";
import { db } from "../db.js";
import { gameDto } from "../lib/serialize.js";
import { getBggGame } from "./bgg.js";
import { fetchCover } from "./cover-store.js";
import { config } from "../config.js";

export async function ensureBggGameStored(bggId: number) {
  let game = await db().game.findUnique({ where: { bggId } });
  if (!game || (config.coverStorageAllowed && !game.coverUrl)) {
    const details = await getBggGame(bggId);
    let coverUrl: string | null = game?.coverUrl ?? null;
    if (details.imageUrl) {
      const cover = await fetchCover(details.imageUrl);
      if (cover) {
        await db().gameCover.upsert({
          where: { bggId },
          create: { bggId, contentType: cover.contentType, data: cover.data },
          update: { contentType: cover.contentType, data: cover.data },
        });
        coverUrl = `/v1/covers/${bggId}`;
      } else if (!coverUrl) {
        coverUrl = details.imageUrl;
      }
    }
    game = await db().game.upsert({
      where: { bggId },
      update: {
        ...(coverUrl ? { coverUrl } : {}),
        weight: details.weight ?? undefined,
        rating: details.rating ?? undefined,
        rank: details.rank ?? undefined,
        bestPlayers: details.bestPlayers ?? undefined,
        lastEnrichedAt: new Date(),
      },
      create: {
        bggId,
        kind: details.kind,
        name: details.name,
        alternateNames: details.alternateNames,
        yearPublished: details.yearPublished,
        description: details.description,
        minPlayers: details.minPlayers,
        maxPlayers: details.maxPlayers,
        baseGameBggId: details.baseGameBggId ?? null,
        baseGameTitle: details.baseGameTitle ?? null,
        playingTime: details.playingTime,
        minPlayingTime: details.minPlayingTime,
        maxPlayingTime: details.maxPlayingTime,
        weight: details.weight,
        rating: details.rating ?? null,
        rank: details.rank ?? null,
        bestPlayers: details.bestPlayers ?? null,
        minAge: details.minAge,
        designers: details.designers,
        publishers: details.publishers,
        categories: details.categories,
        mechanics: details.mechanics,
        coverUrl,
        sourceUrl: details.sourceUrl,
        lastEnrichedAt: new Date(),
      },
    });
  }
  return game;
}

export async function normalizePinnedGames(
  inputs: Array<Omit<PinnedGame, "id" | "bggId"> & { id?: string; bggId?: number | null }>
): Promise<PinnedGame[]> {
  const result: PinnedGame[] = [];
  for (const item of inputs) {
    const id = item.id && item.id.trim().length > 0 ? item.id : randomUUID();
    if (item.source !== "manual" && item.bggId) {
      try {
        const stored = await ensureBggGameStored(item.bggId);
        result.push({
          id,
          source: item.source,
          bggId: stored.bggId,
          name: item.name || stored.name,
          estimatedMinutes: item.estimatedMinutes,
          position: item.position ?? "flexible",
          carrierDisplayName: item.carrierDisplayName ?? null,
          coverUrl: item.coverUrl ?? stored.coverUrl ?? null,
          minPlayers: item.minPlayers ?? stored.minPlayers ?? null,
          maxPlayers: item.maxPlayers ?? stored.maxPlayers ?? null,
          weight: item.weight ?? stored.weight ?? null,
        });
        continue;
      } catch {
        // Fallback to client-provided metadata if BGG fetch fails
      }
    }
    result.push({
      id,
      source: item.source,
      bggId: item.bggId ?? null,
      name: item.name,
      estimatedMinutes: item.estimatedMinutes,
      position: item.position ?? "flexible",
      carrierDisplayName: item.carrierDisplayName ?? null,
      coverUrl: item.coverUrl ?? null,
      minPlayers: item.minPlayers ?? null,
      maxPlayers: item.maxPlayers ?? null,
      weight: item.weight ?? null,
    });
  }
  return result;
}

export async function loadPinnedGroupGamesMap(
  pinnedGames: PinnedGame[]
): Promise<Map<number, GroupGame>> {
  const map = new Map<number, GroupGame>();
  const bggIds = pinnedGames
    .map((p) => p.bggId)
    .filter((id): id is number => typeof id === "number" && id > 0);
  if (bggIds.length === 0) return map;

  const games = await db().game.findMany({
    where: { bggId: { in: bggIds } },
  });
  for (const g of games) {
    map.set(g.bggId, {
      ...gameDto(g),
      owners: [],
    });
  }
  return map;
}
