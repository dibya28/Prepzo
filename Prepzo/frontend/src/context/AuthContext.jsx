
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from "firebase/auth";

import { auth } from "../firebase";

const AuthContext = createContext(null);

const googleProvider = new GoogleAuthProvider();

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [backendReady, setBackendReady] = useState(false);
  const [syncError, setSyncError] = useState(null);

  // Synchronize Firebase user with Spring Boot and MySQL
  const syncUserWithBackend = async (user) => {
    const idToken = await user.getIdToken();

    const response = await fetch(
      `${API_BASE_URL}/api/users/sync`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${idToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        errorText || `User synchronization failed: ${response.status}`
      );
    }

    return await response.json();
  };

  // Email and password signup
  const signup = async (name, email, password) => {
    const result = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    await updateProfile(result.user, {
      displayName: name,
    });

    await result.user.getIdToken(true);

    return result.user;
  };

  // Email and password login
  const login = async (email, password) => {
    const result = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    return result.user;
  };

  // Google login
  const loginWithGoogle = async () => {
    const result = await signInWithPopup(
      auth,
      googleProvider
    );

    return result.user;
  };

  // Forgot password
  const resetPassword = async (email) => {
    return await sendPasswordResetEmail(auth, email);
  };

  // Logout
  const logout = async () => {
    return await signOut(auth);
  };

  // Listen for authentication changes and sync with backend
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      async (user) => {
        setCurrentUser(user);
        setBackendReady(false);
        setSyncError(null);

        if (!user) {
          setLoading(false);
          return;
        }

        try {
          await syncUserWithBackend(user);
          setBackendReady(true);
        } catch (error) {
          console.error("Backend user sync failed:", error);
          setSyncError(error.message);
        } finally {
          setLoading(false);
        }
      }
    );

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    loading,
    backendReady,
    syncError,
    signup,
    login,
    loginWithGoogle,
    resetPassword,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

// Custom hook
export function useAuth() {
  return useContext(AuthContext);
}
