import { renderHook, act } from "@testing-library/react";
import { useDraftSaving } from "./useDraftSaving";

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

describe("useDraftSaving", () => {
  beforeEach(() => {
    localStorageMock.clear();
  });

  it("should save and load draft data", () => {
    const { result } = renderHook(() =>
      useDraftSaving({
        key: "test-form",
        debounceMs: 0,
      })
    );

    const testData = { name: "John", email: "john@example.com" };

    act(() => {
      result.current.saveDraft(testData);
    });

    const loaded = result.current.loadDraft();
    expect(loaded).toEqual(testData);
  });

  it("should clear draft data", () => {
    const { result } = renderHook(() =>
      useDraftSaving({
        key: "test-form",
        debounceMs: 0,
      })
    );

    const testData = { name: "John", email: "john@example.com" };

    act(() => {
      result.current.saveDraft(testData);
    });

    expect(result.current.hasDraft()).toBe(true);

    act(() => {
      result.current.clearDraft();
    });

    expect(result.current.hasDraft()).toBe(false);
  });

  it("should call onRestore when draft is restored", () => {
    const testData = { name: "John", email: "john@example.com" };
    const onRestore = jasmine.createSpy('onRestore');

    // Pre-populate localStorage
    localStorageMock.setItem(
      "draft_test-form",
      JSON.stringify({
        data: testData,
        timestamp: Date.now(),
        version: "1.0.0",
      })
    );

    renderHook(() =>
      useDraftSaving({
        key: "test-form",
        onRestore,
        debounceMs: 0,
      })
    );

    expect(onRestore).toHaveBeenCalledWith(testData);
  });

  it("should not restore expired drafts", () => {
    const testData = { name: "John", email: "john@example.com" };
    const onRestore = jasmine.createSpy('onRestore');

    // Pre-populate localStorage with expired data
    localStorageMock.setItem(
      "draft_test-form",
      JSON.stringify({
        data: testData,
        timestamp: Date.now() - 25 * 60 * 60 * 1000, // 25 hours ago
        version: "1.0.0",
      })
    );

    renderHook(() =>
      useDraftSaving({
        key: "test-form",
        onRestore,
        debounceMs: 0,
      })
    );

    expect(onRestore).not.toHaveBeenCalled();
  });
});