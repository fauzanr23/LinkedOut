import { ObjectId } from "mongodb";
import { getDB } from "../config/mongodb.js";


export default class Post {
  static getCollection() {
    const db = getDB();
    const collection = db.collection("Posts");

    return collection;
  }

  static async getPosts() {
    const collection = this.getCollection();

    const posts = await collection
      .aggregate([
        {
          $sort: {
            createdAt: -1,
          },
        },
        {
          $lookup: {
            from: "Users",
            localField: "authorId",
            foreignField: "_id",
            as: "Author",
          },
        },
        {
          $unwind: {
            path: "$Author",
          },
        },
        {
          $project: {
            "Author.password": 0,
          },
        },
      ])
      .toArray();

    return posts;
  }

  static async getPostById(id) {
    const collection = this.getCollection();
    const _id = new ObjectId(id);

    const post = await collection
      .aggregate([
        {
          $match: {
            _id: _id,
          },
        },
        {
          $lookup: {
            from: "Users",
            localField: "authorId",
            foreignField: "_id",
            as: "Author",
          },
        },
        {
          $unwind: {
            path: "$Author",
          },
        },
        {
          $project: {
            "Author.password": 0,
          },
        },
      ])
      .toArray();

    if (post.length < 1) {
      throw new Error("Post not found");
    }
    return post[0];
  }

  static async getPostsByUserId(userId) {
    const collection = this.getCollection();
    const _id = new ObjectId(userId);

    const posts = await collection
      .aggregate([
        {
          $match: {
            authorId: _id,
          },
        },
        {
          $sort: {
            createdAt: -1,
          },
        },
        {
          $lookup: {
            from: "Users",
            localField: "authorId",
            foreignField: "_id",
            as: "Author",
          },
        },
        {
          $unwind: {
            path: "$Author",
          },
        },
        {
          $project: {
            "Author.password": 0,
          },
        },
      ])
      .toArray();

    return posts;
  }

  static async addPost(payload, userId) {
    const collection = this.getCollection();
    const { content, tags, imgUrl } = payload;

    if (!content) {
      throw new Error("Content is required");
    }

    const newPost = {
      content: content,
      tags: tags || [],
      imgUrl: imgUrl || "",
      authorId: userId,
      comments: [],
      likes: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await collection.insertOne(newPost);

    return "Post has been created";
  }

  static async addComment(content, postId, username) {
    const collection = this.getCollection();

    if (!postId) {
      throw new Error("Post does not exist");
    }
    if (!content) {
      throw new Error("Content is required");
    }
    if (!username) {
      throw new Error("Username does not exist");
    }

    const newComment = {
      content,
      username,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const _id = new ObjectId(postId);

    await collection.updateOne(
      {
        _id: _id,
      },
      {
        $push: {
          comments: newComment,
        },
      },
    );

    return "Comment has been added"
  }
  static async addLike(postId, username) {
    const collection = this.getCollection();

    if (!postId) {
      throw new Error("Post does not exist");
    }
    if (!username) {
      throw new Error("Username does not exist");
    }

    const newLike = {
      username,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const _id = new ObjectId(postId);
    
    await collection.updateOne(
      {
        _id: _id,
      },
      {
        $push: {
          likes: newLike,
        },
      },
    );

    return "Post has been liked"
  }
  static async removeLike(postId, username) {
    const collection = this.getCollection();

    if (!postId) {
      throw new Error("Post does not exist");
    }
    if (!username) {
      throw new Error("Username does not exist");
    }

    const _id = new ObjectId(postId);
    const post = await collection.findOne({ _id });

    if (!post) {
      throw new Error("Post not found");
    }

    const likedByUser = post.likes?.some((like) => like.username === username);

    if (likedByUser){
      await collection.updateOne(
        {
          _id,
        },
        {
          $pull: {
            likes: {
              username,
            },
          },
        },
      );
    }

    return "Post has been unliked"
  }
}
