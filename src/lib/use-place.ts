import { useCallback, useEffect, useState } from "react";
import { inServiceArea, placeById } from "@/data/places";
import { postalFromCoords } from "@/lib/flyer.functions";
import { useSavr } from "@/lib/savr-store";

export function useAutoPlace() {
  const placeId = useSavr((s) => s.placeId);
  const postal = useSavr((s) => s.postal);
  const placeLocked = useSavr((s) => s.placeLocked);
  const setPlace = useSavr((s) => s.setPlace);
  const setPostal = useSavr((s) => s.setPostal);
  const [locating, setLocating] = useState(false);
  const [fromGps, setFromGps] = useState(false);

  const locate = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        if (useSavr.getState().placeLocked || !inServiceArea(latitude, longitude)) {
          setLocating(false);
          return;
        }
        void postalFromCoords({ data: { lat: latitude, lng: longitude } })
          .then((result) => {
            if (result.ok && !useSavr.getState().placeLocked) {
              useSavr.getState().setPostal(result.postal, false);
              setFromGps(true);
            }
          })
          .finally(() => setLocating(false));
      },
      () => setLocating(false),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
    );
  }, []);

  useEffect(() => {
    if (!placeLocked) locate();
  }, [locate, placeLocked]);

  return {
    place: placeById(placeId),
    postal,
    locating,
    fromGps,
    locate: () => {
      setPostal(postal, false);
      locate();
    },
    choose: (id: string) => {
      setFromGps(false);
      setPlace(id, true);
    },
    usePostal: (next: string) => {
      setFromGps(false);
      setPostal(next, true);
    },
  };
}
