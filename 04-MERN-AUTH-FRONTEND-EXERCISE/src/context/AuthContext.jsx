
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { useNavigate } from "react-router";

import {
  loginUser,
  logoutUser,
  getProfile,
} from "../api/authApi";

import { setUnauthorizedHandler } from "../api/axios";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");

  const navigate = useNavigate();

  // Restore the login session when the app starts.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
      setStatus("guest");

      navigate("/login", {
        replace: true,
        state: {
          message: "Session expired. Please log in again.",
        },
      });
    });

    const restoreSession = async () => {
      try {
        const response = await getProfile({
          skipAuthRedirect: true,
        });

        const profile =
          response.data.data?.user || response.data.data;

        setUser(profile);
        setStatus("authenticated");
      } catch (error) {
        setUser(null);
        setStatus("guest");
      }
    };

    restoreSession();

    return () => {
      setUnauthorizedHandler(null);
    };
  }, []);

  // Login
  const login = async (email, password) => {
    const response = await loginUser({
      email,
      password,
    });

    const loggedInUser =
      response.data.data?.user || response.data.data;

    setUser(loggedInUser);
    setStatus("authenticated");

    return response;
  };

  // Logout
  const logout = async () => {
    try {
      await logoutUser();
    } catch (error) {
      console.log("Logout API failed. Clearing local state.");
    } finally {
      setUser(null);
      setStatus("guest");
    }
  };

  // Reload profile
  const reloadProfile = async () => {
    const response = await getProfile();

    const profile =
      response.data.data?.user || response.data.data;

    setUser(profile);
    setStatus("authenticated");

    return profile;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        status,
        login,
        logout,
        reloadProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
