import { useCallback, useEffect, useState } from "react";
import { API_URL } from "../constants/api";

// UUID validation (quick frontend check)
const isUUID = (v) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    String(v || "").trim()
  );

export function useSavedLocation(locationId, firebaseUid) {
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);   // checking state
  const [toggling, setToggling] = useState(false); // save/unsave state
  const [error, setError] = useState(null);

  const headers = firebaseUid ? { "firebase-uid": firebaseUid } : null;

  const checkSaved = useCallback(async () => {
    if (!firebaseUid) {
      setSaved(false);
      return;
    }
    if (!locationId || !isUUID(locationId)) return;

    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `${API_URL}/saved-locations/check/${encodeURIComponent(locationId)}`,
        { headers }
      );

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || "Failed to check saved status");

      setSaved(!!data.saved);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [firebaseUid, locationId]);

  useEffect(() => {
    // when locationId changes or user logs in/out
    checkSaved();
  }, [checkSaved]);

  const toggleSaved = useCallback(async () => {
    if (!firebaseUid) return { ok: false, status: 401, message: "LOGIN_REQUIRED" };
    if (!locationId || !isUUID(locationId)) return { ok: false, status: 400, message: "Invalid locationId" };

    setToggling(true);
    setError(null);

    // optimistic
    const next = !saved;
    setSaved(next);

    try {
      const res = await fetch(
        `${API_URL}/saved-locations/${encodeURIComponent(locationId)}`,
        { method: next ? "POST" : "DELETE", headers }
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setSaved(!next); // revert
        return { ok: false, status: res.status, message: data?.message || "Request failed" };
      }

      return { ok: true, saved: next, message: data?.message };
    } catch (e) {
      setSaved(!next);
      setError(e.message);
      return { ok: false, status: 0, message: e.message };
    } finally {
      setToggling(false);
    }
  }, [firebaseUid, locationId, saved]);

  return { saved, loading, toggling, error, checkSaved, toggleSaved };
}
