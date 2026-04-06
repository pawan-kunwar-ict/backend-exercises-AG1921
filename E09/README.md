# Exercise set 09 GraphQL with Apollo Server

AI assistance: AI20% (Used for guidance on Passport.js configuration, session management, and debugging authentication issues)

This project implements a GraphQL API for managing album data using Apollo Server. The application was developed in four stages: setting up a GraphQL server, implementing queries, adding mutations, and integrating MongoDB.

## Task 1 - GraphQL Server Setup and Schema

A GraphQL server was created using Apollo Server. A schema was defined to represent album data.

Schema:
Album
id: ID!
artist: String!
title: String!
year: Int!
Query:
albums: Returns all albums

Mock data (array of albums) was used for initial testing.

Screenshot results
![results](./screenshots/Task%201%20.png)


## Task 2 - Query Implementation and Testing

Queries were implemented to:

Fetch all albums
Fetch a single album by ID
Example Queries:
query {
  albums {
    id
    artist
    title
    year
  }
}
query {
  album(id: "1") {
    id
    artist
    title
    year
  }
}

These queries were tested successfully using Apollo Sandbox.

Output results
![results](./screenshots/Task%202.png)
![resukts](./screenshots/Task2%20.1.png)

## Task 3 - Mutation Implementation

A mutation was added to delete an album.

Mutation:
deleteAlbum(id: ID!): String
Example:
mutation {
  deleteAlbum(id: "1")
}

The mutation removes the album and returns a success message. Error handling was added for invalid IDs.

output results
![results](./screenshots/Task%203.1.png)
![results](./screenshots/Task%203.2.png)


## Task 4 - MongoDB Integration

The application was refactored to use MongoDB instead of static data.

Implementation:
Mongoose was used for database interaction
A model was created for albums
MongoDB Atlas was used as the database
Database:
Database name: albums_graphql
Collection: albums
Changes:
Replaced array-based data with MongoDB queries
Updated resolvers to use:
Album.find()
Album.findById()
Album.findByIdAndDelete()
Example Query:
query {
  albums {
    id
    artist
    title
    year
  }
}
Example Mutation:
mutation {
  deleteAlbum(id: "MONGODB_ID")
}

All operations were tested successfully in Apollo Sandbox.

Output results
![results](./screenshots/Task%204.png)
![results](./screenshots/Task%204.1.png)
![results](./screenshots/Task%204.2.png)

Technologies Used
Node.js
Apollo Server
GraphQL
MongoDB Atlas
Mongoose

Screenshots

Screenshots demonstrating queries, mutations, and MongoDB integration are included in the screenshots folder.

Conclusion

This project demonstrates how to build a GraphQL API, implement queries and mutations, and integrate a database. The application successfully performs CRUD operations using MongoDB and Apollo Server.