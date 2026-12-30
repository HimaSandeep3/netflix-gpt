const AUTH_ERRORS = {
  "auth/email-already-in-use": "Email already exists",
  "auth/invalid-credential": "Invalid Email or Password",
  "auth/invalid-login-credentials": "Invalid Email or Password",
  "auth/user-not-found": "Invalid Email or Password",
  "auth/wrong-password": "Invalid Email or Password",
  "auth/invalid-email": "Invalid Email",
  "auth/user-disabled": "This account has been disabled",
  "auth/weak-password": "Password is too weak",
  "auth/network-request-failed": "Network error. Check your connection and try again.",
  "auth/too-many-requests": "Too many attempts. Please try again later.",
};

export const authErrorMessage = (error) =>
  AUTH_ERRORS[error.code] ?? "Something went wrong. Please try again.";
