import type { FC } from 'react';
import type { IconType } from 'react-icons';
import {
  GiCow,
  GiDragonHead,
  GiGoat,
  GiHorseHead,
  GiMonkey,
  GiPig,
  GiRabbitHead,
  GiRat,
  GiRooster,
  GiSnake,
  GiSittingDog,
  GiTigerHead,
} from 'react-icons/gi';

const ZODIAC_ICONS: Record<string, IconType> = {
  Rat: GiRat,
  Ox: GiCow,
  Tiger: GiTigerHead,
  Rabbit: GiRabbitHead,
  Dragon: GiDragonHead,
  Snake: GiSnake,
  Horse: GiHorseHead,
  Goat: GiGoat,
  Monkey: GiMonkey,
  Rooster: GiRooster,
  Dog: GiSittingDog,
  Pig: GiPig,
};

const ZodiacMark: FC<{ zodiac: string; className?: string }> = ({
  zodiac,
  className = 'h-10 w-10',
}) => {
  const Icon = ZODIAC_ICONS[zodiac];
  if (!Icon) return null;

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-neutral-950 text-white ${className}`}
      aria-label={zodiac}
      title={zodiac}>
      <Icon className="h-[62%] w-[62%]" />
    </div>
  );
};

export default ZodiacMark;
