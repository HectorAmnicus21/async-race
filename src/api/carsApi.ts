import type {
  Car, CreateCarDto, EngineResponse, EngineStatus,
} from '../types/car';

const BASE_URL = import.meta.env.VITE_API_URL;
const GARAGE_URL = `${BASE_URL}/garage`;
const ENGINE_URL = `${BASE_URL}/engine`;

export interface GaragePage {
  cars: Car[];
  totalCount: number;
}

export async function fetchCars(page: number, limit: number): Promise<GaragePage> {
  const response = await fetch(`${GARAGE_URL}?_page=${page}&_limit=${limit}`);
  const cars: Car[] = await response.json();
  const totalCount = Number(response.headers.get('X-Total-Count') ?? cars.length);
  return { cars, totalCount };
}

export async function fetchCar(id: number): Promise<Car> {
  const response = await fetch(`${GARAGE_URL}/${id}`);
  return response.json();
}

export async function createCar(dto: CreateCarDto): Promise<Car> {
  const response = await fetch(GARAGE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dto),
  });
  return response.json();
}

export async function updateCar(id: number, dto: CreateCarDto): Promise<Car> {
  const response = await fetch(`${GARAGE_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dto),
  });
  return response.json();
}

export async function deleteCar(id: number): Promise<void> {
  await fetch(`${GARAGE_URL}/${id}`, { method: 'DELETE' });
}

export async function switchEngine(
  id: number,
  status: EngineStatus,
): Promise<EngineResponse> {
  const response = await fetch(`${ENGINE_URL}?id=${id}&status=${status}`, {
    method: 'PATCH',
  });
  return response.json();
}

export async function driveEngine(id: number): Promise<{ success: boolean } | null> {
  const response = await fetch(`${ENGINE_URL}?id=${id}&status=drive`, {
    method: 'PATCH',
  });
  if (response.status === 500) {
    return null;
  }
  return response.json();
}
