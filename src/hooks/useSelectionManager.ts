import { useRef, useState, useCallback } from 'react';

interface UseSelectionManagerReturn<T> {
  selectedItems: Set<T>;
  selectedCount: number;
  isSelected: (item: T) => boolean;
  toggle: (item: T) => void;
  selectAll: (items: T[]) => void;
  clearAll: () => void;
  setSelection: (items: T[]) => void;
  getSelectedArray: () => T[];
}

export function useSelectionManager<T>(): UseSelectionManagerReturn<T> {
  const selectedItemsRef = useRef<Set<T>>(new Set());
  const [selectedCount, setSelectedCount] = useState(0);

  const isSelected = useCallback((item: T) => {
    return selectedItemsRef.current.has(item);
  }, []);

  const toggle = useCallback((item: T) => {
    if (selectedItemsRef.current.has(item)) {
      selectedItemsRef.current.delete(item);
    } else {
      selectedItemsRef.current.add(item);
    }
    setSelectedCount(selectedItemsRef.current.size);
  }, []);

  const selectAll = useCallback((items: T[]) => {
    selectedItemsRef.current = new Set(items);
    setSelectedCount(items.length);
  }, []);

  const clearAll = useCallback(() => {
    selectedItemsRef.current.clear();
    setSelectedCount(0);
  }, []);

  const setSelection = useCallback((items: T[]) => {
    selectedItemsRef.current = new Set(items);
    setSelectedCount(items.length);
  }, []);

  const getSelectedArray = useCallback(() => {
    return Array.from(selectedItemsRef.current);
  }, []);

  return {
    selectedItems: selectedItemsRef.current,
    selectedCount,
    isSelected,
    toggle,
    selectAll,
    clearAll,
    setSelection,
    getSelectedArray,
  };
}