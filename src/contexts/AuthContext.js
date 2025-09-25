"use client";

import { useSession, signOut } from "next-auth/react";
import { createContext, useReducer, useContext, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";


const AuthContext = createContext();

const initialState = {
  user: null,    // no user at start
  loading: true, // loading state
  isAuthenticated: false,
};

function authReducer(state, action) {
  switch (action.type) {
    case "LOGIN":
      return { ...state, user: action.payload, loading: false, isAuthenticated: true };
    case "LOGOUT":
      return { ...state, user: null, loading: false, isAuthenticated: false };
    case "LOADING":
      return { ...state, loading: true };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {

  const { data: session, status } = useSession();
  const [state, dispatch] = useReducer(authReducer, initialState);
  const pathname = usePathname();

  const previousStatus = useRef(status);
  const publicRoutes = ["/auth/login", "/auth/signup", "/auth/forgot-password", "/auth/reset-password", "/", "/about", "/features", "/faqs",]


  useEffect(() => {


    if (status === "loading") {
      dispatch({ type: "LOADING" });
    } else if (session?.user) {
      dispatch({ type: "LOGIN", payload: session.user });
    } else {
      dispatch({ type: "LOGOUT" });

    if (previousStatus.current === "authenticated" && status === "unauthenticated") {
      const isPublic = publicRoutes.includes(pathname);
      
      // We only force a redirect if the user is on a protected page.
      if (!isPublic) {
        // This signOut call is now safe from the race condition.
        signOut({ callbackUrl: "/auth/login?error=SessionExpired" });
      }
    }

    // IMPORTANT: Update the ref for the next render cycle.
    previousStatus.current = status;
    }
  }, [session, status, pathname]);


  return (
    <AuthContext.Provider value={{ state, dispatch }}>
      {children}
    </AuthContext.Provider>
  );
}

// A custom hook for easy access
export const useAuth = () => useContext(AuthContext);
