
import axios from "axios";

const axiosClient = axios.create({
  baseURL: "/api",
  withCredentials: true,
});

// This function will be connected to AuthContext.
let unauthorizedHandler = null;

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
};

// Handle expired or invalid sessions.
axiosClient.interceptors.response.use(
  (response) => response,

  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";

    const isLogin = url.includes("/auth/login");
    const isRegister = url.includes("/auth/register");
    const isInitialMe = error.config?.skipAuthRedirect;

    if (
      status === 401 &&
      !isLogin &&
      !isRegister &&
      !isInitialMe
    ) {
      if (unauthorizedHandler) {
        unauthorizedHandler();
      }
    }

    return Promise.reject(error);
  }
);

export default axiosClient;
