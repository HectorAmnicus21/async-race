import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import * as winnersApi from '../../api/winnersApi';
import * as carsApi from '../../api/carsApi';
import type { SortField, SortOrder, WinnerWithCar } from '../../types/car';

export const WINNERS_PER_PAGE = 10;

interface WinnersState {
  winners: WinnerWithCar[];
  totalCount: number;
  page: number;
  sort: SortField;
  order: SortOrder;
  status: 'idle' | 'loading' | 'failed';
}

const initialState: WinnersState = {
  winners: [],
  totalCount: 0,
  page: 1,
  sort: 'id',
  order: 'ASC',
  status: 'idle',
};

export const loadWinners = createAsyncThunk(
  'winners/load',
  async ({ page, sort, order }: { page: number; sort: SortField; order: SortOrder }) => {
    const { winners, totalCount } = await winnersApi.fetchWinners(
      page,
      WINNERS_PER_PAGE,
      sort,
      order,
    );
    const withCars: WinnerWithCar[] = await Promise.all(
      winners.map(async (winner) => ({ ...winner, car: await carsApi.fetchCar(winner.id) })),
    );
    return { winners: withCars, totalCount };
  },
);

const winnersSlice = createSlice({
  name: 'winners',
  initialState,
  reducers: {
    setWinnersPage(state, action: PayloadAction<number>) {
      state.page = action.payload;
    },
    setSort(state, action: PayloadAction<SortField>) {
      if (state.sort === action.payload) {
        state.order = state.order === 'ASC' ? 'DESC' : 'ASC';
      } else {
        state.sort = action.payload;
        state.order = 'ASC';
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadWinners.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(loadWinners.fulfilled, (state, action) => {
        state.status = 'idle';
        state.winners = action.payload.winners;
        state.totalCount = action.payload.totalCount;
      })
      .addCase(loadWinners.rejected, (state) => {
        state.status = 'failed';
      });
  },
});

export const { setWinnersPage, setSort } = winnersSlice.actions;
export default winnersSlice.reducer;
