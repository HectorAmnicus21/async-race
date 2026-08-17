import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import * as carsApi from '../../api/carsApi';
import type { Car, CreateCarDto } from '../../types/car';

export const CARS_PER_PAGE = 7;

interface CarsState {
  cars: Car[];
  totalCount: number;
  page: number;
  selectedCarId: number | null;
  status: 'idle' | 'loading' | 'failed';
}

const initialState: CarsState = {
  cars: [],
  totalCount: 0,
  page: 1,
  selectedCarId: null,
  status: 'idle',
};

export const loadCars = createAsyncThunk(
  'cars/load',
  async (page: number) => carsApi.fetchCars(page, CARS_PER_PAGE),
);

export const addCar = createAsyncThunk(
  'cars/add',
  async (dto: CreateCarDto) => carsApi.createCar(dto),
);

export const editCar = createAsyncThunk(
  'cars/edit',
  async ({ id, dto }: { id: number; dto: CreateCarDto }) => carsApi.updateCar(id, dto),
);

export const removeCar = createAsyncThunk(
  'cars/remove',
  async (id: number) => {
    await carsApi.deleteCar(id);
    return id;
  },
);

const NAME_PARTS_A = ['Tesla', 'Ford', 'BMW', 'Toyota', 'Audi', 'Kia', 'Honda', 'Lada', 'Volvo', 'Mazda'];
const NAME_PARTS_B = ['Model S', 'Mustang', 'X5', 'Corolla', 'A4', 'Rio', 'Civic', 'Vesta', 'XC90', 'CX-5'];

function randomColor(): string {
  const hex = Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0');
  return `#${hex}`;
}

function randomCarDto(): CreateCarDto {
  const a = NAME_PARTS_A[Math.floor(Math.random() * NAME_PARTS_A.length)];
  const b = NAME_PARTS_B[Math.floor(Math.random() * NAME_PARTS_B.length)];
  return { name: `${a} ${b}`, color: randomColor() };
}

export const generateRandomCars = createAsyncThunk(
  'cars/generateRandom',
  async (count: number) => {
    const dtos = Array.from({ length: count }, randomCarDto);
    return Promise.all(dtos.map((dto) => carsApi.createCar(dto)));
  },
);

const carsSlice = createSlice({
  name: 'cars',
  initialState,
  reducers: {
    setPage(state, action: PayloadAction<number>) {
      state.page = action.payload;
    },
    selectCar(state, action: PayloadAction<number | null>) {
      state.selectedCarId = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadCars.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(loadCars.fulfilled, (state, action) => {
        state.status = 'idle';
        state.cars = action.payload.cars;
        state.totalCount = action.payload.totalCount;
      })
      .addCase(loadCars.rejected, (state) => {
        state.status = 'failed';
      })
      .addCase(removeCar.fulfilled, (state, action) => {
        state.cars = state.cars.filter((car) => car.id !== action.payload);
        if (state.selectedCarId === action.payload) {
          state.selectedCarId = null;
        }
      });
  },
});

export const { setPage, selectCar } = carsSlice.actions;
export default carsSlice.reducer;
