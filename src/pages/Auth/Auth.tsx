import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Auth.css";

const API_URL = import.meta.env.VITE_API_URL;

interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "seeker" | "provider" | "admin";
  isVerified: boolean;
}

interface AuthResponse {
  success: boolean;
  message: string;
  errors?: {message: string; path: (string | number)[];}[];
  data?: {user: AuthUser; token: string;};
}

function Auth() {
  const navigate = useNavigate();
  const location = useLocation();

  const [isRegistering, setIsRegistering] = useState(
    location.pathname === "/signup"
  );

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setIsRegistering(location.pathname === "/signup");
    setError("");
  }, [location.pathname]);

  const switchToRegister = () => {
    setIsRegistering(true);
    setError("");
    navigate("/signup");
  };

  const switchToLogin = () => {
    setIsRegistering(false);
    setError("");
    navigate("/login");
  };

  const saveSession = (data: AuthResponse["data"]) => {
    if (!data) {
      throw new Error("Invalid server response");
    }

    localStorage.setItem("voltmate_token", data.token);
    localStorage.setItem("voltmate_user", JSON.stringify(data.user));

    const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;

    navigate(from || `/${data.user.role}/dashboard`, { replace: true });
  };

  const handleLogin = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const result: AuthResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Login failed");
      }

      saveSession(result.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to connect to server"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, phone, password, agreedToTerms,}),
      });

      const result: AuthResponse = await response.json();

      if (!response.ok || !result.success) {
        const validationMessage = result.errors ?.map((issue) => issue.message).join(", ");

      throw new Error(validationMessage || result.message || "Registration failed");
      }

      saveSession(result.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to connect to server"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <Link to="/" className="auth-home-button">
        <i className="fa-solid fa-arrow-left"></i>
        Back to Home
      </Link>

      <div className={`auth-container ${isRegistering ? "active" : ""}`}>
        <div className="auth-form-box auth-login">
          <form onSubmit={handleLogin}>
            <h1>Login</h1>
            <p className="auth-subtitle">Welcome back to VoltMate.</p>

            <div className="auth-input-box">
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
              <i className="fa-solid fa-envelope"></i>
            </div>

            <div className="auth-input-box">
              <input
                type={showLoginPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button type="button" className="auth-password-toggle" onClick={() => setShowLoginPassword((prev) => !prev)} aria-label={showLoginPassword ? "Hide password" : "Show password"} aria-pressed={showLoginPassword}><i className={`fa-solid ${showLoginPassword ? "fa-eye-slash" : "fa-eye"}`}></i></button>
            </div>

            <div className="auth-forgot">
              <a href="/forgot-password">Forgot password?</a>
            </div>

            {error && (
              <p role="alert" style={{ color: "#ff9999", fontSize: "12px" }}>
                {error}
              </p>
            )}

            <button type="submit" className="auth-btn" disabled={isLoading}>
              {isLoading ? "Please wait..." : "Login"}
            </button>
          </form>
        </div>

        <div className="auth-form-box auth-register">
          <form onSubmit={handleRegister}>
            <h1>Registration</h1>
            <p className="auth-subtitle">Create your VoltMate account.</p>

            <div className="auth-input-box">
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                required
              />
              <i className="fa-solid fa-user"></i>
            </div>

            <div className="auth-input-box">
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
              <i className="fa-solid fa-envelope"></i>
            </div>

            <div className="auth-input-box">
              <input
                type="tel"
                placeholder="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoComplete="tel"
                required
              />
              <i className="fa-solid fa-phone"></i>
            </div>

            <div className="auth-input-box">
              <input
                type={showRegisterPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                minLength={8}
                required
              />
              <button type="button" className="auth-password-toggle" onClick={() => setShowRegisterPassword((prev) => !prev)} aria-label={showRegisterPassword ? "Hide password" : "Show password"} aria-pressed={showRegisterPassword}><i className={`fa-solid ${showRegisterPassword ? "fa-eye-slash" : "fa-eye"}`}></i></button>
            </div>
            <p className="auth-password-hint">Minimum 8 characters, including uppercase, lowercase, a number, and a special character.</p>

            <div className="auth-terms-agreement">
              <input
                type="checkbox"
                id="agreeToTerms"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                required
              />

            <label htmlFor="agreeToTerms">
              I agree to the{" "}
              <Link to="/terms-and-conditions" target="_blank">Terms & Conditions</Link>
            </label>
            </div>

            {error && (
              <p role="alert" style={{ color: "#ff9999", fontSize: "12px" }}>
                {error}
              </p>
            )}

            <button type="submit" className="auth-btn" disabled={isLoading || !agreedToTerms}>
              {isLoading ? "Please wait..." : "Register"}
            </button>
          </form>
        </div>

        <div className="auth-toggle-box">
          <div className="auth-toggle-panel auth-toggle-left">
            <h1>Welcome Back!</h1>
            <p>New to VoltMate? Create an account and stay powered.</p>
            <button
              type="button"
              className="auth-btn auth-register-btn"
              onClick={switchToRegister}
            >
              Register
            </button>
          </div>

          <div className="auth-toggle-panel auth-toggle-right">
            <h1>Hello, Welcome!</h1>
            <p>Already have an account? Sign in and get connected.</p>
            <button
              type="button"
              className="auth-btn auth-login-btn"
              onClick={switchToLogin}
            >
              Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Auth;