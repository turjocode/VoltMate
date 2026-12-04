import { useEffect, useState, type ReactNode } from "react";
import { Navigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL;

type UserRole = "seeker" | "provider" | "admin";

interface ProtectedRouteProps {
  children: ReactNode;
  role: UserRole;
}

interface UserResponse {
  success: boolean;
  data?: {
    id: string;
    role: UserRole;
  };
}

function ProtectedRoute({ children, role }: ProtectedRouteProps) {
  const [isChecking, setIsChecking] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const verifySession = async () => {
      const token = localStorage.getItem("voltmate_token");

      if (!token) {
        setIsChecking(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result: UserResponse = await response.json();

        if (!response.ok || !result.success || !result.data) {
          throw new Error("Invalid session");
        }

        const hasAccess =
          result.data.role === role || (role === "seeker" && result.data.role === "provider");

        if (!hasAccess) {
          setIsAuthorized(false);
          return;
        }

        setIsAuthorized(true);
      } catch {
        localStorage.removeItem("voltmate_token");
        localStorage.removeItem("voltmate_user");
      } finally {
        setIsChecking(false);
      }
    };

    verifySession();
  }, [role]);

  if (isChecking) {
    return <p>Verifying your session...</p>;
  }

  if (!isAuthorized) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

export default ProtectedRoute;