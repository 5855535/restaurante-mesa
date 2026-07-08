import { useEffect, useState } from 'react';

export default function useUbicacion() {
  const [ubicacion, setUbicacion] = useState('Obteniendo ubicación...');

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUbicacion(`https://www.google.com/maps?q=${latitude},${longitude}`);
      },
      () => {
        setUbicacion('Ubicación no compartida (por favor activa GPS)');
      }
    );
  }, []);

  return ubicacion;
}
