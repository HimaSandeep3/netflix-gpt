import { fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import appStore from "../utils/appStore";
import Login from "./Login";

jest.mock("firebase/auth", () => ({
  createUserWithEmailAndPassword: jest.fn(),
  sendEmailVerification: jest.fn(),
  sendPasswordResetEmail: jest.fn(),
  signInWithEmailAndPassword: jest.fn(),
  signOut: jest.fn(),
  updateProfile: jest.fn(),
}));
jest.mock("../utils/Firebase", () => ({ auth: {} }));

const fill = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const click = (name) => fireEvent.click(screen.getByRole("button", { name }));

beforeEach(() => {
  render(
    <Provider store={appStore}>
      <Login />
    </Provider>
  );
});

test("sign-in accepts a password that breaks the sign-up rules and explains a failure", async () => {
  signInWithEmailAndPassword.mockRejectedValue({ code: "auth/invalid-credential" });
  fill("Email", "me+films@example.technology");
  fill("Password", "old");
  click("Sign In");

  expect(await screen.findByText("Invalid Email or Password")).toBeInTheDocument();
  expect(signInWithEmailAndPassword).toHaveBeenCalledWith({}, "me+films@example.technology", "old");
});

test("sign-up explains the password rules without calling Firebase", async () => {
  click("Sign Up now.");
  fill("Full Name", "Hima");
  fill("Email", "me@example.com");
  fill("Password", "weak");
  click("Sign Up");

  expect(await screen.findByText(/Invalid Password. At least 8 characters/)).toBeInTheDocument();
  expect(createUserWithEmailAndPassword).not.toHaveBeenCalled();
});

test.each(["O'Brien", "\u0939\u093F\u092E\u093E", "\u0C39\u0C3F\u0C2E"])("sign-up accepts the name %s", async (name) => {
  const user = { uid: "1", email: "me@example.com" };
  createUserWithEmailAndPassword.mockResolvedValue({ user });
  click("Sign Up now.");
  fill("Full Name", name);
  fill("Email", "me@example.com");
  fill("Password", "MovieNight2026");
  click("Sign Up");

  await screen.findByRole("button", { name: "Sign Up" });
  await new Promise((resolve) => setTimeout(resolve));
  expect(updateProfile).toHaveBeenCalledWith(user, { displayName: name });
  expect(sendEmailVerification).toHaveBeenCalledWith(user);
});
