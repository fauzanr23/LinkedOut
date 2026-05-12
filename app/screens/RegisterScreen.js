import { gql } from "@apollo/client";
import { useMutation } from "@apollo/client/react";
import { useNavigation } from "@react-navigation/native";
import { useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const REGISTER = gql`
  mutation Register($newUser: RegisterInput) {
    register(newUser: $newUser)
  }
`;

export function RegisterScreen() {
  const navigation = useNavigation();

  const [register, { loading }] = useMutation(REGISTER, {
    onCompleted: (data) => {
      Alert.alert("Success", data.register);
      navigation.replace("Login");
    },
    onError: (err) => {
      Alert.alert("Register Failed", err.message || "Something went wrong. Please try again.");
    },
  });

  const [input, setInput] = useState({
    name: "",
    email: "",
    password: "",
    username: "",
  });

  const handleInputChange = (key, value) => {
    setInput({
      ...input,
      [key]: value,
    });
  };

  const handleRegister = () => {
    register({
      variables: {
        newUser: {
          name: input.name,
          email: input.email,
          password: input.password,
          username: input.username,
        },
      },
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
      <View style={styles.card}>
        <Text style={styles.title}>Register</Text>

        <TextInput
          placeholder="Name"
          placeholderTextColor="#6b7280"
          style={styles.input}
          onChangeText={(text) => handleInputChange("name", text)}
        />

        <TextInput
          placeholder="Username"
          placeholderTextColor="#6b7280"
          style={styles.input}
          autoCapitalize="none"
          onChangeText={(text) => handleInputChange("username", text)}
        />

        <TextInput
          placeholder="Email"
          placeholderTextColor="#6b7280"
          style={styles.input}
          autoCapitalize="none"
          keyboardType="email-address"
          onChangeText={(text) => handleInputChange("email", text)}
        />

        <TextInput
          placeholder="Password"
          placeholderTextColor="#6b7280"
          style={styles.input}
          secureTextEntry
          onChangeText={(text) => handleInputChange("password", text)}
        />

        <Pressable style={styles.submitButton} onPress={handleRegister}>
          <Text style={styles.submitButtonText}>Register</Text>
        </Pressable>

        <View style={styles.signinRow}>
          <Text style={styles.signinText}>Have an account? </Text>
          <Pressable onPress={() => navigation.replace("Login")}>
            <Text style={styles.signinLink}>Sign in</Text>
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
  submitButton: {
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
  submitButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
  signinRow: {
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  signinText: {
    color: "#6b7280",
    fontSize: 14,
  },
  signinLink: {
    color: "#0a66c2",
    fontWeight: "700",
    fontSize: 14,
  },
});
