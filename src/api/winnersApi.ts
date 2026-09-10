import type { SortField, SortOrder, Winner } from '../types/car';

const BASE_URL = import.meta.env.VITE_API_URL;
const WINNERS_URL = `${BASE_URL}/winners`;

export interface WinnersPage {
  winners: Winner[];
  totalCount: number;
}

export async function fetchWinners(
  page: number,
  limit: number,
  sort?: SortField,
  order?: SortOrder,
): Promise<WinnersPage> {
  let url = `${WINNERS_URL}?_page=${page}&_limit=${limit}`;
  if (sort) url += `&_sort=${sort}&_order=${order}`;

  const response = await fetch(url);
  const winners: Winner[] = await response.json();
  const totalCount = Number(response.headers.get('X-Total-Count') ?? winners.length);
  return { winners, totalCount };
}

export async function fetchWinner(id: number): Promise<Winner | null> {
  const response = await fetch(`${WINNERS_URL}/${id}`);
  if (response.status === 404) return null;
  return response.json();
}

export async function createWinner(winner: Winner): Promise<Winner> {
  const response = await fetch(WINNERS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(winner),
  });
  return response.json();
}

export async function updateWinner(id: number, winner: Winner): Promise<Winner> {
  const response = await fetch(`${WINNERS_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(winner),
  });
  return response.json();
}

export async function deleteWinner(id: number): Promise<void> {
  await fetch(`${WINNERS_URL}/${id}`, { method: 'DELETE' });
}

/**
 * On race win: increments wins and keeps the best (lowest) time.
 * Handles both "new winner" and "existing winner" cases.
 */
export async function upsertWinner(id: number, time: number): Promise<void> {
  const existing = await fetchWinner(id);
  if (existing === null) {
    await createWinner({ id, wins: 1, time });
    return;
  }
  await updateWinner(id, {
    id,
    wins: existing.wins + 1,
    time: Math.min(existing.time, time),
  });
}
