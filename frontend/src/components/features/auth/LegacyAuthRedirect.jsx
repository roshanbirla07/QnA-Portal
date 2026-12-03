import React from "react";
import { Navigate, useLocation } from "react-router-dom";

// /login and /signup used to be separate pages; keep old links and bookmarks working.
export default function LegacyAuthRedirect({ mode }) {
  const location = useLocation();
  return <Navigate replace to={{ pathname: "/auth", search: mode === "signup" ? "?mode=signup" : "" }} state={location.state} />;
}
