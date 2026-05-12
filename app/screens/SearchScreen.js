import { useCallback, useState } from "react";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { gql } from "@apollo/client";
import { useQuery } from "@apollo/client/react";
import { openProfile as navigateToProfile } from "../utils/openProfile";

export const SEARCH_USER = gql`
  query SearchUser($query: String) {
    searchUser(query: $query) {
      _id
      name
      username
    }
  }
`;

export const GET_USERS = gql`
  query GetUsers {
    getUsers {
      _id
      name
      username
    }
  }
`;

export function SearchScreen() {
  const navigation = useNavigation();
  const [search, setSearch] = useState("");
  const trimmedQuery = search.trim();

  const {
    data: allUsersData,
    previousData: allUsersPreviousData,
    loading: allUsersLoading,
    error: allUsersError,
    refetch: refetchUsers,
  } = useQuery(GET_USERS, {
    fetchPolicy: "cache-and-network",
    nextFetchPolicy: "cache-first",
  });

  const {
    data: searchUsersData,
    previousData: searchUsersPreviousData,
    loading: searchUsersLoading,
    error: searchUsersError,
  } = useQuery(SEARCH_USER, {
    variables: { query: trimmedQuery },
    skip: !trimmedQuery,
  });

  const openProfile = (id) => {
    navigateToProfile(navigation, id);
  };

  const users = trimmedQuery
    ? searchUsersData?.searchUser || searchUsersPreviousData?.searchUser || []
    : allUsersData?.getUsers || allUsersPreviousData?.getUsers || [];

  const loading = trimmedQuery ? searchUsersLoading : allUsersLoading;
  const error = trimmedQuery ? searchUsersError : allUsersError;

  useFocusEffect(
    useCallback(() => {
      void refetchUsers();
    }, [refetchUsers])
  );

  if (loading && users.length === 0)
    return (
      <View style={styles.loadingContainer}>
        <Text>loading...</Text>
      </View>
    );

  const renderItem = ({ item }) => (
    <Pressable style={styles.userCard} onPress={() => openProfile(item._id)}>
      <Image
        source={{ uri: `https://i.pravatar.cc/300?u=${item.username}` }}
        style={styles.profilePicture}
      />
      <View>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.username}>{item.username}</Text>
      </View>
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchBox}>
        {!search.trim() ? (
          <Image
            source={require("../assets/search.png")}
            style={styles.searchIcon}
          />
        ) : null}
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search users"
          placeholderTextColor="#6b7280"
          style={styles.input}
          autoCapitalize="none"
        />
      </View>

      <FlatList
        data={users}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {loading ? "Loading users..." : "No users found."}
          </Text>
        }
      />

      {error ? <Text style={styles.errorText}>error: {error.message}</Text> : null}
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
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 48,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
  },
  searchIcon: {
    width: 16,
    height: 16,
    marginRight: 8,
    tintColor: "#6b7280",
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: "#111827",
  },
  listContainer: {
    paddingTop: 12,
    paddingBottom: 20,
    gap: 8,
  },
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
  },
  profilePicture: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  name: {
    color: "#111827",
    fontSize: 15,
    fontWeight: "700",
  },
  username: {
    color: "#6b7280",
    fontSize: 13,
    marginTop: 2,
  },
  emptyText: {
    textAlign: "center",
    color: "#6b7280",
    marginTop: 20,
    fontSize: 14,
  },
  errorText: {
    color: "#b91c1c",
    fontSize: 13,
    marginTop: 8,
    textAlign: "center",
  },
});
