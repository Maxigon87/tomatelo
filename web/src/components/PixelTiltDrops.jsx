import { useEffect, useRef } from 'react';
import { triggerTiltSideDrops } from '../utils/pixelWaterSplash';

export function PixelTiltDrops() {
  const stateRef = useRef({
    lastTriggerAt: 0,
    lastSide: null,
    armedLeft: true,
    armedRight: true,
    hasOrientationData: false,
  });

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const handleTiltAngle = (gammaDeg) => {
      if (!Number.isFinite(gammaDeg)) return;
      const now = performance.now();
      const s = stateRef.current;

      // Rearmar cuando el teléfono vuelve cerca del centro
      if (gammaDeg < 11) s.armedRight = true;
      if (gammaDeg > -11) s.armedLeft = true;

      const TILT_THRESHOLD = 17; // grados de inclinación lateral
      if (gammaDeg >= TILT_THRESHOLD) {
        const cooldown = s.lastSide === 'right' ? 950 : 300;
        if ((s.armedRight || now - s.lastTriggerAt > 1250) && now - s.lastTriggerAt >= cooldown) {
          s.armedRight = false;
          s.lastSide = 'right';
          s.lastTriggerAt = now;
          const intensity = Math.min(1, (gammaDeg - TILT_THRESHOLD) / 28);
          triggerTiltSideDrops('right', intensity);
        }
      } else if (gammaDeg <= -TILT_THRESHOLD) {
        const cooldown = s.lastSide === 'left' ? 950 : 300;
        if ((s.armedLeft || now - s.lastTriggerAt > 1250) && now - s.lastTriggerAt >= cooldown) {
          s.armedLeft = false;
          s.lastSide = 'left';
          s.lastTriggerAt = now;
          const intensity = Math.min(1, (-gammaDeg - TILT_THRESHOLD) / 28);
          triggerTiltSideDrops('left', intensity);
        }
      }
    };

    const onOrientation = (e) => {
      if (typeof e.gamma !== 'number') return;
      stateRef.current.hasOrientationData = true;
      // En portrait, gamma > 0 inclina a la derecha y gamma < 0 a la izquierda
      const clamped = Math.max(-75, Math.min(75, e.gamma));
      handleTiltAngle(clamped);
    };

    const onMotionFallback = (e) => {
      // Fallback con acelerómetro si el dispositivo no emite deviceorientation.gamma
      if (stateRef.current.hasOrientationData) return;
      const ax = e.accelerationIncludingGravity?.x;
      if (typeof ax !== 'number') return;
      // En Android/iOS portrait: inclinar a la derecha da ax negativo (~ -9.8 a 90°)
      const approxGamma = Math.max(-75, Math.min(75, (-ax / 9.81) * 65));
      handleTiltAngle(approxGamma);
    };

    window.addEventListener('deviceorientation', onOrientation, { passive: true });
    window.addEventListener('devicemotion', onMotionFallback, { passive: true });

    // En iOS 13+ Safari el giroscopio requiere solicitar permiso tras un toque del usuario
    let permissionRequested = false;
    const unlockIOSGyro = () => {
      if (permissionRequested) return;
      permissionRequested = true;
      if (
        typeof DeviceOrientationEvent !== 'undefined' &&
        typeof DeviceOrientationEvent.requestPermission === 'function'
      ) {
        DeviceOrientationEvent.requestPermission().catch(() => {});
      }
      window.removeEventListener('touchend', unlockIOSGyro);
      window.removeEventListener('click', unlockIOSGyro);
    };

    if (
      typeof DeviceOrientationEvent !== 'undefined' &&
      typeof DeviceOrientationEvent.requestPermission === 'function'
    ) {
      window.addEventListener('touchend', unlockIOSGyro, { passive: true });
      window.addEventListener('click', unlockIOSGyro, { passive: true });
    }

    return () => {
      window.removeEventListener('deviceorientation', onOrientation);
      window.removeEventListener('devicemotion', onMotionFallback);
      window.removeEventListener('touchend', unlockIOSGyro);
      window.removeEventListener('click', unlockIOSGyro);
    };
  }, []);

  return null;
}

