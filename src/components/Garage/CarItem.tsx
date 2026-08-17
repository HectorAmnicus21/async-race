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
}

export interface CarItemHandle {
  start: () => Promise<void>;
  stop: () => Promise<void>;
}

const TRACK_DISTANCE_PX = 500;

// eslint-disable-next-line react/display-name
const CarItem = forwardRef<CarItemHandle, CarItemProps>(({
  car, onSelect, onDelete, onFinish, disabled,
}, ref) => {
  const [isDriving, setIsDriving] = useState(false);
  const [isBroken, setIsBroken] = useState(false);
  const carRef = useRef<HTMLDivElement>(null);
  const startTimeRef = useRef<number>(0);
  const durationRef = useRef<number>(0);

  const freezeAtCurrentPosition = (): void => {
    const el = carRef.current;
    if (!el) return;
    const elapsed = performance.now() - startTimeRef.current;
    const progress = Math.min(elapsed / durationRef.current, 1);
    const currentX = TRACK_DISTANCE_PX * progress;
    el.style.transition = 'none';
    el.style.transform = `translateX(${currentX}px)`;
  };

  const start = async (): Promise<void> => {
    setIsBroken(false);
    const { velocity, distance } = await carsApi.switchEngine(car.id, 'started');
    const durationMs = distance / velocity;
    durationRef.current = durationMs;
    startTimeRef.current = performance.now();

    setIsDriving(true);
    // Apply the animation on the next frame so the transition kicks in
    requestAnimationFrame(() => {
      const el = carRef.current;
      if (!el) return;
      el.style.transition = `transform ${durationMs}ms linear`;
      el.style.transform = `translateX(${TRACK_DISTANCE_PX}px)`;
    });

    const driveResult = await carsApi.driveEngine(car.id);
    if (driveResult === null || driveResult.success === false) {
      setIsBroken(true);
      freezeAtCurrentPosition();
      return;
    }

    const remaining = durationMs - (performance.now() - startTimeRef.current);
    setTimeout(() => {
      onFinish(car.id, durationMs / 1000);
    }, Math.max(remaining, 0));
  };

  const stop = async (): Promise<void> => {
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
    <div className="car-item">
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
        <div ref={carRef} style={{ display: 'inline-block' }}>
          <svg width="60" height="40" viewBox="0 0 60 40" aria-label={car.name}>
            <rect x="5" y="15" width="50" height="15" rx="4" fill={isBroken ? '#999' : car.color} />
            <circle cx="15" cy="32" r="5" fill="#333" />
            <circle cx="45" cy="32" r="5" fill="#333" />
          </svg>
        </div>
      </div>
    </div>
  );
});

export default CarItem;
