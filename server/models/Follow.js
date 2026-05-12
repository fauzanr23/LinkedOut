import { ObjectId } from "mongodb";
import { getDB } from "../config/mongodb.js";

export default class Follow {
  static getCollection() {
    const db = getDB();
    const collection = db.collection("Follows");

    return collection;
  }

  static async follow(followingId, followerId) {
    const collection = this.getCollection();

    followingId = new ObjectId(followingId);
    followerId = new ObjectId(followerId);

    const isFollowed = await collection.findOne({
      followingId,
      followerId
    });
    if (isFollowed) {
      throw new Error("You have already followed this account");
    }

    const newFollow = {
      followingId,
      followerId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await collection.insertOne(newFollow);

    return "Successfully followed";
  }

  static async unfollow(followingId, followerId) {
    const collection = this.getCollection();

    if (!followingId) {
      throw new Error("Following user does not exist");
    }

    const _followingId = new ObjectId(followingId);
    const _followerId = new ObjectId(followerId);

    const isFollowed = await collection.findOne({
      followingId: _followingId,
      followerId: _followerId,
    });

    if(isFollowed){
      await collection.deleteOne({
        _id: isFollowed._id,
      });
    }

    return "Successfully unfollowed";
  }
}
