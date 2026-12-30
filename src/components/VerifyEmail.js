import React, { useState } from "react";
import { sendEmailVerification } from "firebase/auth";
import { useDispatch, useSelector } from "react-redux";
import { auth } from "../utils/Firebase";
import { authErrorMessage } from "../utils/authErrors";
import { addUser } from "../utils/userSlice";
import Layout from "./Layout";

const VerifyEmail = () => {
  const user = useSelector((store) => store.user);
  const dispatch = useDispatch();
  const [message, setMessage] = useState(null);

  const checkVerified = async () => {
    try {
      await auth.currentUser.reload();
      if (auth.currentUser.emailVerified) {
        dispatch(addUser(auth.currentUser));
      } else {
        setMessage("Your email is not verified yet. Open the link in the email first.");
      }
    } catch (error) {
      setMessage(authErrorMessage(error));
    }
  };

  const resend = async () => {
    try {
      await sendEmailVerification(auth.currentUser);
      setMessage("Verification email sent. Check your spam folder too.");
    } catch (error) {
      setMessage(authErrorMessage(error));
    }
  };

  return (
    <Layout>
      <div className="flex items-center flex-1 py-10 page-x">
        <div className="text-center card">
          <h1 className="mb-4 text-2xl font-bold">Verify your email</h1>
          <p className="mb-6 text-gray-300">
            Open the verification link sent to <b className="break-all">{user.email}</b>, then come back here.
          </p>
          <button
            className="w-full mb-3 btn-primary"
            onClick={checkVerified}
          >
            I have verified my email
          </button>
          <button className="w-full btn-secondary" onClick={resend}>
            Resend email
          </button>
          {message && <p className="mt-4 text-orange-300" role="status">{message}</p>}
        </div>
      </div>
    </Layout>
  );
};

export default VerifyEmail;
