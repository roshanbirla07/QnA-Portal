import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { apiConnector } from "../../../services/apiConnector";
import { DEVELOPER_PROFILES_ROUTER, PROFILES_ROUTER, TOPICS_ROUTER } from "../../../services/apis";
import PageState from "../../common/PageState";
import "./Welcome.css";

export const ONBOARDING_URL = `${PROFILES_ROUTER}/me/onboarding`;
export const MIN_TOPICS = 3;
const INTENTS = [["learn", "Learn"], ["help", "Help others"], ["jobs", "Find a job"]];
const PLATFORMS = [["leetcode", "LeetCode", "Rating, solved count, badges"], ["codeforces", "Codeforces", "Rating and contest history"], ["medium", "Medium", "Your latest articles"]];
const STEP_TITLES = ["Pick your topics", "Show what you've built", "Your feed is ready"];

const safeReturn = (from) => (from?.pathname?.startsWith("/") && !from.pathname.startsWith("//") && from.pathname !== "/welcome"
  ? from.pathname + (from.search || "") : "/?tab=For+You");

export default function Welcome() {
  const navigate = useNavigate();
  const location = useLocation();
  const [step, setStep] = useState(1);
  const [state, setState] = useState("loading");
  const [topics, setTopics] = useState([]);
  const [picked, setPicked] = useState([]);
  const [intents, setIntents] = useState([]);
  const [linked, setLinked] = useState([]);
  const [handles, setHandles] = useState({});
  const [busy, setBusy] = useState(""), [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([apiConnector("GET", ONBOARDING_URL), apiConnector("GET", TOPICS_ROUTER, null, null, { limit: 30 })]).then(([onboarding, topicList]) => {
      if (!active) return;
      const data = onboarding.data.data;
      const suggested = data.suggestedTopics || [];
      const list = topicList.data.data || [];
      const known = new Set(list.map((topic) => topic.slug));
      // Show suggested topics first so GitHub-based picks are visible without scrolling.
      setTopics([...suggested.filter((slug) => known.has(slug)).map((slug) => list.find((topic) => topic.slug === slug)), ...list.filter((topic) => !suggested.includes(topic.slug))]);
      setPicked([...new Set([...(data.followedTopics || []), ...suggested])].filter((slug) => known.has(slug)));
      setIntents(data.intents || []);
      setLinked(data.linkedPlatforms || []);
      setState("ready");
    }).catch(() => active && setState("error"));
    return () => { active = false; };
  }, []);

  const toggle = (list, setList, value) => setList(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  const needed = Math.min(MIN_TOPICS, topics.length);
  const save = async (body) => (await apiConnector("PATCH", ONBOARDING_URL, body)).data.data;
  const run = async (label, work) => {
    if (busy) return;
    setBusy(label); setError("");
    try { await work(); } catch (reason) { setError(reason.response?.data?.message || "That didn't save. Try again."); } finally { setBusy(""); }
  };
  const skip = () => run("skip", async () => { await save({ skip: true }); navigate("/", { replace: true }); });
  const saveTopics = () => run("topics", async () => { await save({ topics: picked, intents }); setStep(2); });
  const link = (platform) => run(platform, async () => {
    const handle = String(handles[platform] || "").trim();
    if (!handle) throw new Error();
    await apiConnector("PUT", `${DEVELOPER_PROFILES_ROUTER}/me/accounts/${platform}`, { handle });
    setLinked((current) => [...new Set([...current, platform])]);
  });
  const finish = () => run("finish", async () => { await save({ complete: true }); navigate(safeReturn(location.state?.from), { replace: true }); });

  if (state === "loading") return <main className="welcome-page"><PageState state="loading" title="Setting up your welcome" /></main>;
  if (state === "error") return <main className="welcome-page"><PageState state="error" title="We couldn't load your setup"><p>You can finish this later from Home.</p><button type="button" className="glass-button mt-4" onClick={() => navigate("/")}>Go to Home</button></PageState></main>;

  return <main className="welcome-page">
    <div className="welcome-card">
      <div className="welcome-top"><span>Step {step} of 3</span><button type="button" className="welcome-skip" onClick={skip} disabled={Boolean(busy)}>Skip for now</button></div>
      <ol className="welcome-progress" aria-label="Welcome progress">{STEP_TITLES.map((title, index) => <li key={title} aria-current={index + 1 === step ? "step" : undefined} className={index + 1 <= step ? "is-done" : ""}><span className="sr-only">{title}</span></li>)}</ol>
      <h1>{STEP_TITLES[step - 1]}</h1>

      {step === 1 && <>
        <p className="welcome-lead">Pick {needed} or more. They shape your <strong>For you</strong> feed.{topics.length && picked.length ? " We started with ones that match your GitHub languages." : ""}</p>
        {!topics.length && <p className="welcome-lead">No topics exist yet. Skip ahead and ask the first question.</p>}
        <div className="welcome-chips" role="group" aria-label="Topics">{topics.map((topic) => <button type="button" key={topic.slug} aria-pressed={picked.includes(topic.slug)} onClick={() => toggle(picked, setPicked, topic.slug)}>{topic.name || topic.slug}</button>)}</div>
        <fieldset className="welcome-intents"><legend>I'm here mainly to…</legend><div className="welcome-chips">{INTENTS.map(([value, label]) => <button type="button" key={value} aria-pressed={intents.includes(value)} onClick={() => toggle(intents, setIntents, value)}>{label}</button>)}</div></fieldset>
        <button type="button" className="btn-primary welcome-next" disabled={picked.length < needed || Boolean(busy)} onClick={saveTopics}>{picked.length < needed ? `Pick ${needed - picked.length} more` : `Continue · ${picked.length} picked`}</button>
      </>}

      {step === 2 && <>
        <p className="welcome-lead">Linked profiles add verified stats to your developer profile. All optional.</p>
        <ul className="welcome-platforms">
          <li className={linked.includes("github") ? "is-linked" : ""}><strong>GitHub</strong><span>{linked.includes("github") ? "Linked" : "Link it from your developer profile"}</span></li>
          {PLATFORMS.map(([platform, label, hint]) => <li key={platform} className={linked.includes(platform) ? "is-linked" : ""}>
            <div><strong>{label}</strong><span>{linked.includes(platform) ? "Linked" : hint}</span></div>
            {!linked.includes(platform) && <form className="welcome-link" onSubmit={(event) => { event.preventDefault(); link(platform); }}>
              <label className="sr-only" htmlFor={`welcome-${platform}`}>{label} username</label>
              <input id={`welcome-${platform}`} value={handles[platform] || ""} onChange={(event) => setHandles({ ...handles, [platform]: event.target.value })} placeholder="username" autoComplete="off" />
              <button type="submit" className="glass-button" disabled={Boolean(busy) || !String(handles[platform] || "").trim()}>Link</button>
            </form>}
          </li>)}
        </ul>
        <div className="welcome-actions"><button type="button" className="glass-button" onClick={() => setStep(1)}>Back</button><button type="button" className="btn-primary" onClick={() => setStep(3)}>Continue</button></div>
      </>}

      {step === 3 && <>
        <p className="welcome-lead">Your <strong>For you</strong> feed now follows {picked.length} topic{picked.length === 1 ? "" : "s"}. Upvote a helpful answer or ask your first question to get started.</p>
        <div className="welcome-actions"><button type="button" className="glass-button" onClick={() => setStep(2)}>Back</button><button type="button" className="btn-primary" onClick={finish} disabled={Boolean(busy)}>Go to my feed</button></div>
      </>}
      {error && <p className="auth-error" role="alert">{error}</p>}
    </div>
  </main>;
}
