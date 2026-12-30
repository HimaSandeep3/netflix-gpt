import React, { useEffect, useState } from "react";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { useDispatch, useSelector } from "react-redux";
import { auth } from "../utils/Firebase";
import { addUser, removeUser } from "../utils/userSlice";
import Browse from "./Browse";
import Login from "./Login";
import Logo from "./Logo";
import NotFound from "./NotFound";
import VerifyEmail from "./VerifyEmail";

const LoginPage = () => {
  const user = useSelector((store) => store.user);
  return user ? <Navigate to="/browse" replace /> : <Login />;
};

const BrowsePage = () => {
  const user = useSelector((store) => store.user);
  if (!user) return <Navigate to="/" replace />;
  return user.emailVerified ? <Browse /> : <VerifyEmail />;
};

const appRouter = createBrowserRouter([
  { path: "/", element: <LoginPage /> },
  { path: "/browse", element: <BrowsePage /> },
  { path: "*", element: <NotFound /> },
]);

const Body = () => {
  const dispatch = useDispatch();
  const [authReady, setAuthReady] = useState(false);

  useEffect(
    () =>
      onAuthStateChanged(auth, (user) => {
        dispatch(user ? addUser(user) : removeUser());
        setAuthReady(true);
      }),
    [dispatch]
  );

  if (!authReady) {
    return (
      <div role="status" aria-label="Loading" className="flex items-center justify-center min-h-screen animate-pulse">
        <Logo />
      </div>
    );
  }
  return <RouterProvider router={appRouter} />;
};

export default Body;
