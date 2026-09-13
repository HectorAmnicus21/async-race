import { useState, type FC, type FormEvent } from 'react';
import type { CreateCarDto } from '../../types/car';

interface CarFormProps {
  label: string;
  initialName?: string;
  initialColor?: string;
  disabled?: boolean;
  onSubmit: (dto: CreateCarDto) => void;
}

const MAX_NAME_LENGTH = 40;

const CarForm: FC<CarFormProps> = ({
  label, initialName = '', initialColor = '#000000', disabled = false, onSubmit,
}) => {
  const [name, setName] = useState(initialName);
  const [color, setColor] = useState(initialColor);

  const isValid = name.trim().length > 0 && name.length <= MAX_NAME_LENGTH;

  const handleSubmit = (event: FormEvent): void => {
    event.preventDefault();
    if (!isValid) return;
    onSubmit({ name: name.trim(), color });
    setName('');
    setColor('#000000');
  };

  return (
    <form className="car-form" onSubmit={handleSubmit}>
      <input
        type="text"
        value={name}
        placeholder="Car name"
        maxLength={MAX_NAME_LENGTH}
        disabled={disabled}
        onChange={(event) => setName(event.target.value)}
      />
      <input
        type="color"
        value={color}
        disabled={disabled}
        onChange={(event) => setColor(event.target.value)}
      />
      <button type="submit" disabled={!isValid || disabled}>{label}</button>
    </form>
  );
};

export default CarForm;
