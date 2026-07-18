import { useState } from 'react';
import toast from 'react-hot-toast';
import StarsRating from './StarsRating';
import { toastStyles } from '../utils/toastConfig';
import type { Review } from '../types';

interface Props {
  isOpen: boolean;
  productName: string;
  userReview: Review | null;
  onSubmit: (rating: number, comment: string) => Promise<void>;
  onClose: () => void;
}

export default function ReviewModal({
  isOpen,
  productName,
  userReview,
  onSubmit,
  onClose
}: Props) {
  const [rating, setRating] = useState(userReview?.rating || 0);
  const [comment, setComment] = useState(userReview?.comment || '');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) {
      toast.error('Selecciona una calificación', toastStyles.error);
      return;
    }

    setLoading(true);
    try {
      await onSubmit(rating, comment);
      toast.success('Reseña guardada', toastStyles.success);
      onClose();
    } catch (err) {
      toast.error('Error al guardar reseña', toastStyles.error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/90 z-[110] flex items-center justify-center p-4">
      <div className="bg-zinc-900 rounded-3xl max-w-sm w-full border border-gray-800">
        <div className="bg-yellow-500 text-black p-6">
          <h2 className="text-xl font-black">RESEÑA: {productName}</h2>
        </div>

        <div className="p-6 space-y-6">
          {/* Calificación */}
          <div>
            <label className="block text-sm font-bold mb-3 text-white">Tu calificación</label>
            <StarsRating rating={rating} onChange={setRating} size="lg" />
          </div>

          {/* Comentario */}
          <div>
            <label className="block text-sm font-bold mb-2 text-white">Comentario (opcional)</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              maxLength={200}
              placeholder="Cuéntanos tu experiencia..."
              className="w-full bg-white/10 border border-gray-700 rounded-xl p-3 text-white
                         placeholder-gray-500 focus:border-yellow-500 focus:outline-none
                         resize-none"
              rows={4}
            />
            <p className="text-xs text-gray-500 mt-1">{comment.length}/200</p>
          </div>

          {/* Acciones */}
          <div className="space-y-2">
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-700
                         text-black disabled:text-gray-500 py-3 rounded-xl font-bold transition-all"
            >
              {loading ? 'Guardando...' : 'GUARDAR RESEÑA'}
            </button>
            <button
              onClick={onClose}
              className="w-full bg-gray-700 hover:bg-gray-600 text-white py-3 rounded-xl font-bold transition-all"
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
