
export const validateName = (name) => {
  if (!name.trim()) {
    return "Name is required";
  }

  return "";
};

export const validateEmail = (email) => {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!email.trim()) {
    return "Email is required";
  }

  if (!emailPattern.test(email)) {
    return "Please enter a valid email address";
  }

  return "";
};

export const validatePassword = (password) => {
  if (!password) {
    return "Password is required";
  }

  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }

  if (!/[A-Z]/.test(password)) {
    return "Password must contain an uppercase letter";
  }

  if (!/[a-z]/.test(password)) {
    return "Password must contain a lowercase letter";
  }

  if (!/[^A-Za-z0-9]/.test(password)) {
    return "Password must contain a special character";
  }

  return "";
};

export const validateAge = (age) => {
  if (age === "") {
    return "Age is required";
  }

  const numberAge = Number(age);

  if (!Number.isInteger(numberAge) || numberAge < 18) {
    return "Age must be a whole number of 18 or above";
  }

  return "";
};
