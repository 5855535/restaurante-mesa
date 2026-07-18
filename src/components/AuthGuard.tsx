import { useState, useEffect } from 'react';
import { useAuthContext } from '../context/AuthContext';
import LoginModal from './LoginModal';
import LocationPermissionModal from './LocationPermissionModal';

interface AuthGuardProps {
  children: React.ReactNode;
}

export default function AuthGuard({ children }: AuthGuardProps) {
  const { user, loading } = useAuthContext();
  const [locationGranted, setLocationGranted] = useState(false);
  const [locationChecked, setLocationChecked] = useState(false);

  useEffect(() => {
    if (!user) {
      setLocationChecked(true);
      return;
    }

    // Check if user has already granted location permission
    const hasLocationPermission = localStorage.getItem('locationPermissionGranted') === 'true';
    if (hasLocationPermission) {
      setLocationGranted(true);
      setLocationChecked(true);
      return;
    }

    // Check current permission status
    if (navigator.permissions) {
      navigator.permissions.query({ name: 'geolocation' }).then((permission) => {
        if (permission.state === 'granted') {
          setLocationGranted(true);
          localStorage.setItem('locationPermissionGranted', 'true');
          setLocationChecked(true);
        } else {
          setLocationChecked(true);
        }
      });
    } else {
      setLocationChecked(true);
    }
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#0f0f0f]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-yellow-400"></div>
      </div>
    );
  }

  // Not authenticated
  if (!user) {
    return <LoginModal />;
  }

  // Authenticated but location permission not granted
  if (!locationGranted && locationChecked) {
    return (
      <LocationPermissionModal
        onPermissionGranted={() => {
          setLocationGranted(true);
          localStorage.setItem('locationPermissionGranted', 'true');
        }}
      />
    );
  }

  // Everything good
  return <>{children}</>;
}
