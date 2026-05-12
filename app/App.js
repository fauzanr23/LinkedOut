import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { StyleSheet } from "react-native";
import { LoginScreen } from "./screens/LoginScreen";
import { RegisterScreen } from "./screens/RegisterScreen";
import MainNavigator from "./navigators/MainNavigator";
import { PostDetailScreen } from "./screens/PostDetailScreen";
import { ProfileScreen } from "./screens/ProfileScreen";
import { ApolloProvider } from "@apollo/client/react";
import client from "./config/apollo";
import AuthContext from "./contexts/AuthContext";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import { Buffer } from "buffer";

const Stack = createNativeStackNavigator();

export default function App() {
  const [isSignIn, setIsSignIn] = useState(false);
  const [username, setUsername] = useState("");
  const [userId, setUserId] = useState(null);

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

  const checkToken = () => {
    return SecureStore.getItem("access_token");
  };

  useEffect(() => {
    const token = checkToken();
    if (token) {
      setIsSignIn(true);
      setUsername(SecureStore.getItem("username") || "");
      setUserId(decodeUserIdFromToken(token));
    }
  }, []);
  return (
    <AuthContext value={{ isSignIn, setIsSignIn, username, setUsername, userId, setUserId }}>
      <ApolloProvider client={client}>
        <NavigationContainer>
          <Stack.Navigator>
            {isSignIn ? (
              <>
                <Stack.Screen
                  name="MainNavigator"
                  component={MainNavigator}
                  options={{ headerShown: false }}
                />
                <Stack.Screen name="Post Detail" component={PostDetailScreen} />
                <Stack.Screen name="Profile" component={ProfileScreen} />
              </>
            ) : (
              <>
              <Stack.Screen
                name="Login"
                component={LoginScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="Register"
                component={RegisterScreen}
                options={{ headerShown: false }}
              />
              </>
            )}
          </Stack.Navigator>
        </NavigationContainer>
      </ApolloProvider>
    </AuthContext>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
});
