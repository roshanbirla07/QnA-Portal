import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import LegacyAuthRedirect from "./LegacyAuthRedirect";
import { signInLocation } from "../../../hooks/useSignInRedirect";

const Probe = () => {
  const location = useLocation();
  return <p data-testid="probe">{location.pathname + location.search}|{location.state?.from?.pathname || ""}</p>;
};
const renderAt = (entry) => render(<MemoryRouter initialEntries={[entry]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
  <Routes>
    <Route path="/login" element={<LegacyAuthRedirect />} />
    <Route path="/signup" element={<LegacyAuthRedirect mode="signup" />} />
    <Route path="/auth" element={<Probe />} />
  </Routes>
</MemoryRouter>);

test("old /login links land on the single sign-in page and keep the return path", () => {
  renderAt({ pathname: "/login", state: { from: { pathname: "/question/42" } } });
  expect(screen.getByTestId("probe")).toHaveTextContent("/auth|/question/42");
});

test("old /signup links open the sign-in page in create-account mode", () => {
  renderAt("/signup");
  expect(screen.getByTestId("probe")).toHaveTextContent("/auth?mode=signup|");
});

test("signInLocation always returns to the page the visitor was on", () => {
  const from = { pathname: "/topics/node-js", search: "?tab=new" };
  expect(signInLocation(from)).toEqual({ pathname: "/auth", search: "", state: { from } });
  expect(signInLocation(from, "signup").search).toBe("?mode=signup");
});
