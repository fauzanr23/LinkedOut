import { gql } from "@apollo/client";
import { useMutation, useQuery } from "@apollo/client/react";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useContext, useState } from "react";
import {
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import CommentCard from "../components/CommentCard";
import AuthContext from "../contexts/AuthContext";
import { openProfile as navigateToProfile } from "../utils/openProfile";
import { usePostLike } from "../hooks/usePostLike";
import { useCommentModal } from "../hooks/useCommentModal";

const GET_USER_BY_ID = gql`
  query GetUserById($id: ID) {
    getUserById(id: $id) {
      _id
      name
      username
      Followers {
        _id
        name
        username
      }
      Following {
        _id
        name
        username
      }
    }
  }
`;

const GET_CURRENT_USER = gql`
  query GetCurrentUser($id: ID) {
    getUserById(id: $id) {
      _id
      Following {
        _id
      }
    }
  }
`;

const GET_POSTS_BY_USER_ID = gql`
  query GetPostsByUserId($userId: ID) {
    getPostsByUserId(userId: $userId) {
      _id
      content
      imgUrl
      authorId
      Author {
        name
        username
      }
      likes {
        username
      }
      comments {
        content
        username
        createdAt
      }
    }
  }
`;

const FOLLOW = gql`
  mutation Follow($followingId: ID) {
    follow(followingId: $followingId)
  }
`;

const UNFOLLOW = gql`
  mutation Unfollow($followingId: ID) {
    unfollow(followingId: $followingId)
  }
`;

const LIKE = gql`
  mutation AddLike($postId: ID) {
    addLike(postId: $postId)
  }
`;

const REMOVE_LIKE = gql`
  mutation RemoveLike($postId: ID) {
    removeLike(postId: $postId)
  }
`;

const ADD_COMMENT = gql`
  mutation AddComment($content: String, $postId: ID) {
    addComment(content: $content, postId: $postId)
  }
`;

export function ProfileScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const authContext = useContext(AuthContext);
  const userId = route.params?.userId || authContext.userId;

  const [selectedTab, setSelectedTab] = useState("followers");

  const { data: userData, loading: userLoading, error: userError, refetch: refetchUser } = useQuery(
    GET_USER_BY_ID,
    {
      variables: { id: userId },
      skip: !userId,
    }
  );

  const { data: currentUserData, refetch: refetchCurrentUser } = useQuery(GET_CURRENT_USER, {
    variables: { id: authContext.userId },
    skip: !authContext.userId,
  });

  const { data: postsData, loading: postsLoading, error: postsError, refetch: refetchPosts } = useQuery(
    GET_POSTS_BY_USER_ID,
    {
      variables: { userId },
      skip: !userId,
    }
  );

  const [follow] = useMutation(FOLLOW);
  const [unfollow] = useMutation(UNFOLLOW);
  const [addLike] = useMutation(LIKE);
  const [removeLike] = useMutation(REMOVE_LIKE);
  const [addComment, { loading: addCommentLoading }] = useMutation(ADD_COMMENT);

  const user = userData?.getUserById;
  const posts = postsData?.getPostsByUserId || [];
  const isOwnProfile = user?._id === authContext.userId;
  const isFollowingUser = currentUserData?.getUserById?.Following?.some(
    (followedUser) => followedUser._id === user?._id
  );

  const { hasLiked, toggleLike } = usePostLike({
    username: authContext.username,
    addLike,
    removeLike,
    onAfterToggle: async () => {
      await refetchPosts();
    },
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
    onAfterSubmit: async () => {
      await refetchPosts();
    },
  });

  const handleFollow = async (targetUserId = user?._id) => {
    if (!targetUserId) return;
    await follow({
      variables: { followingId: targetUserId },
    });
    await refetchUser();
    await refetchCurrentUser();
  };

  const handleUnfollow = async (targetUserId = user?._id) => {
    if (!targetUserId) return;
    await unfollow({
      variables: { followingId: targetUserId },
    });
    await refetchUser();
    await refetchCurrentUser();
  };

  const openProfile = (id) => {
    navigateToProfile(navigation, id);
  };

  const renderPostItem = ({ item }) => (
    <View style={styles.postCard}>
      {item.imgUrl ? (
        <Image
          source={{ uri: item.imgUrl }}
          style={styles.postImage}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.postImage, styles.imagePlaceholder]}>
          <Text style={styles.placeholderText}>No image</Text>
        </View>
      )}

      <View style={styles.postContent}>
        <View style={styles.postAuthorRow}>
          <Image
            source={{
              uri: `https://i.pravatar.cc/300?u=${item.Author?.username || item.authorId}`,
            }}
            style={styles.postAuthorAvatar}
          />
          <View style={styles.postAuthorMeta}>
            <Text style={styles.postAuthorName}>{item.Author?.name ?? user?.name ?? "Unknown"}</Text>
            <Text style={styles.postAuthorUsername}>@{item.Author?.username ?? user?.username ?? "unknown"}</Text>
          </View>
        </View>

        <Text style={styles.postText}>{item.content}</Text>
        <View style={styles.postActions}>
          <Pressable onPress={() => toggleLike(item)}>
            <Text style={styles.actionText}>
              {hasLiked(item) ? "♥" : "♡"}{" "}
              {item.likes?.length ?? 0}
            </Text>
          </Pressable>
          <Pressable onPress={() => openCommentModal(item)}>
            <Text style={styles.actionText}>{item.comments?.length ?? 0} Comments</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );

  const tabData = selectedTab === "followers" ? (user?.Followers || []) : (user?.Following || []);

  if (userLoading)
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading...</Text>
      </View>
    );
  if (userError)
    return (
      <View style={styles.container}>
        <Text>Error: {userError.message}</Text>
      </View>
    );
  if (!user)
    return (
      <View style={styles.container}>
        <Text>User not found</Text>
      </View>
    );

  return (
    <ScrollView style={styles.container}>
      {/* Profile Header */}
      <View style={styles.profileHeader}>
        <Image
          source={{ uri: `https://i.pravatar.cc/300?u=${user.username}` }}
          style={styles.profileImage}
        />
        <Text style={styles.profileName}>{user.name}</Text>
        <Text style={styles.profileUsername}>@{user.username}</Text>

        {/* Follow Button */}
        {!isOwnProfile && (
          <Pressable
            style={[
              styles.followButton,
              isFollowingUser && styles.listUnfollowButton,
            ]}
            onPress={() =>
              isFollowingUser ? handleUnfollow(user._id) : handleFollow(user._id)
            }
          >
            <Text
              style={[
                styles.followButtonText,
                isFollowingUser && styles.listUnfollowButtonText,
              ]}
            >
              {isFollowingUser ? "Unfollow" : "Follow"}
            </Text>
          </Pressable>
        )}
      </View>

      {/* Followers/Following Stats */}
      <View style={styles.statsSection}>
        <Pressable
          style={[
            styles.statContainer,
            selectedTab === "followers" && styles.activeStatContainer,
          ]}
          onPress={() => setSelectedTab("followers")}
        >
          <Text style={styles.statCount}>{user.Followers?.length ?? 0}</Text>
          <Text
            style={[
              styles.statLabel,
              selectedTab === "followers" && styles.activeStatLabel,
            ]}
          >
            Followers
          </Text>
        </Pressable>
        <View style={styles.divider} />
        <Pressable
          style={[
            styles.statContainer,
            selectedTab === "following" && styles.activeStatContainer,
          ]}
          onPress={() => setSelectedTab("following")}
        >
          <Text style={styles.statCount}>{user.Following?.length ?? 0}</Text>
          <Text
            style={[
              styles.statLabel,
              selectedTab === "following" && styles.activeStatLabel,
            ]}
          >
            Following
          </Text>
        </Pressable>
      </View>

      {/* Followers/Following List */}
      <FlatList
        data={tabData}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => {
          const isFollowed = currentUserData?.getUserById?.Following?.some(
            (follow) => follow._id === item._id
          );
          return (
            <View style={styles.userListItem}>
              <Pressable
                style={styles.userListMain}
                onPress={() => openProfile(item._id)}
              >
                <Image
                  source={{ uri: `https://i.pravatar.cc/300?u=${item.username}` }}
                  style={styles.userListAvatar}
                />
                <View style={styles.userListInfo}>
                  <Text style={styles.userListName}>{item.name}</Text>
                  <Text style={styles.userListUsername}>@{item.username}</Text>
                </View>
              </Pressable>
              {authContext.username !== item.username && (
                <Pressable
                  style={[
                    styles.listFollowButton,
                    isFollowed && styles.listUnfollowButton,
                  ]}
                  onPress={isFollowed ? () => handleUnfollow(item._id) : () => handleFollow(item._id)}
                >
                  <Text
                    style={[
                      styles.listFollowButtonText,
                      isFollowed && styles.listUnfollowButtonText,
                    ]}
                  >
                    {isFollowed ? "Unfollow" : "Follow"}
                  </Text>
                </Pressable>
              )}
            </View>
          );
        }}
        scrollEnabled={false}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No {selectedTab} yet.
          </Text>
        }
      />

      {/* Posts Section */}
      <View style={styles.postsSection}>
        <Text style={styles.postsTitle}>Posts</Text>
        {postsLoading ? (
          <Text>Loading posts...</Text>
        ) : (
          <FlatList
            data={posts}
            keyExtractor={(item) => item._id}
            renderItem={renderPostItem}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.postsContainer}
            scrollEnabled={true}
          />
        )}
      </View>

      <CommentCard
        visible={isCommentModalVisible}
        onClose={closeCommentModal}
        comments={selectedPost?.comments || []}
        commentInput={commentInput}
        onChangeComment={setCommentInput}
        onSubmitComment={submitComment}
        isSubmitting={addCommentLoading}
      />
    </ScrollView>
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
  },
  profileHeader: {
    alignItems: "center",
    paddingVertical: 28,
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  profileImage: {
    width: 88,
    height: 88,
    borderRadius: 44,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: "#e5e7eb",
  },
  profileName: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },
  profileUsername: {
    fontSize: 14,
    color: "#6b7280",
    marginBottom: 18,
  },
  followButton: {
    paddingHorizontal: 24,
    paddingVertical: 8,
    backgroundColor: "#0a66c2",
    borderRadius: 20,
    shadowColor: "#0a66c2",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  followButtonText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 14,
  },
  statsSection: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 16,
    backgroundColor: "#ffffff",
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  statContainer: {
    alignItems: "center",
    flex: 1,
  },
  statCount: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  statLabel: {
    fontSize: 13,
    color: "#6b7280",
    marginTop: 4,
  },
  activeStatContainer: {
    borderBottomWidth: 2,
    borderBottomColor: "#0a66c2",
    paddingBottom: 8,
  },
  activeStatLabel: {
    color: "#0a66c2",
    fontWeight: "700",
  },
  divider: {
    width: 1,
    backgroundColor: "#e5e7eb",
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  userListItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    gap: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
  },
  userListMain: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  userListAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  userListInfo: {
    flex: 1,
  },
  userListName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
  },
  userListUsername: {
    fontSize: 13,
    color: "#6b7280",
    marginTop: 2,
  },
  listFollowButton: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    backgroundColor: "#0a66c2",
    borderRadius: 6,
    shadowColor: "#0a66c2",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 2,
  },
  listUnfollowButton: {
    backgroundColor: "#e5e7eb",
  },
  listFollowButtonText: {
    color: "#ffffff",
    fontWeight: "600",
    fontSize: 12,
  },
  listUnfollowButtonText: {
    color: "#111827",
  },
  emptyText: {
    textAlign: "center",
    color: "#6b7280",
    paddingVertical: 20,
    fontSize: 14,
  },
  postsSection: {
    paddingVertical: 20,
    paddingHorizontal: 16,
    backgroundColor: "#ffffff",
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
  },
  postsTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 14,
  },
  postsContainer: {
    gap: 14,
    paddingRight: 16,
  },
  postCard: {
    width: 240,
    backgroundColor: "#ffffff",
    borderRadius: 8,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 2,
  },
  postImage: {
    width: "100%",
    height: 140,
  },
  imagePlaceholder: {
    backgroundColor: "#f3f4f6",
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderText: {
    color: "#d1d5db",
    fontSize: 13,
  },
  postContent: {
    padding: 12,
  },
  postAuthorRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  postAuthorAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
  },
  postAuthorMeta: {
    flex: 1,
  },
  postAuthorName: {
    fontSize: 13,
    fontWeight: "700",
    color: "#111827",
  },
  postAuthorUsername: {
    fontSize: 12,
    color: "#6b7280",
    marginTop: 1,
  },
  postText: {
    color: "#111827",
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 8,
  },
  postActions: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
  },
  actionText: {
    color: "#6b7280",
    fontSize: 13,
    fontWeight: "600",
  },
});
