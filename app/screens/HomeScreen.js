import { gql } from "@apollo/client";
import { useMutation, useQuery } from "@apollo/client/react";
import { useNavigation } from "@react-navigation/native";
import { useContext } from "react";
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import CommentCard from "../components/CommentCard";
import AuthContext from "../contexts/AuthContext";
import { openProfile as navigateToProfile } from "../utils/openProfile";
import { usePostLike } from "../hooks/usePostLike";
import { useCommentModal } from "../hooks/useCommentModal";

export const LIKE = gql`
mutation AddLike($postId: ID) {
  addLike(postId: $postId)
}
`

export const REMOVE_LIKE = gql`
mutation RemoveLike($postId: ID) {
  removeLike(postId: $postId)
}
`

export const ADD_COMMENT = gql`
mutation AddComment($content: String, $postId: ID) {
  addComment(content: $content, postId: $postId)
}
`

export const GET_POSTS = gql`
  query GetPosts {
    getPosts {
      comments {
        content
        username
        createdAt
      }
      content
      createdAt
      imgUrl
      likes {
        username
      }
      tags
      _id
      Author {
        name
        username
      }
      authorId
    }
  }
`;

export function HomeScreen() {
  const navigation = useNavigation();
  const authContext = useContext(AuthContext);
  const { data, loading, error, refetch } = useQuery(GET_POSTS);

  const [addLike] = useMutation(LIKE, {
    refetchQueries: [{ query: GET_POSTS }],
  });

  const [removeLike] = useMutation(REMOVE_LIKE, {
    refetchQueries: [{ query: GET_POSTS }],
  });

  const [addComment, { loading: addCommentLoading }] = useMutation(ADD_COMMENT, {
    refetchQueries: [{ query: GET_POSTS }],
  });

  const { hasLiked, toggleLike } = usePostLike({
    username: authContext.username,
    addLike,
    removeLike,
  });

  const {
    isCommentModalVisible,
    selectedPost,
    commentInput,
    setCommentInput,
    openCommentModal,
    closeCommentModal,
    submitComment,
  } = useCommentModal({
    addComment,
    onAfterSubmit: async (submittedPostId) => {
      const refreshed = await refetch();
      return refreshed?.data?.getPosts?.find(
        (post) => post._id === submittedPostId
      );
    },
  });

  const openPostDetail = (id) => {
    const rootNavigation = navigation.getParent()?.getParent();

    if (rootNavigation) {
      rootNavigation.navigate("Post Detail", {
        postId: id,
      });
    }
  };

  const openProfile = (id) => {
    navigateToProfile(navigation, id);
  };

  const renderTags = ({ item }) => <Text style={styles.tag}>{item}</Text>;

  const renderPost = ({ item }) => (
    <View style={styles.card}>
      <Pressable
        onPress={() => {
          if (item.authorId) {
            openProfile(item.authorId);
          }
        }}
        style={styles.authorRow}
      >
        <Image
          source={{ uri: `https://i.pravatar.cc/300?u=${item.Author?.username}` }}
          style={styles.profilePicture}
        />
        <View>
          <Text style={styles.authorName}>{item.Author?.name ?? "Unknown author"}</Text>
          <Text style={styles.authorUsername}>{item.Author?.username ?? "@unknown"}</Text>
        </View>
      </Pressable>

      <Text style={styles.content}>{item.content}</Text>

      {item.imgUrl ? (
        <Pressable onPress={() => openPostDetail(item._id)}>
          <Image
            source={{uri: item.imgUrl} }
            style={styles.image}
            resizeMode="cover"
          />
        </Pressable>
      ) : null}

      {item.tags?.length ? (
        <FlatList
          data={item.tags}
          horizontal
          keyExtractor={(tag) => tag}
          renderItem={renderTags}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tagsContainer}
        />
      ) : null}

      <View style={styles.actionRow}>
        <Pressable style={styles.actionButton} onPress={() => toggleLike(item)}>
          <Text
            style={[
              styles.actionText,
              hasLiked(item)
                ? styles.likedActionText
                : null,
            ]}
          >
            {hasLiked(item) ? "♥" : "♡"} {item.likes?.length ?? 0} Like
          </Text>
        </Pressable>
        <Pressable style={styles.actionButton} onPress={() => openCommentModal(item)}>
          <Text style={styles.actionText}>{item.comments?.length ?? 0} Comments</Text>
        </Pressable>
      </View>
    </View>
  );

    if (loading)
      return (
        <View style={styles.loadingContainer}>
          <Text>loading...</Text>
        </View>
      )
  if(error) return <View><Text>error: {error.message}</Text></View>

  return (
    <View style={styles.container}>
      <FlatList
        data={data.getPosts}
        keyExtractor={(item) => item._id}
        renderItem={renderPost}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.feedContainer}
      />

      <CommentCard
        visible={isCommentModalVisible}
        onClose={closeCommentModal}
        comments={selectedPost?.comments || []}
        commentInput={commentInput}
        onChangeComment={setCommentInput}
        onSubmitComment={submitComment}
        isSubmitting={addCommentLoading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f3f6f8",
  },
  container: {
    flex: 1,
    backgroundColor: "#f3f6f8",
    paddingTop: 8,
  },
  feedContainer: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 16,
  },
  card: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 8,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  authorName: {
    color: "#111827",
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 2,
  },
  authorUsername: {
    color: "#6b7280",
    fontSize: 13,
    fontWeight: "500",
    marginBottom: 8,
  },
  authorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  profilePicture: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  content: {
    color: "#111827",
    fontSize: 14,
    lineHeight: 21,
  },
  image: {
    width: "100%",
    height: 200,
    borderRadius: 6,
    marginTop: 14,
  },
  tagsContainer: {
    marginTop: 12,
  },
  tag: {
    color: "#0a66c2",
    fontSize: 13,
    fontWeight: "600",
    marginRight: 12,
  },
  actionRow: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    flexDirection: "row",
  },
  actionButton: {
    marginRight: 24,
  },
  actionText: {
    color: "#6b7280",
    fontSize: 14,
    fontWeight: "600",
  },
  likedActionText: {
    color: "#ef4444",
  },
});
