import { getDB } from "../config/mongodb.js";
import { comparePassword, hashPassword } from "../helpers/bcrypt.js";
import validator from "email-validator";
import { signToken } from "../helpers/jwt.js";
import { ObjectId } from "mongodb";

export default class User {
  static getCollection() {
    const db = getDB();
    const collection = db.collection("Users");

    return collection;
  }

  static async register(payload) {
    const collection = this.getCollection();

    const { username, email, password } = payload;

    if (!username) {
      throw new Error("Username is required");
    }
    if (!email) {
      throw new Error("Email is required");
    }
    if (!password) {
      throw new Error("Password is required");
    }

    const validateEmail = validator.validate(email);
    if (!validateEmail) {
      throw new Error("Invalid email format");
    }

    const checkUniqueMail = await collection.findOne({ email });
    if (checkUniqueMail) {
      throw new Error("Email has already been registered");
    }

    const uniqueUsername = await collection.findOne({ username });
    if (uniqueUsername) {
      throw new Error("User already exist");
    }

    const passLength = password.trim().length;
    if (passLength < 5) {
      throw new Error("Password minimum length is 5");
    }

    payload.password = hashPassword(payload.password);
    await collection.insertOne(payload);

    return "Account has been successfully registered";
  }

  static async login(payload) {
    const collection = this.getCollection();

    const { username, password } = payload;

    if (!username) {
      throw new Error("Username is required");
    }
    if (!password) {
      throw new Error("password is required");
    }

    const user = await collection.findOne({ username });
    if (!user) {
      throw new Error("Invalid username/password");
    }

    const checkPassword = comparePassword(password, user.password);
    if (!checkPassword) {
      throw new Error("Invalid username/password");
    }

    const access_token = signToken({
      _id: user._id,
      username: user.username,
      name: user.name,
    });

    return access_token;
  }

  static async searchUser(query = "") {
    const collection = this.getCollection();
    const users = await collection
      .find({
        $or: [
          { name: { $regex: query, $options: "i" } },
          { username: { $regex: query, $options: "i" } },
        ],
      })
      .toArray();

    return users;
  }

  static async getUsers() {
    const collection = this.getCollection();
    const users = await collection.find().toArray();

    return users;
  }

  static async getUserById(id) {
    const collection = this.getCollection();
    const _id = new ObjectId(id);
    const user = await collection.aggregate([
      {
        $match: {
          _id: _id,
        },
      },
      {
        $lookup: {
          from: "Follows",
          localField: "_id",
          foreignField: "followingId",
          as: "followersData",
        },
      },
      {
        $lookup: {
          from: "Users",
          localField: "followersData.followerId",
          foreignField: "_id",
          as: "Followers",
        },
      },
      {
        $lookup: {
          from: "Follows",
          localField: "_id",
          foreignField: "followerId",
          as: "followingData",
        },
      },
      {
        $lookup: {
          from: "Users",
          localField: "followingData.followingId",
          foreignField: "_id",
          as: "Following",
        },
      },
      {
        $project: {
          followersData: 0,
          followingData: 0,
          "Followers.password": 0,
          "Following.password": 0,
          password: 0,
        },
      },
    ]).toArray();

    if (user.length < 1) {
      throw new Error("User not found");
    }

    return user[0];
  }
}
