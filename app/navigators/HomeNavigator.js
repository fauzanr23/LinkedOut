import { HomeScreen } from "../screens/HomeScreen";
import { LoginScreen } from "../screens/LoginScreen";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { ProfileScreen } from "../screens/ProfileScreen";
import { useNavigation } from "@react-navigation/native";
import { useContext } from "react";
import AuthContext from "../contexts/AuthContext";
import * as SecureStore from "expo-secure-store";
import { gql } from "@apollo/client";
import { useQuery } from "@apollo/client/react";
import { Alert, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { DrawerContentScrollView, DrawerItemList } from "@react-navigation/drawer";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { openProfile as navigateToProfile } from "../utils/openProfile";
import client from "../config/apollo";

const Drawer = createDrawerNavigator();

const GET_USER_BY_ID = gql`
  query GetUserById($id: ID) {
    getUserById(id: $id) {
      _id
      name
      username
    }
  }
`;

export default function HomeNavigator() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const authContext = useContext(AuthContext);
  const { data: userData } = useQuery(GET_USER_BY_ID, {
    variables: { id: authContext.userId },
    skip: !authContext.userId,
  });

  const user = userData?.getUserById;

  const handleLogout = async () => {
    await SecureStore.deleteItemAsync("access_token");
    await SecureStore.deleteItemAsync("username");
    await client.clearStore();
    authContext.setUsername("");
    authContext.setUserId(null);
    authContext.setIsSignIn(false);
  };

  const renderDrawerContent = (props) => {
    const handleProfilePress = () => {
      const profileUserId = authContext.userId || user?._id;

      navigateToProfile(navigation, profileUserId);

      props.navigation.closeDrawer();
    };

    const handlePlaceholderPress = (label) => {
      Alert.alert("Coming Soon", `${label} will be available soon.`);
    };

    return (
    <View style={styles.drawerContainer}>
      <DrawerContentScrollView
        {...props}
        contentContainerStyle={[
          styles.drawerScrollContent,
          { paddingTop: insets.top + 12 },
        ]}
      >
        <Pressable style={styles.profileSection} onPress={handleProfilePress}>
          <Image
            source={{
              uri: `https://i.pravatar.cc/300?u=${user?.username || authContext.username}`,
            }}
            style={styles.avatar}
          />
          <Text style={styles.nameText}>{user?.name || "User"}</Text>
          <Text style={styles.usernameText}>@{user?.username || authContext.username}</Text>
        </Pressable>

        <View style={styles.middleSection}>
          <Pressable
            style={styles.placeholderItem}
            onPress={() => handlePlaceholderPress("Groups")}
          >
            <Text style={styles.placeholderText}>Groups</Text>
          </Pressable>

          <Pressable
            style={styles.placeholderItem}
            onPress={() => handlePlaceholderPress("Activities")}
          >
            <Text style={styles.placeholderText}>Activities</Text>
          </Pressable>

          <DrawerItemList {...props} />

          <Pressable
            style={[styles.placeholderItem, styles.settingsItem]}
            onPress={() => handlePlaceholderPress("Settings")}
          >
            <Text style={styles.placeholderText}>Settings</Text>
          </Pressable>
        </View>
      </DrawerContentScrollView>

      <View style={styles.bottomSection}>
        <View style={styles.separator} />
        <Pressable style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>
      </View>
    </View>
    );
  };

  return (
    <Drawer.Navigator drawerContent={renderDrawerContent}>
      <Drawer.Screen
        name="Home"
        component={HomeScreen}
        options={{ drawerItemStyle: { display: "none" } }}
      />
      <Drawer.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ drawerItemStyle: { display: "none" } }}
        listeners={() => ({
          drawerItemPress: (e) => {
            e.preventDefault();
            navigateToProfile(navigation, authContext.userId);
          },
        })}
      />
      <Drawer.Screen
        name="Logout"
        component={LoginScreen}
        options={{ drawerItemStyle: { display: "none" } }}
        listeners={() => ({
          drawerItemPress: async (e) => {
            e.preventDefault();

            await handleLogout();
          },
        })}
      />
    </Drawer.Navigator>
  );
}

const styles = StyleSheet.create({
  drawerContainer: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  drawerScrollContent: {
    paddingTop: 10,
  },
  profileSection: {
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    marginBottom: 8,
  },
  middleSection: {
    paddingHorizontal: 8,
  },
  placeholderItem: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 2,
  },
  settingsItem: {
    marginTop: 8,
  },
  placeholderText: {
    fontSize: 15,
    color: "#111827",
    fontWeight: "500",
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    marginBottom: 10,
  },
  nameText: {
    fontSize: 17,
    fontWeight: "700",
    color: "#111827",
  },
  usernameText: {
    fontSize: 13,
    color: "#6b7280",
    marginTop: 2,
  },
  bottomSection: {
    paddingHorizontal: 20,
    paddingBottom: 28,
  },
  separator: {
    height: 1,
    backgroundColor: "#e5e7eb",
    marginBottom: 14,
  },
  logoutButton: {
    paddingVertical: 8,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
  },
});
