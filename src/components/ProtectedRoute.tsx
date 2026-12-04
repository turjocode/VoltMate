import { cloneElement, useEffect, useState, type ReactElement,} from "react";
import { Navigate, useLocation } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL;

type UserRole = "seeker" | "provider" | "admin";

interface DashboardChildProps {
  accountRole?: UserRole;
}
interface ProtectedRouteProps {
  children: ReactElement<DashboardChildProps>;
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
  const location = useLocation();
  const [isChecking, setIsChecking] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [accountRole, setAccountRole] = useState<UserRole | undefined>();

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

        setAccountRole(result.data.role);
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

  if (!isAuthorized) {return (<Navigate to="/login" state={{ from: location }}replace/>);}

  return cloneElement(children, { accountRole });
}

export default ProtectedRoute;