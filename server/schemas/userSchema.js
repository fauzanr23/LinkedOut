import { redis } from "../config/redis.js";
import User from "../models/User.js";

export const userTypeDefs = `#graphql
type Following {
    _id: ID
    name: String
    username: String
    email: String
}

type Follower {
    _id: ID
    name: String
    username: String
    email: String
}

type User {
    _id: ID
    name: String
    username: String
    email: String
    Following:  [Following]
    Followers:  [Follower]
}


type Query {
  getUsers: [User]
  getUserById(id: ID): User
  searchUser(query: String): [User]
}

input RegisterInput {
  name: String
  email: String
  username: String
  password: String
}

type Mutation {
  register(newUser: RegisterInput): String
  login(username: String, password: String): String
}
`;

export const userResolvers = {
  Query: {
    getUsers: async (_, args, contextValue) => {
      await contextValue.authentication();
      const cache = await redis.get("Users");
      if (cache) {
        return JSON.parse(cache);
      }
      const users = await User.getUsers();

      await redis.set("Users", JSON.stringify(users));
      
      return users;
    },
    getUserById: async (_, args, contextValue) => {
      await contextValue.authentication();
      const { id } = args;
      const user = await User.getUserById(id);

      return user;
    },
    searchUser: async (_, args, contextValue) => {
      await contextValue.authentication();
      const { query } = args;
      const users = await User.searchUser(query);

      return users;
    },
  },
  Mutation: {
    register: async (_, args) => {
      const { name, email, username, password } = args.newUser;
      const message = await User.register({ name, email, username, password });

      await redis.del("Users");
      return message;
    },
    login: async (_, args) => {
      const { username, password } = args;
      const access_token = await User.login({ username, password });

      return access_token;
    },
  },
};
