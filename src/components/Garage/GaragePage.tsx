import {
  useEffect, useRef, useState, type FC,
} from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks/reduxHooks';
import {
  addCar, CARS_PER_PAGE, editCar, generateRandomCars, loadCars, removeCar, selectCar, setPage,
} from '../../store/slices/carsSlice';
import * as winnersApi from '../../api/winnersApi';
import CarForm from './CarForm';
import CarItem, { type CarItemHandle } from './CarItem';
import Pagination from '../shared/Pagination';

const RANDOM_CARS_COUNT = 100;

const GaragePage: FC = () => {
  const dispatch = useAppDispatch();
  const {
    cars, totalCount, page, selectedCarId,
  } = useAppSelector((state) => state.cars);

  const [isRacing, setIsRacing] = useState(false);
  const [winnerName, setWinnerName] = useState<string | null>(null);
  const raceFinishedRef = useRef(false);
  const carRefs = useRef<Map<number, CarItemHandle>>(new Map());

  const selectedCar = cars.find((car) => car.id === selectedCarId) ?? null;

  useEffect(() => {
    dispatch(loadCars(page));
  }, [dispatch, page]);

  const handleCreate = (dto: { name: string; color: string }): void => {
    dispatch(addCar(dto)).then(() => dispatch(loadCars(page)));
  };

  const handleUpdate = (dto: { name: string; color: string }): void => {
    if (selectedCarId === null) return;
    dispatch(editCar({ id: selectedCarId, dto })).then(() => dispatch(loadCars(page)));
  };

  const handleDelete = (id: number): void => {
    dispatch(removeCar(id)).then(() => {
      const remainingOnPage = cars.length - 1;
      if (remainingOnPage === 0 && page > 1) {
        dispatch(setPage(page - 1));
      } else {
        dispatch(loadCars(page));
      }
    });
  };

  const handleGenerateRandom = (): void => {
    dispatch(generateRandomCars(RANDOM_CARS_COUNT)).then(() => dispatch(loadCars(page)));
  };

  const handleFinish = (id: number, timeSeconds: number): void => {
    if (raceFinishedRef.current) return;
    raceFinishedRef.current = true;

    const car = cars.find((c) => c.id === id);
    setWinnerName(car?.name ?? 'Unknown');
    winnersApi.upsertWinner(id, timeSeconds);
  };

  const handleRace = (): void => {
    setWinnerName(null);
    raceFinishedRef.current = false;
    setIsRacing(true);
    carRefs.current.forEach((handle) => {
      void handle.start();
    });
  };

  const handleReset = (): void => {
    setIsRacing(false);
    setWinnerName(null);
    raceFinishedRef.current = false;
    carRefs.current.forEach((handle) => {
      void handle.stop();
    });
  };

  return (
    <section className="garage-page">
      <h1>Garage</h1>
      <div className="garage-page__panel">
        <CarForm label="Create" disabled={isRacing} onSubmit={handleCreate} />
        <CarForm
          label="Update"
          initialName={selectedCar?.name}
          initialColor={selectedCar?.color}
          disabled={isRacing}
          onSubmit={handleUpdate}
        />
      </div>
      <div className="garage-page__race-controls">
        <button type="button" disabled={isRacing} onClick={handleRace}>Race</button>
        <button type="button" onClick={handleReset}>Reset</button>
        <button type="button" disabled={isRacing} onClick={handleGenerateRandom}>
          Generate Cars
        </button>
      </div>
      {winnerName && (
        <p className="garage-page__winner-banner">{`🏆 ${winnerName} wins the race!`}</p>
      )}
      <p>{`Cars in garage: ${totalCount}`}</p>
      {cars.length === 0 ? (
        <p className="garage-page__empty">No Cars</p>
      ) : (
        cars.map((car) => (
          <CarItem
          key={car.id}
          car={car}
          disabled={isRacing}
          isSelected={car.id === selectedCarId}
          onSelect={(id) => dispatch(selectCar(id))}
          onDelete={handleDelete}
          onFinish={handleFinish}
          ref={(handle) => {
         if (handle) carRefs.current.set(car.id, handle);
         else carRefs.current.delete(car.id);
         }}
        />
        ))
      )}
      <Pagination
        page={page}
        totalCount={totalCount}
        perPage={CARS_PER_PAGE}
        disabled={isRacing}
        onPageChange={(newPage) => dispatch(setPage(newPage))}
      />
    </section>
  );
};

export default GaragePage;
