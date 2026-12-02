// Anyone may read a published question; drafts and hidden questions stay
// visible only to their author and to admins.
export const canViewQuestion = (post, user) => {
  if (!post || post.status === "deleted") return false;
  if (post.status === "published") return true;
  if (!user) return false;
  const authorId = String(post.author?._id || post.author || "");
  return user.roleType === "admin" || String(user.id) === authorId;
};
