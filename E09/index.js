import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import connectDB from './db.js';
import Album from './models/album.model.js';

await connectDB();

const typeDefs = `#graphql
  type Album {
    id: ID!
    artist: String!
    title: String!
    year: Int!
  }

  type Query {
    albums: [Album!]!
    album(id: ID!): Album
  }

  type Mutation {
    deleteAlbum(id: ID!): String
  }
`;

const resolvers = {
  Query: {
    albums: async () => {
      return await Album.find({});
    },
    album: async (_, args) => {
      return await Album.findById(args.id);
    }
  },
  Mutation: {
    deleteAlbum: async (_, args) => {
      const deletedAlbum = await Album.findByIdAndDelete(args.id);

      if (!deletedAlbum) {
        return 'Album not found';
      }

      return 'Album deleted successfully';
    }
  }
};

const server = new ApolloServer({
  typeDefs,
  resolvers
});

const { url } = await startStandaloneServer(server, {
  listen: { port: 4000 }
});

console.log(`Server ready at ${url}`);