import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Welcome from "./Welcome";
import { apiConnector } from "../../../services/apiConnector";

jest.mock("../../../services/apiConnector", () => ({ apiConnector: jest.fn() }));
jest.mock("../../../services/apis", () => ({ PROFILES_ROUTER: "/profiles", TOPICS_ROUTER: "/topics", DEVELOPER_PROFILES_ROUTER: "/dev" }));

const topics = ["node-js", "typescript", "system-design", "react", "kafka"].map((slug) => ({ slug, name: slug }));
const onboarding = (overrides = {}) => ({ data: { data: { status: "pending", intents: [], followedTopics: [], suggestedTopics: ["typescript"], linkedPlatforms: ["github"], ...overrides } } });

const renderWelcome = () => render(<MemoryRouter initialEntries={["/welcome"]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
  <Routes><Route path="/welcome" element={<Welcome />} /><Route path="/" element={<h1>Home</h1>} /></Routes>
</MemoryRouter>);

beforeEach(() => {
  apiConnector.mockReset();
  apiConnector.mockImplementation((method, url) => {
    if (method === "GET" && url === "/profiles/me/onboarding") return Promise.resolve(onboarding());
    if (method === "GET" && url === "/topics") return Promise.resolve({ data: { data: topics } });
    if (method === "PATCH") return Promise.resolve(onboarding({ status: "completed" }));
    return Promise.resolve({ data: { data: {} } });
  });
});

test("suggested topics come first and are preselected; three are needed to continue", async () => {
  renderWelcome();
  const first = await screen.findByRole("button", { name: "typescript" });
  expect(first).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("button", { name: "Pick 2 more" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "node-js" }));
  fireEvent.click(screen.getByRole("button", { name: "react" }));
  fireEvent.click(screen.getByRole("button", { name: "Find a job" }));
  fireEvent.click(screen.getByRole("button", { name: "Continue · 3 picked" }));
  await screen.findByRole("heading", { name: "Show what you've built" });
  expect(apiConnector).toHaveBeenCalledWith("PATCH", "/profiles/me/onboarding", { topics: ["typescript", "node-js", "react"], intents: ["jobs"] });
});

test("linking a profile, then finishing, marks onboarding complete and opens the For you feed", async () => {
  renderWelcome();
  fireEvent.click(await screen.findByRole("button", { name: "node-js" }));
  fireEvent.click(screen.getByRole("button", { name: "react" }));
  fireEvent.click(screen.getByRole("button", { name: "Continue · 3 picked" }));
  fireEvent.change(await screen.findByLabelText("LeetCode username"), { target: { value: "aditi_codes" } });
  fireEvent.click(screen.getAllByRole("button", { name: "Link" })[0]);
  await waitFor(() => expect(apiConnector).toHaveBeenCalledWith("PUT", "/dev/me/accounts/leetcode", { handle: "aditi_codes" }));
  fireEvent.click(screen.getByRole("button", { name: "Continue" }));
  fireEvent.click(await screen.findByRole("button", { name: "Go to my feed" }));
  await screen.findByRole("heading", { name: "Home" });
  expect(apiConnector).toHaveBeenCalledWith("PATCH", "/profiles/me/onboarding", { complete: true });
});

test("skip is always available and records the choice", async () => {
  renderWelcome();
  fireEvent.click(await screen.findByRole("button", { name: "Skip for now" }));
  await screen.findByRole("heading", { name: "Home" });
  expect(apiConnector).toHaveBeenCalledWith("PATCH", "/profiles/me/onboarding", { skip: true });
});
