import {
	FlatList,
	Image,
	KeyboardAvoidingView,
	Modal,
	Platform,
	Pressable,
	StyleSheet,
	Text,
	TextInput,
	View,
} from "react-native";

export default function CommentCard({
	visible,
	onClose,
	comments,
	commentInput,
	onChangeComment,
	onSubmitComment,
	isSubmitting,
}) {
	const renderCommentItem = ({ item }) => (
		<View style={styles.commentItem}>
			<Image
				source={{ uri: `https://i.pravatar.cc/300?u=${item.username}` }}
				style={styles.commentAvatar}
			/>
			<View style={styles.commentContent}>
				<Text style={styles.commentUsername}>{item.username}</Text>
				<Text style={styles.commentText}>{item.content}</Text>
			</View>
		</View>
	);

	return (
		<Modal
			visible={visible}
			transparent
			animationType="slide"
			onRequestClose={onClose}
		>
			<View style={styles.modalOverlay}>
				<KeyboardAvoidingView
					style={styles.modalContainer}
					behavior={Platform.OS === "ios" ? "padding" : "height"}
					keyboardVerticalOffset={Platform.OS === "ios" ? 80 : 20}
				>
					<View style={styles.modalHeader}>
						<Text style={styles.modalTitle}>Comments</Text>
						<Pressable onPress={onClose}>
							<Text style={styles.modalClose}>Close</Text>
						</Pressable>
					</View>

					<FlatList
						data={comments || []}
						keyExtractor={(_, index) => `comment-${index}`}
						renderItem={renderCommentItem}
						contentContainerStyle={styles.commentListContainer}
						keyboardShouldPersistTaps="handled"
						ListEmptyComponent={
							<Text style={styles.emptyComment}>No comments yet.</Text>
						}
					/>

					<View style={styles.commentInputRow}>
						<TextInput
							style={styles.commentInput}
							value={commentInput}
							onChangeText={onChangeComment}
							placeholder="Write a comment..."
							multiline
						/>
						<Pressable
							style={styles.sendButton}
							onPress={onSubmitComment}
							disabled={isSubmitting || !commentInput?.trim()}
						>
							<Text style={styles.sendButtonText}>
								{isSubmitting ? "..." : "Send"}
							</Text>
						</Pressable>
					</View>
				</KeyboardAvoidingView>
			</View>
		</Modal>
	);
}

const styles = StyleSheet.create({
	modalOverlay: {
		flex: 1,
		backgroundColor: "rgba(0, 0, 0, 0.35)",
		justifyContent: "flex-end",
	},
	modalContainer: {
		backgroundColor: "#ffffff",
		borderTopLeftRadius: 16,
		borderTopRightRadius: 16,
		paddingHorizontal: 14,
		paddingTop: 12,
		paddingBottom: 16,
		maxHeight: "75%",
	},
	modalHeader: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginBottom: 10,
	},
	modalTitle: {
		color: "#111827",
		fontSize: 18,
		fontWeight: "700",
	},
	modalClose: {
		color: "#0a66c2",
		fontSize: 14,
		fontWeight: "600",
	},
	commentListContainer: {
		paddingBottom: 8,
		gap: 10,
	},
	commentItem: {
		flexDirection: "row",
		alignItems: "flex-start",
		backgroundColor: "#f3f4f6",
		borderRadius: 10,
		padding: 10,
		gap: 8,
	},
	commentAvatar: {
		width: 32,
		height: 32,
		borderRadius: 16,
		marginTop: 2,
	},
	commentContent: {
		flex: 1,
	},
	commentUsername: {
		color: "#374151",
		fontSize: 13,
		fontWeight: "700",
		marginBottom: 4,
	},
	commentText: {
		color: "#111827",
		fontSize: 14,
		lineHeight: 19,
	},
	emptyComment: {
		color: "#6b7280",
		fontSize: 14,
		textAlign: "center",
		marginTop: 8,
	},
	commentInputRow: {
		flexDirection: "row",
		alignItems: "flex-end",
		borderTopWidth: 1,
		borderTopColor: "#e5e7eb",
		paddingTop: 10,
		marginTop: 8,
		gap: 8,
	},
	commentInput: {
		flex: 1,
		borderWidth: 1,
		borderColor: "#d1d5db",
		borderRadius: 10,
		paddingHorizontal: 10,
		paddingVertical: 8,
		maxHeight: 90,
		color: "#111827",
		backgroundColor: "#ffffff",
	},
	sendButton: {
		backgroundColor: "#0a66c2",
		borderRadius: 10,
		paddingHorizontal: 14,
		paddingVertical: 10,
	},
	sendButtonText: {
		color: "#ffffff",
		fontWeight: "700",
		fontSize: 14,
	},
});