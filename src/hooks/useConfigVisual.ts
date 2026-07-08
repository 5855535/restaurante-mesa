import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';

export default function useConfigVisual() {
  const [logoUrl, setLogoUrl] = useState('/logo.jpg');

  useEffect(() => {
    const cargarConfiguracionVisual = async () => {
      try {
        const snap = await getDoc(doc(db, 'configuracion', 'apariencia'));
        if (snap.exists()) {
          const data = snap.data();
          if (data.logoUrl) setLogoUrl(data.logoUrl);
          if (data.faviconUrl) {
            const favicon = document.getElementById('dynamic-favicon') as HTMLLinkElement | null;
            if (favicon) favicon.href = data.faviconUrl;
          }
        }
      } catch (error) {
        console.error('Error cargando configuración visual:', error);
      }
    };
    cargarConfiguracionVisual();
  }, []);

  return logoUrl;
}
