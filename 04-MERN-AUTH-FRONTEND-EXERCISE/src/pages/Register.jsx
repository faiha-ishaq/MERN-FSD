
import { useState } from "react";
import { Link, useNavigate } from "react-router";

import { registerUser } from "../api/authApi";

import {
  validateName,
  validateEmail,
  validatePassword,
  validateAge,
} from "../utils/validators";

const Register = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    age: "",
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setServerError("");
    setErrors({});

    const validationErrors = {
      name: validateName(form.name),
      email: validateEmail(form.email),
      password: validatePassword(form.password),
      age: validateAge(form.age),
    };

    const filteredErrors = Object.fromEntries(
      Object.entries(validationErrors).filter(
        ([key, value]) => value !== ""
      )
    );

    if (Object.keys(filteredErrors).length > 0) {
      setErrors(filteredErrors);
      return;
    }

    setLoading(true);

    try {
      await registerUser({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        age: Number(form.age),
      });

      navigate("/login", {
        replace: true,
        state: {
          message: "Registration successful. Please log in.",
        },
      });
    } catch (error) {
      if (error.response) {
        const data = error.response.data;

        setServerError(data.message || "Registration failed");

        if (error.response.status === 400 && data.errors) {
          if (Array.isArray(data.errors)) {
            setErrors({
              server: data.errors.map((item) =>
                typeof item === "string"
                  ? item
                  : item.message || JSON.stringify(item)
              ),
            });
          } else {
            setErrors({ server: [JSON.stringify(data.errors)] });
          }
        }
      } else {
        setServerError(
          "Cannot reach the server. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1>Register</h1>

      <form onSubmit={handleSubmit}>
        <label>Name</label>
        <input
          type="text"
          name="name"
          value={form.name}
          onChange={handleChange}
        />
        {errors.name && <p className="error">{errors.name}</p>}

        <label>Email</label>
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
        />
        {errors.email && <p className="error">{errors.email}</p>}

        <label>Password</label>
        <input
          type="password"
          name="password"
          value={form.password}
          onChange={handleChange}
        />
        {errors.password && (
          <p className="error">{errors.password}</p>
        )}

        <label>Age</label>
        <input
          type="number"
          name="age"
          value={form.age}
          onChange={handleChange}
        />
        {errors.age && <p className="error">{errors.age}</p>}

        {serverError && (
          <p className="error">{serverError}</p>
        )}

        {errors.server?.map((item, index) => (
          <p className="error" key={index}>
            {item}
          </p>
        ))}

        <button type="submit" disabled={loading}>
          {loading ? "Please wait..." : "Register"}
        </button>
      </form>

      <p>
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  );
};

export default Register;
