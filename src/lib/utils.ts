/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility to merge tailwind classes.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Simple persistent storage service using localStorage.
 * Designed to be easily replaced by Firebase.
 */
export const storage = {
  get: <T>(key: string): T[] => {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  },
  save: <T>(key: string, data: T[]): void => {
    localStorage.setItem(key, JSON.stringify(data));
  },
  add: <T extends { id: string }>(key: string, item: T): void => {
    const items = storage.get<T>(key);
    items.push(item);
    storage.save(key, items);
  },
  update: <T extends { id: string }>(key: string, id: string, updates: Partial<T>): void => {
    const items = storage.get<T>(key);
    const index = items.findIndex(i => i.id === id);
    if (index !== -1) {
      items[index] = { ...items[index], ...updates };
      storage.save(key, items);
    }
  },
  delete: (key: string, id: string): void => {
    const items = storage.get<{ id: string }>(key);
    storage.save(key, items.filter(i => i.id !== id));
  }
};
