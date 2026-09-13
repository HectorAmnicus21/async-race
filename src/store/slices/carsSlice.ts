import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import * as carsApi from '../../api/carsApi';
import * as winnersApi from '../../api/winnersApi';
import type { Car, CreateCarDto } from '../../types/car';
import { randomCarDto } from '../../utils/randomCar';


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
    await winnersApi.deleteWinner(id);
    return id;
  },
);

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
