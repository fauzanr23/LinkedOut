import Post from "../models/Post.js";
import { redis } from "../config/redis.js";

export const postTypeDefs = `#graphql
type Comment {
  content: String
  username: String
  createdAt: String
  updatedAt: String
}

type Like {
  username: String
  createdAt: String
  updatedAt: String
}

type User {
    _id: ID
    name: String
    username: String
    email: String
}

type Post {
    _id: ID
    content: String
    tags: [String]
    imgUrl: String
    authorId: ID
    Author: User
    comments: [Comment]
    likes: [Like]
    createdAt: String
    updatedAt: String
}

type Query {
  getPosts: [Post]
  getPostById(id: ID): Post
  getPostsByUserId(userId: ID): [Post]
}

input PostInput {
    content: String
    tags: [String]
    imgUrl: String
}

type Mutation {
  addPost(newPost: PostInput): String
  addComment(content: String, postId: ID): String
  addLike(postId: ID): String
  removeLike(postId: ID): String
}
`;

export const postResolvers = {
  Query: {
    getPosts: async (_, args, contextValue) => {
      await contextValue.authentication();
      const cache = await redis.get("Posts");
      if (cache) {
        return JSON.parse(cache);
      }
      const posts = await Post.getPosts();

      await redis.set("Posts", JSON.stringify(posts));

      return posts;
    },
    getPostById: async (_, args, contextValue) => {
      await contextValue.authentication();
      const { id } = args;
      const post = await Post.getPostById(id);

      return post;
    },
    getPostsByUserId: async (_, args, contextValue) => {
      await contextValue.authentication();
      const { userId } = args;
      const posts = await Post.getPostsByUserId(userId);

      return posts;
    },
  },
  Mutation: {
    addPost: async (_, args, contextValue) => {
      const user = await contextValue.authentication();
      const { content, tags, imgUrl } = args.newPost;
      const message = await Post.addPost({ content, tags, imgUrl }, user._id);

      await redis.del("Posts");

      return message;
    },
    addComment: async (_, args, contextValue) => {
      const user = await contextValue.authentication();
      const { content, postId } = args;
      const message = await Post.addComment(content, postId, user.username);

      await redis.del("Posts");

      return message;
    },
    addLike: async (_, args, contextValue) => {
      const user = await contextValue.authentication();
      const { postId } = args;

      const message = await Post.addLike(postId, user.username);

      await redis.del("Posts");
      return message;
    },
    removeLike: async (_, args, contextValue) => {
      const user = await contextValue.authentication();
      const { postId } = args;

      const message = await Post.removeLike(postId, user.username);

      await redis.del("Posts");
      return message;
    },
  },
};
