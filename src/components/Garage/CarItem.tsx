import {
  forwardRef, useImperativeHandle, useRef, useState,
} from 'react';
import * as carsApi from '../../api/carsApi';
import type { Car } from '../../types/car';

interface CarItemProps {
  car: Car;
  onSelect: (id: number) => void;
  onDelete: (id: number) => void;
  onFinish: (id: number, timeSeconds: number) => void;
  disabled: boolean;
  isSelected: boolean;
}

export interface CarItemHandle {
  start: () => Promise<void>;
  stop: () => Promise<void>;
}

const CAR_WIDTH_PX = 60;

// eslint-disable-next-line react/display-name
const CarItem = forwardRef<CarItemHandle, CarItemProps>(({
  car, onSelect, onDelete, onFinish, disabled, isSelected
}, ref) => {
  const [isDriving, setIsDriving] = useState(false);
  const [isBroken, setIsBroken] = useState(false);
  const carRef = useRef<HTMLDivElement>(null);
  const roadRef = useRef<HTMLDivElement>(null);
  const startTimeRef = useRef<number>(0);
  const durationRef = useRef<number>(0);
  const trackDistanceRef = useRef<number>(0);
  const stoppedRef = useRef(false);

  // Measures the actual available width on THIS user's screen, instead of a
  // fixed pixel value — so the animation fits correctly down to 500px wide
  // screens (and any width above that) without the car overshooting the track.
  const measureTrackDistance = (): number => {
    const roadWidth = roadRef.current?.clientWidth ?? 0;
    return Math.max(roadWidth - CAR_WIDTH_PX, 0);
  };

  const freezeAtCurrentPosition = (): void => {
    const el = carRef.current;
    if (!el) return;
    const elapsed = performance.now() - startTimeRef.current;
    const progress = Math.min(elapsed / durationRef.current, 1);
    const currentX = trackDistanceRef.current * progress;
    el.style.transition = 'none';
    el.style.transform = `translateX(${currentX}px)`;
  };

  const start = async (): Promise<void> => {
    stoppedRef.current = false;
    setIsBroken(false);
    const { velocity, distance } = await carsApi.switchEngine(car.id, 'started');
    const durationMs = distance / velocity;
    durationRef.current = durationMs;
    startTimeRef.current = performance.now();
    trackDistanceRef.current = measureTrackDistance();

    setIsDriving(true);
    requestAnimationFrame(() => {
      const el = carRef.current;
      if (!el) return;
      el.style.transition = `transform ${durationMs}ms linear`;
      el.style.transform = `translateX(${trackDistanceRef.current}px)`;
    });

    const driveResult = await carsApi.driveEngine(car.id);
    if (stoppedRef.current) return;
    if (driveResult === null || driveResult.success === false) {
      setIsBroken(true);
      freezeAtCurrentPosition();
      return;
    }

    const remaining = durationMs - (performance.now() - startTimeRef.current);
    setTimeout(() => {
      if (stoppedRef.current) return;
      onFinish(car.id, durationMs / 1000);
    }, Math.max(remaining, 0));
  };

  const stop = async (): Promise<void> => {
    stoppedRef.current = true;
    await carsApi.switchEngine(car.id, 'stopped');
    setIsDriving(false);
    setIsBroken(false);
    const el = carRef.current;
    if (el) {
      el.style.transition = 'none';
      el.style.transform = 'translateX(0px)';
    }
  };

  useImperativeHandle(ref, () => ({ start, stop }));

  return (
    <div className={`car-item${isSelected ? ' car-item--selected' : ''}`}>
      <div className="car-item__controls">
        <button type="button" disabled={disabled} onClick={() => onSelect(car.id)}>Select</button>
        <button type="button" disabled={disabled} onClick={() => onDelete(car.id)}>Remove</button>
        <span className="car-item__name">{car.name}</span>
      </div>
      <div className="car-item__track">
        <button
          type="button"
          className="car-item__engine-btn"
          aria-label="Start engine"
          disabled={isDriving}
          onClick={() => { void start(); }}
        >
          A
        </button>
        <button
          type="button"
          className="car-item__engine-btn"
          aria-label="Stop engine"
          disabled={!isDriving}
          onClick={() => { void stop(); }}
        >
          B
        </button>
        <div ref={roadRef} className="car-item__road">
          <div ref={carRef} className="car-item__car-wrapper">
            <svg width="60" height="40" viewBox="0 0 60 40" aria-label={car.name}>
              <rect x="5" y="15" width="50" height="15" rx="4" fill={isBroken ? '#999' : car.color} />
              <circle cx="15" cy="32" r="5" fill="#333" />
              <circle cx="45" cy="32" r="5" fill="#333" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
});

export default CarItem;