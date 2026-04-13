import { createContext, useContext } from "react";
import type { User } from "firebase/auth";

export interface UserData {
  role: 'admin' | 'retailer' | 'customer';
  status?: 'pending' | 'approved' | 'rejected';
  name?: string;
}

interface AuthContextType {
  user: User | null;
  userData: UserData | null; 
  isUserLoggedIn: boolean;
  loading: boolean;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  userData: null,
  isUserLoggedIn: false,
  loading: true,
});

export function useAuth() {
  return useContext(AuthContext);
}