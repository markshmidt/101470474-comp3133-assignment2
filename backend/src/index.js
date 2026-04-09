import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { typeDefs, createResolvers } from './schema.js';
import { User } from './models/User.js';
import { Employee } from './models/Employee.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/comp3133_a2';
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';
const PORT = Number(process.env.PORT || 4000);

const resolvers = createResolvers({
  User,
  Employee,
  jwtSign: jwt.sign,
  jwtSecret: JWT_SECRET,
  bcrypt
});

const server = new ApolloServer({
  typeDefs,
  resolvers,
  formatError: (err) => {
    return { message: err.message };
  }
});

await mongoose.connect(MONGODB_URI);

const { url } = await startStandaloneServer(server, {
  listen: { port: PORT },
  context: async ({ req }) => {
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
    let userId = null;
    if (token) {
      try {
        const payload = jwt.verify(token, JWT_SECRET);
        userId = payload.sub;
      } catch {
        userId = null;
      }
    }
    return { userId };
  }
});

console.log(`GraphQL ready at ${url}`);
