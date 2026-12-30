import React, { useState } from "react";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { useDispatch } from "react-redux";
import { auth } from "../utils/Firebase";
import { authErrorMessage } from "../utils/authErrors";
import { APP_NAME } from "../utils/constants";
import { addUser } from "../utils/userSlice";
import { PASSWORD_RULES, validateEmail, validateSignIn, validateSignUp } from "../utils/Validate";
import Layout from "./Layout";

const TITLES = { signIn: "Sign In", signUp: "Sign Up", reset: "Reset Password" };
const INPUT_CLASS = 
  "block w-full px-4 py-3 mb-4 text-base border rounded-lg bg-white/5 border-white/10 placeholder:text-gray-400 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500";
const LINK_CLASS = "font-semibold text-orange-400 hover:underline";

const Login = () => {
  const dispatch = useDispatch();
  const [mode, setMode] = useState("signIn");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const switchMode = (newMode) => {
    setMode(newMode);
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const validate = () => {
    if (mode === "signUp") return validateSignUp(email.trim(), password, fullName);
    if (mode === "signIn") return validateSignIn(email.trim(), password);
    return validateEmail(email.trim());
  };

  const signUp = async () => {
    const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password);
    try {
      await updateProfile(user, { displayName: fullName.trim() });
      dispatch(addUser(user));
      await sendEmailVerification(user);
    } catch (error) {
      // The account exists by now, and the verification screen can resend the email
      console.error("Could not finish account setup:", error.code);
    }
  };

  const resetPassword = async () => {
    await sendPasswordResetEmail(auth, email.trim());
    setMode("signIn");
    setSuccessMsg("If an account exists for that email, a password reset link has been sent.");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMsg(null);
    const invalid = validate();
    setErrorMsg(invalid);
    if (invalid) return;

    setSubmitting(true);
    try {
      if (mode === "signUp") await signUp();
      else if (mode === "signIn") await signInWithEmailAndPassword(auth, email.trim(), password);
      else await resetPassword();
    } catch (error) {
      setErrorMsg(authErrorMessage(error));
    }
    setSubmitting(false);
  };

  return (
    <Layout>
      <div className="flex flex-col items-center justify-center flex-1 gap-8 py-10 page-x lg:flex-row lg:gap-20">
        <div className="max-w-xl text-center lg:text-left">
          <p className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-6xl">
            Find your next <span className="text-orange-500">favorite movie</span>
          </p>
          <p className="mt-3 text-gray-300 text-balance sm:text-lg lg:mt-5">
            Watch trailers, or describe what you feel like watching and let AI pick for you.
          </p>
        </div>
        <div className="card lg:mx-0">
          <h1 className="mb-6 text-2xl font-bold sm:text-3xl">{TITLES[mode]}</h1>
          <form onSubmit={handleSubmit} noValidate>
            {mode === "signUp" && (
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full Name"
                aria-label="Full Name"
                autoComplete="name"
                className={INPUT_CLASS}
              />
            )}
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              aria-label="Email"
              autoComplete="email"
              className={INPUT_CLASS}
            />
            {mode !== "reset" && (
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                aria-label="Password"
                autoComplete={mode === "signUp" ? "new-password" : "current-password"}
                className={INPUT_CLASS}
              />
            )}
            {mode === "signUp" && <p className="mb-4 text-sm text-gray-400">{PASSWORD_RULES}</p>}
            {errorMsg && <p role="alert" className="mb-4 text-sm font-semibold text-red-400">{errorMsg}</p>}
            {successMsg && <p role="status" className="mb-4 text-sm font-semibold text-green-400">{successMsg}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 btn-primary"
            >
              {mode === "reset" ? "Send Password Reset Email" : TITLES[mode]}
            </button>
          </form>
          <div className="mt-4 space-y-3 text-sm text-gray-400">
            {mode === "signIn" ? (
              <>
                <p>
                  New to {APP_NAME}?{" "}
                  <button type="button" className={LINK_CLASS} onClick={() => switchMode("signUp")}>
                    Sign Up now.
                  </button>
                </p>
                <button type="button" className={LINK_CLASS} onClick={() => switchMode("reset")}>
                  Forgot Password?
                </button>
              </>
            ) : (
              <p>
                Already a member?{" "}
                <button type="button" className={LINK_CLASS} onClick={() => switchMode("signIn")}>
                  Sign In now.
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Login;
