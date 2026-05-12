import { gql } from "@apollo/client";
import { useMutation } from "@apollo/client/react";
import { useNavigation } from "@react-navigation/native";
import { useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GET_POSTS } from "./HomeScreen";

const ADD_POST = gql`
  mutation AddPost($newPost: PostInput) {
    addPost(newPost: $newPost)
  }
`;

export function CreatePostScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [addPost, { loading }] = useMutation(ADD_POST, {
    refetchQueries: [{ query: GET_POSTS }],
    onCompleted: (data) => {
      Alert.alert("Success", data.addPost);
      setInput({ content: "", imgUrl: "", tags: "" });
      navigation.navigate("HomeScreen");
    },
    onError: (err) => {
      Alert.alert("Create Post Failed", err.message || "Something went wrong. Please try again.");
    },
  });

  const [input, setInput] = useState({
    content: "",
    imgUrl: "",
    tags: "",
  });

  const handleAddPost = () => {
    addPost({
      variables: {
        newPost: {
          content: input.content,
          imgUrl: input.imgUrl,
          tags: input.tags,
        },
      },
    });
  };

  const handleInputChange = (key, value) => {
    setInput({
      ...input,
      [key]: value,
    });
  };
  if (loading)
    return (
      <View style={styles.loadingContainer}>
        <Text>loading...</Text>
      </View>
    );

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}> 
        <Pressable onPress={() => navigation.navigate("HomeScreen")}>
          <Text style={styles.headerAction}>X</Text>
        </Pressable>

        <Text style={styles.headerTitle}>Create Post</Text>

        <Pressable style={styles.postButton} onPress={handleAddPost}>
          <Text style={styles.postButtonText}>Post</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <TextInput
          placeholder="What do you want to talk about?"
          placeholderTextColor="#6b7280"
          style={[styles.input, styles.contentInput]}
          multiline
          textAlignVertical="top"
          value={input.content}
          onChangeText={(text) => handleInputChange("content", text)}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionLabel}>Image</Text>
        <TextInput
          placeholder="imgUrl"
          placeholderTextColor="#6b7280"
          style={styles.input}
          autoCapitalize="none"
          value={input.imgUrl}
          onChangeText={(text) => handleInputChange("imgUrl", text)}
        />

        {input.imgUrl ? (
          <Image
            source={{ uri: input.imgUrl }}
            style={styles.previewImage}
            resizeMode="cover"
          />
        ) : null}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionLabel}>Tags</Text>
        <TextInput
          placeholder="Tags"
          placeholderTextColor="#6b7280"
          style={[styles.input, styles.lastInput]}
          autoCapitalize="none"
          value={input.tags}
          onChangeText={(text) => handleInputChange("tags", text.split(" "||","))}

        />
      </View>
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
  header: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  headerAction: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0a66c2",
    minWidth: 24,
    textAlign: "left",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  postButton: {
    minWidth: 40,
    alignItems: "flex-end",
  },
  postButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
    backgroundColor: "#0a66c2",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    overflow: "hidden",
  },
  card: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 8,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 12,
  },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 6,
    paddingHorizontal: 12,
    fontSize: 16,
    color: "#111827",
    backgroundColor: "#f9fafb",
    marginBottom: 12,
  },
  contentInput: {
    height: 160,
    paddingTop: 12,
    paddingBottom: 12,
    textAlignVertical: "top",
    marginBottom: 12,
  },
  lastInput: {
    marginBottom: 0,
  },
  previewImage: {
    width: "100%",
    height: 180,
    borderRadius: 10,
    marginTop: 12,
    backgroundColor: "#e5e7eb",
  },
});
