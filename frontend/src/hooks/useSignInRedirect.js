import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";

// Send a signed-out visitor to the one sign-in page and bring them back to
// where they were (the question they tried to vote on, the topic they followed).
export const signInLocation = (location, mode) => ({
  pathname: "/auth",
  search: mode === "signup" ? "?mode=signup" : "",
  state: { from: location },
});

export default function useSignInRedirect() {
  const navigate = useNavigate();
  const location = useLocation();
  return useCallback((mode) => {
    const target = signInLocation(location, mode);
    navigate({ pathname: target.pathname, search: target.search }, { state: target.state });
  }, [navigate, location]);
}
