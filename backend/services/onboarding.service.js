import User from "../schemas/user.schema.js";
import Topic from "../schemas/topic.schema.js";
import TopicFollow from "../schemas/topicFollow.schema.js";
import ExternalProfile from "../schemas/external-profile.schema.js";
import ApiError from "../utils/ApiError.js";
import { followTopic } from "./topic.service.js";
import { normalizeIntents, normalizeTopicList, onboardingStatus, suggestTopicSlugs } from "../utils/onboarding.js";

const githubSignals = (profiles) => {
  const github = profiles.find((profile) => profile.platform === "github");
  const languages = (github?.metrics?.topLanguages || []).map((item) => item.name);
  return [...languages, ...profiles.flatMap((profile) => profile.skills || [])];
};

const getOnboarding = async (userId) => {
  const [user, follows, profiles, topics] = await Promise.all([
    User.findById(userId).select("onboarding").lean(),
    TopicFollow.find({ userId }).populate("topicId", "slug").lean(),
    ExternalProfile.find({ userId }).select("platform metrics.topLanguages skills").lean(),
    Topic.find({}).sort({ followersCount: -1, postCount: -1, name: 1 }).limit(200).select("slug name").lean(),
  ]);
  if (!user) throw new ApiError(404, "User not found");
  const onboarding = user.onboarding || {};
  return {
    status: onboardingStatus(onboarding),
    intents: onboarding.intents || [],
    followedTopics: follows.map((row) => row.topicId?.slug).filter(Boolean),
    suggestedTopics: suggestTopicSlugs(githubSignals(profiles), topics.map((topic) => topic.slug)),
    linkedPlatforms: profiles.map((profile) => profile.platform),
  };
};

const saveOnboarding = async (userId, body = {}) => {
  let intents, topics;
  try {
    intents = normalizeIntents(body.intents);
    topics = normalizeTopicList(body.topics);
  } catch (error) {
    throw new ApiError(400, error.message);
  }
  const updates = {};
  if (intents !== undefined) updates["onboarding.intents"] = intents;
  if (body.complete === true) updates["onboarding.completedAt"] = new Date();
  if (body.skip === true) updates["onboarding.skippedAt"] = new Date();

  if (topics?.length) {
    const known = await Topic.find({ slug: { $in: topics } }).select("slug").lean();
    for (const { slug } of known) await followTopic({ userId, slug });
  }
  if (Object.keys(updates).length) await User.updateOne({ _id: userId }, { $set: updates });
  return getOnboarding(userId);
};

export { getOnboarding, saveOnboarding };
