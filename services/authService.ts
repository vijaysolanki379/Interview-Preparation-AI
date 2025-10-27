import { User } from '../types';

// --- MOCK AUTHENTICATION SERVICE ---
// In a real application, this file would contain your Firebase, Supabase, or other auth provider's logic.

let mockCurrentUser: User | null = null;
let onAuthStateChangedCallback: ((user: User | null) => void) | null = null;

// A simple mock of signing in with Google.
export const signInWithGoogle = (): Promise<User> => {
  return new Promise((resolve) => {
    // Simulate network delay
    setTimeout(() => {
      mockCurrentUser = {
        id: '12345-mock',
        name: 'Alex Doe',
        email: 'alex.doe@example.com',
        avatarUrl: 'https://picsum.photos/seed/alexdoe/100',
      };
      if (onAuthStateChangedCallback) {
          onAuthStateChangedCallback(mockCurrentUser);
      }
      resolve(mockCurrentUser);
    }, 1000);
  });
};

// A simple mock of signing out.
export const signOutUser = (): Promise<void> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            mockCurrentUser = null;
            if (onAuthStateChangedCallback) {
                onAuthStateChangedCallback(null);
            }
            resolve();
        }, 500);
    });
};

// A mock of the onAuthStateChanged listener.
// In a real Firebase app, this listener is called automatically when the user's auth state changes.
export const onAuthStateChanged = (callback: (user: User | null) => void): (() => void) => {
    onAuthStateChangedCallback = callback;
    // Immediately call with the current (or null) user to set initial state.
    callback(mockCurrentUser);

    // Return an "unsubscribe" function
    return () => {
        onAuthStateChangedCallback = null;
    };
};
