import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import HomeNavigator from "./HomeNavigator";
import { CreatePostScreen } from "../screens/CreatePostScreen";
import { SearchScreen } from "../screens/SearchScreen";
import { Image, StyleSheet } from "react-native";

const Tab = createBottomTabNavigator();

const tabIcons = {
  home: require("../assets/home.png"),
  add: require("../assets/add.png"),
  search: require("../assets/search.png"),
};

export default function MainNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarShowLabel: true,
        tabBarLabelStyle: styles.tabLabel,
        tabBarStyle: styles.tabBar,
      }}
    >
      <Tab.Screen
        name="HomeScreen"
        component={HomeNavigator}
        options={{
          headerShown: false,
          tabBarLabel: "Home",
          tabBarIcon: ({ focused }) => (
            <Image
              source={tabIcons.home}
              style={[styles.tabIcon, focused && styles.tabIconActive]}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Create Post"
        component={CreatePostScreen}
        options={{
          headerShown: false,
          tabBarLabel: "Post",
          tabBarIcon: ({ focused }) => (
            <Image
              source={tabIcons.add}
              style={[styles.tabIcon, focused && styles.tabIconActive]}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Search"
        component={SearchScreen}
        options={{
          tabBarLabel: "Search",
          tabBarIcon: ({ focused }) => (
            <Image
              source={tabIcons.search}
              style={[styles.tabIcon, focused && styles.tabIconActive]}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 64,
    paddingTop: 6,
    paddingBottom: 8,
    backgroundColor: "#ffffff",
    borderTopColor: "#e5e7eb",
  },
  tabLabel: {
    fontSize: 12,
    marginBottom: 2,
  },
  tabIcon: {
    width: 22,
    height: 22,
    marginBottom: 2,
    tintColor: "#6b7280",
  },
  tabIconActive: {
    tintColor: "#0a66c2",
  },
});
