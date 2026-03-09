import { useAuth } from "@/api/auth.context";
import { Loader2 } from "lucide-react";
import { Navigate, Outlet, useLocation } from "react-router";
import { toast } from "sonner";

interface ProtectedRouteProps {
  isAdmin?: boolean;
  isUser?: boolean;
  redirectPath?: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  redirectPath = "/login",
  isUser,
  isAdmin,
}) => {
  const {
    isAuthenticated,
    isLoading,
    isAdminAuthenticated,
    isUserAuthenticated,
  } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        Loading...
        <Loader2 className="ml-3 h-4 w-4 animate-spin md:h-8 md:w-8" />
      </div>
    );
  }
  if (isAdmin) {
    if (!isAdminAuthenticated) {
      toast.error("You are not permitted to view this page", {
        description: "Please sign in as an admin",
      });
      return <Navigate to={redirectPath} state={{ from: location }} replace />;
    }
  }
  if (!isAuthenticated) {
    toast.error("You are not authenticated.", {
      description: "Please sign in",
    });
    return <Navigate to={redirectPath} state={{ from: location }} replace />;
  }
  if (isUser) {
    if (!isUserAuthenticated) {
      toast.error("You are not permitted to view this page", {
        description: "Please sign in",
      });
      return <Navigate to={redirectPath} state={{ from: location }} replace />;
    }
  }

  return <Outlet />;
};
export default ProtectedRoute;
