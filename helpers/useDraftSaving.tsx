import { useEffect, useCallback, useRef } from "react";
import { useDebounce } from "./useDebounce";

interface DraftSavingOptions {
  key: string;
  debounceMs?: number;
  onRestore?: (data: any) => void;
  onSave?: (data: any) => void;
  clearOnSubmit?: boolean;
}

export function useDraftSaving<T extends Record<string, any>>({
  key,
  debounceMs = 1000,
  onRestore,
  onSave,
  clearOnSubmit = true,
}: DraftSavingOptions) {
  const draftDataRef = useRef<T | null>(null);
  const isRestoredRef = useRef(false);

  // Save draft to localStorage
  const saveDraft = useCallback((data: T) => {
    try {
      const draftKey = `draft_${key}`;
      const draftData = {
        data,
        timestamp: Date.now(),
        version: "1.0.0",
      };
      localStorage.setItem(draftKey, JSON.stringify(draftData));
      draftDataRef.current = data;
      onSave?.(data);
    } catch (error) {
      console.warn("Failed to save draft:", error);
    }
  }, [key, onSave]);

  // Load draft from localStorage
  const loadDraft = useCallback((): T | null => {
    try {
      const draftKey = `draft_${key}`;
      const stored = localStorage.getItem(draftKey);
      if (!stored) return null;

      const parsed = JSON.parse(stored);
      
      // Check if draft is not too old (24 hours)
      const maxAge = 24 * 60 * 60 * 1000; // 24 hours
      if (Date.now() - parsed.timestamp > maxAge) {
        localStorage.removeItem(draftKey);
        return null;
      }

      return parsed.data;
    } catch (error) {
      console.warn("Failed to load draft:", error);
      return null;
    }
  }, [key]);

  // Clear draft from localStorage
  const clearDraft = useCallback(() => {
    try {
      const draftKey = `draft_${key}`;
      localStorage.removeItem(draftKey);
      draftDataRef.current = null;
    } catch (error) {
      console.warn("Failed to clear draft:", error);
    }
  }, [key]);

  // Check if draft exists
  const hasDraft = useCallback((): boolean => {
    return loadDraft() !== null;
  }, [loadDraft]);

  // Restore draft on mount
  const restoreDraft = useCallback(() => {
    if (isRestoredRef.current) return null;
    
    const draft = loadDraft();
    if (draft) {
      isRestoredRef.current = true;
      onRestore?.(draft);
      return draft;
    }
    return null;
  }, [loadDraft, onRestore]);

  // Auto-save with debouncing
  const autoSave = useCallback((data: T) => {
    // Only save if data has actually changed
    if (JSON.stringify(data) !== JSON.stringify(draftDataRef.current)) {
      saveDraft(data);
    }
  }, [saveDraft]);

  // Debounced auto-save
  const debouncedAutoSave = useDebounce(autoSave, debounceMs);

  // Ensure we always return a function, even if debouncing fails
  const safeAutoSave = useCallback((data: T) => {
    if (typeof debouncedAutoSave === 'function') {
      debouncedAutoSave(data);
    } else {
      // Fallback to immediate save if debouncing fails
      autoSave(data);
    }
  }, [debouncedAutoSave, autoSave]);

  // Submit handler that clears draft
  const handleSubmit = useCallback(() => {
    if (clearOnSubmit) {
      clearDraft();
    }
  }, [clearDraft, clearOnSubmit]);

  // Initialize on mount
  useEffect(() => {
    restoreDraft();
  }, [restoreDraft]);

  return {
    saveDraft,
    loadDraft,
    clearDraft,
    hasDraft,
    restoreDraft,
    autoSave: safeAutoSave,
    handleSubmit,
  };
}