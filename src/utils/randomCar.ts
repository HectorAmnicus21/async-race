import type { CreateCarDto } from '../types/car';

const NAME_PARTS_A = ['Tesla', 'Ford', 'BMW', 'Toyota', 'Audi', 'Kia', 'Honda', 'Lada', 'Volvo', 'Mazda'];
const NAME_PARTS_B = ['Model S', 'Mustang', 'X5', 'Corolla', 'A4', 'Rio', 'Civic', 'Vesta', 'XC90', 'CX-5'];

export function randomColor(): string {
  const hex = Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0');
  return `#${hex}`;
}

export function randomCarDto(): CreateCarDto {
  const a = NAME_PARTS_A[Math.floor(Math.random() * NAME_PARTS_A.length)];
  const b = NAME_PARTS_B[Math.floor(Math.random() * NAME_PARTS_B.length)];
  return { name: `${a} ${b}`, color: randomColor() };
}