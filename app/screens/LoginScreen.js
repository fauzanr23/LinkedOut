import { useNavigation } from "@react-navigation/native";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import * as SecureStore from "expo-secure-store";
import { gql } from "@apollo/client";
import { useContext, useState } from "react";
import AuthContext from "../contexts/AuthContext";
import { useMutation } from "@apollo/client/react";
import { Buffer } from "buffer";

const LOGIN = gql`
  mutation Login($username: String, $password: String) {
    login(username: $username, password: $password)
  }
`;

export function LoginScreen() {
  const navigation = useNavigation();
  const authContext = useContext(AuthContext)

  const decodeUserIdFromToken = (token) => {
    try {
      if (!token) return null;
      const payload = token.split(".")[1];
      if (!payload) return null;
      const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
      const decodedPayload = JSON.parse(Buffer.from(normalized, "base64").toString("utf8"));
      return decodedPayload?._id || null;
    } catch {
      return null;
    }
  };

  const [login, { loading }] = useMutation(LOGIN, {
    onCompleted: (result) => {
      SecureStore.setItem("access_token", result.login);
      SecureStore.setItem("username", username);
      authContext.setUsername(username);
      authContext.setUserId(decodeUserIdFromToken(result.login));
      authContext.setIsSignIn(true);
    },
    onError: (err) => {
      Alert.alert("Login Failed", err.message || "Something went wrong. Please try again.");
    },
  });

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = () => {
    login({
      variables: {
        username,
        password,
      },
    });
  };
  
  if (loading)
    return (
      <View style={styles.loadingContainer}>
        <Text>loading...</Text>
      </View>
    )

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>LinkedOut</Text>

        <TextInput
          placeholder="Username"
          placeholderTextColor="#6b7280"
          style={styles.input}
          autoCapitalize="none"
          onChangeText={(text) => setUsername(text)}
        />

        <TextInput
          placeholder="Password"
          placeholderTextColor="#6b7280"
          style={styles.input}
          secureTextEntry
          onChangeText={(text) => setPassword(text)}
        />

        <Pressable
          style={styles.loginButton}
          onPress={handleLogin}
        >
          <Text style={styles.loginButtonText}>Log in</Text>
        </Pressable>

        <View style={styles.signupRow}>
          <Text style={styles.signupText}>Don&apos;t have an account? </Text>
          <Pressable onPress={() => navigation.replace("Register")}>
            <Text style={styles.signupLink}>Sign up</Text>
          </Pressable>
        </View>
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
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 8,
    padding: 24,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: "#0a66c2",
    textAlign: "center",
    marginBottom: 24,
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
  loginButton: {
    height: 44,
    borderRadius: 6,
    backgroundColor: "#0a66c2",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
    shadowColor: "#0a66c2",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  loginButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
  signupRow: {
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  signupText: {
    color: "#6b7280",
    fontSize: 14,
  },
  signupLink: {
    color: "#0a66c2",
    fontWeight: "700",
    fontSize: 14,
  },
});
