
import { useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router";

import { useAuth } from "../context/AuthContext";

import { validateEmail } from "../utils/validators";

const Login = () => {
  const { login } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [loading, setLoading] = useState(false);

  const successMessage = location.state?.message;

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setEmailError("");

    const validationError = validateEmail(email);

    if (validationError) {
      setEmailError(validationError);
      return;
    }

    if (!password) {
      setError("Password is required");
      return;
    }

    setLoading(true);

    try {
      await login(email.trim(), password);

      navigate("/dashboard", { replace: true });
    } catch (error) {
      if (error.response) {
        setError(
          error.response.data.message || "Login failed"
        );
      } else {
        setError(
          "Cannot reach the server. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1>Login</h1>

      {successMessage && (
        <p className="success">{successMessage}</p>
      )}

      <form onSubmit={handleSubmit}>
        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        {emailError && (
          <p className="error">{emailError}</p>
        )}

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <p className="error">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Please wait..." : "Login"}
        </button>
      </form>

      <p>
        Don't have an account? <Link to="/register">Register</Link>
      </p>
    </div>
  );
};

export default Login;
