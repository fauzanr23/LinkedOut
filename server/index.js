import "dotenv/config"
import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { userResolvers, userTypeDefs } from './schemas/userSchema.js';
import { connect } from './config/mongodb.js';
import { postResolvers, postTypeDefs } from './schemas/postSchema.js';
import authentication from "./helpers/authentication.js";
import { followResolvers, followTypeDefs } from "./schemas/followSchema.js";

await connect()

const server = new ApolloServer({
  typeDefs: [userTypeDefs, postTypeDefs, followTypeDefs],
  resolvers: [userResolvers, postResolvers, followResolvers],
  introspection: true
});

const { url } = await startStandaloneServer(server, {
  listen: { port: process.env.PORT },
  context: async ({req, res}) => {

    return {authentication: async () => authentication(req)}
  }
});

console.log(`🚀  Server ready at: ${url}`);
