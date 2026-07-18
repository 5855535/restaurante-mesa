import { useState } from 'react';

interface Props {
  rating: number;
  onChange?: (rating: number) => void;
  readOnly?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const sizeMap = { sm: 'text-sm', md: 'text-lg', lg: 'text-2xl' };

export default function StarsRating({
  rating,
  onChange,
  readOnly = false,
  size = 'md'
}: Props) {
  const [hoverRating, setHoverRating] = useState(0);

  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          onClick={() => !readOnly && onChange?.(star)}
          onMouseEnter={() => !readOnly && setHoverRating(star)}
          onMouseLeave={() => !readOnly && setHoverRating(0)}
          disabled={readOnly}
          className={`transition-all ${readOnly ? 'cursor-default' : 'cursor-pointer hover:scale-110'}`}
        >
          <i
            className={`fas fa-star ${sizeMap[size]} ${
              star <= (hoverRating || rating) ? 'text-yellow-500' : 'text-gray-600'
            }`}
          ></i>
        </button>
      ))}
    </div>
  );
}
