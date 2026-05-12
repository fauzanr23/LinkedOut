import { gql } from "@apollo/client";
import { useMutation, useQuery } from "@apollo/client/react";
import { useRoute } from "@react-navigation/native";
import { useContext } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import CommentCard from "../components/CommentCard";
import AuthContext from "../contexts/AuthContext";
import { usePostLike } from "../hooks/usePostLike";
import { useCommentModal } from "../hooks/useCommentModal";

const GET_POST_BY_ID = gql`
	query GetPostById($id: ID) {
		getPostById(id: $id) {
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

export function PostDetailScreen() {
	const route = useRoute();
	const authContext = useContext(AuthContext);
	const postId = route.params?.postId;

	const { data, loading, error, refetch } = useQuery(GET_POST_BY_ID, {
		variables: { id: postId },
		skip: !postId,
	});

	const [addLike] = useMutation(LIKE);
	const [removeLike] = useMutation(REMOVE_LIKE);
	const [addComment, { loading: addCommentLoading }] = useMutation(ADD_COMMENT);

	const post = data?.getPostById;

	const { hasLiked, toggleLike } = usePostLike({
		username: authContext.username,
		addLike,
		removeLike,
		onAfterToggle: async () => {
			await refetch();
		},
	});

	const {
		isCommentModalVisible,
		commentInput,
		setCommentInput,
		openCommentModal,
		closeCommentModal,
		submitComment,
	} = useCommentModal({
		addComment,
		onAfterSubmit: async () => {
			await refetch();
		},
	});

	if (loading)
		return (
			<View style={styles.loadingContainer}>
				<Text style={styles.loadingText}>loading...</Text>
			</View>
		);
	if (error) return <View><Text>error: {error.message}</Text></View>;
	if (!post) return <View><Text>Post not found</Text></View>;

	const liked = hasLiked(post);

	return (
		<View style={styles.container}>
			{post.imgUrl ? (
				<Image source={{ uri: post.imgUrl }} style={styles.image} resizeMode="cover" />
			) : (
				<View style={[styles.image, styles.imagePlaceholder]}>
					<Text style={styles.placeholderText}>No image</Text>
				</View>
			)}

			<View style={styles.rightActionContainer}>
				<Pressable style={styles.actionButton} onPress={() => toggleLike(post)}>
					<Text style={[styles.actionIcon, liked ? styles.likedIcon : null]}>
						{liked ? "♥" : "♡"}
					</Text>
					<Text style={styles.actionCount}>{post.likes?.length ?? 0}</Text>
				</Pressable>

				<Pressable style={styles.actionButton} onPress={() => openCommentModal(post)}>
					<Image
						source={require("../assets/chat.png")}
						style={styles.actionIconImage}
					/>
					<Text style={styles.actionCount}>{post.comments?.length ?? 0}</Text>
				</Pressable>
			</View>

			<View style={styles.bottomContent}>
			<View style={styles.authorRow}>
				<Image
					source={{ uri: `https://i.pravatar.cc/300?u=${post.Author?.username}` }}
					style={styles.profilePicture}
				/>
				<View>
					<Text style={styles.authorName}>{post.Author?.name ?? "Unknown author"}</Text>
					<Text style={styles.authorUsername}>{post.Author?.username ?? "@unknown"}</Text>
				</View>
			</View>
			<Text style={styles.contentText}>{post.content}</Text>
		</View>

			<CommentCard
				visible={isCommentModalVisible}
				onClose={closeCommentModal}
				comments={post.comments || []}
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
		backgroundColor: "#000000",
	},
	loadingText: {
		color: "#ffffff",
	},
	container: {
		flex: 1,
		backgroundColor: "#000000",
		position: "relative",
	},
	image: {
		width: "100%",
		height: "100%",
		position: "absolute",
	},
	imagePlaceholder: {
		backgroundColor: "#1f2937",
		justifyContent: "center",
		alignItems: "center",
	},
	placeholderText: {
		color: "#d1d5db",
		fontSize: 16,
		fontWeight: "600",
	},
	rightActionContainer: {
		position: "absolute",
		right: 14,
		top: "40%",
		gap: 16,
	},
	actionButton: {
		alignItems: "center",
		backgroundColor: "rgba(0,0,0,0.35)",
		borderRadius: 22,
		paddingVertical: 10,
		paddingHorizontal: 12,
		minWidth: 44,
	},
	actionIcon: {
		color: "#ffffff",
		fontSize: 18,
		marginBottom: 4,
	},
	actionIconImage: {
		width: 18,
		height: 18,
		marginBottom: 4,
		tintColor: "#ffffff",
	},
	likedIcon: {
		color: "#ef4444",
	},
	actionCount: {
		color: "#ffffff",
		fontSize: 12,
		fontWeight: "700",
	},
	bottomContent: {
		position: "absolute",
		left: 0,
		right: 0,
		bottom: 0,
		paddingHorizontal: 16,
		paddingTop: 22,
		paddingBottom: 28,
		backgroundColor: "rgba(0,0,0,0.52)",
		gap: 10,
	},
	authorRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: 10,
	},
	profilePicture: {
		width: 44,
		height: 44,
		borderRadius: 22,
	},
	authorName: {
		color: "#ffffff",
		fontSize: 18,
		fontWeight: "700",
		marginBottom: 2,
	},
	authorUsername: {
		color: "#d1d5db",
		fontSize: 13,
		marginBottom: 10,
	},
	contentText: {
		color: "#f3f4f6",
		fontSize: 15,
		lineHeight: 21,
	},
});