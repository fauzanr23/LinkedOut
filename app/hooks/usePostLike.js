import { useCallback } from "react";

export function usePostLike({ username, addLike, removeLike, onAfterToggle }) {
  const hasLiked = useCallback(
    (post) => post?.likes?.some((like) => like.username === username),
    [username]
  );

  const toggleLike = useCallback(
    async (post) => {
      if (!post?._id) return;

      if (hasLiked(post)) {
        await removeLike({
          variables: {
            postId: post._id,
          },
        });
      } else {
        await addLike({
          variables: {
            postId: post._id,
          },
        });
      }

      if (onAfterToggle) {
        await onAfterToggle(post);
      }
    },
    [addLike, hasLiked, onAfterToggle, removeLike]
  );

  return {
    hasLiked,
    toggleLike,
  };
}