/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from "react";
import { AuthService } from "./auth.service";
import { useCurrentAdmin, useCurrentUser } from "./hooks/auth.hook";
import { User } from "./hooks/user.hook";
import { Loader2 } from "lucide-react";

interface AuthContextType {
  user: User | null;
  admin: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isUserAuthenticated: boolean;
  isAdminAuthenticated: boolean;
  error: Error | null;
  isFlagged: boolean | undefined;
  isApproved: boolean | undefined;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  admin: null,
  isLoading: true,
  isAuthenticated: false,
  isUserAuthenticated: false,
  isAdminAuthenticated: false,
  error: null,
  isFlagged: false,
  isApproved: false,
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isInitialized, setIsInitialized] = useState(false);

  const {
    data: user,
    isLoading: userIsLoading,
    error: userError,
  } = useCurrentUser();
  const {
    data: admin,
    isLoading: adminIsLoading,
    error: adminError,
  } = useCurrentAdmin();

  const isLoading = userIsLoading || adminIsLoading || !isInitialized;
  const error = userError || adminError;

  const isUserAuthenticated = !!user && AuthService.isUserAuthenticated();
  const isAdminAuthenticated = !!admin && AuthService.isAdminAuthenticated();
  const isAuthenticated = isUserAuthenticated || isAdminAuthenticated;

  useEffect(() => {
    setIsInitialized(true);
  }, [user, admin]);

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-4 w-4 animate-spin md:h-6 md:w-6" />
      </div>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        user: user || null,
        admin: admin || null,
        isLoading,
        isAuthenticated,
        isUserAuthenticated,
        isAdminAuthenticated,
        error: error || null,
        isFlagged: user?.isFlagged,
        isApproved: user?.isApproved,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
