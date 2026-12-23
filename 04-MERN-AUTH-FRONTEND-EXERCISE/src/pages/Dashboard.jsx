
import { useState } from "react";
import { useNavigate } from "react-router";

import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
  const {
    user,
    logout,
    reloadProfile,
  } = useAuth();

  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleLogout = async () => {
    await logout();

    navigate("/login", { replace: true });
  };

  const handleReload = async () => {
    setLoading(true);
    setMessage("");

    try {
      await reloadProfile();
      setMessage("Profile refreshed successfully.");
    } catch (error) {
      if (!error.response) {
        setMessage(
          "Cannot reach the server. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return <h2>Loading profile...</h2>;
  }

  const heading =
    user.role === "ADMIN"
      ? "Admin Dashboard"
      : "Customer Dashboard";

  return (
    <div className="container">
      <h1>{heading}</h1>

      <h2>Welcome, {user.name}!</h2>

      <div className="profile">
        <p><strong>Name:</strong> {user.name}</p>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Age:</strong> {user.age}</p>
        <p><strong>Role:</strong> {user.role}</p>
      </div>

      {message && <p>{message}</p>}

      <button onClick={handleReload} disabled={loading}>
        {loading ? "Loading..." : "Reload profile"}
      </button>

      <button onClick={handleLogout}>
        Logout
      </button>
    </div>
  );
};

export default Dashboard;
