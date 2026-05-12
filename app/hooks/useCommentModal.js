import { useCallback, useState } from "react";

export function useCommentModal({ addComment, onAfterSubmit }) {
  const [isCommentModalVisible, setIsCommentModalVisible] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [commentInput, setCommentInput] = useState("");

  const openCommentModal = useCallback((post) => {
    setSelectedPost(post || null);
    setIsCommentModalVisible(true);
  }, []);

  const closeCommentModal = useCallback(() => {
    setIsCommentModalVisible(false);
    setSelectedPost(null);
    setCommentInput("");
  }, []);

  const submitComment = useCallback(async () => {
    if (!selectedPost?._id || !commentInput.trim()) return;

    await addComment({
      variables: {
        postId: selectedPost._id,
        content: commentInput.trim(),
      },
    });

    setCommentInput("");

    if (onAfterSubmit) {
      const updatedSelectedPost = await onAfterSubmit(selectedPost._id);
      if (updatedSelectedPost) {
        setSelectedPost(updatedSelectedPost);
      }
    }
  }, [addComment, commentInput, onAfterSubmit, selectedPost]);

  return {
    isCommentModalVisible,
    selectedPost,
    commentInput,
    setCommentInput,
    openCommentModal,
    closeCommentModal,
    submitComment,
  };
}