import Follow from "../models/Follow.js";
import { redis } from "../config/redis.js";

export const followTypeDefs = `#graphql
type Follow {
    _id: ID
    followingId: ID
    followerId: ID
    createdAt: String
    updatedAt: String
}

type Mutation {
  follow(followingId: ID): String
  unfollow(followingId: ID): String
}
`;

export const followResolvers = {
  Mutation: {
    follow: async(_, args, contextValue) => {
      const user = await contextValue.authentication()
      const message = await Follow.follow(args.followingId, user._id)

      await redis.del(`Following:${user._id}`);
      await redis.del(`Followers:${args.followingId}`);

      return message
    },
    unfollow: async(_, args, contextValue) => {
      const user = await contextValue.authentication()
      const message = await Follow.unfollow(args.followingId, user._id)

      await redis.del(`Following:${user._id}`);
      await redis.del(`Followers:${args.followingId}`);

      return message
    }
  },
};
