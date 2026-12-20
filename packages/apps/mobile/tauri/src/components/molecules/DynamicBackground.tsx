import type { FC } from 'react';
import {
  backgroundArtwork,
  backgroundColor,
  dateKey,
} from '@open-tear-off-calendar/calendar';

const DynamicBackground: FC<{ date: Date; photoUrl?: string | null }> = ({
  date,
  photoUrl = null,
}) => {
  const key = dateKey(date);
  const imageUrl =
    photoUrl ?? `https://picsum.photos/seed/open-tear-off-${key}/1080/1920`;

  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{ backgroundColor: backgroundColor(date) }}
      />
      <div
        className="absolute inset-0 opacity-80"
        style={{
          backgroundImage: backgroundArtwork(date),
          backgroundPosition: 'center',
          backgroundSize: 'cover',
        }}
      />
      <div
        className={`absolute inset-0 ${photoUrl ? 'opacity-60' : 'opacity-28 grayscale'}`}
        style={{
          backgroundImage: `url("${imageUrl}")`,
          backgroundPosition: 'center',
          backgroundSize: 'cover',
        }}
      />
      <div className="absolute inset-0 bg-black/38" />
    </div>
  );
};

export default DynamicBackground;
