import { prismaAdapter } from '@prisma/orm-better-auth';
import { betterAuth } from 'better-auth';
import { db } from '../src/prisma/db';

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL || 'http://localhost:3000',

  database: prismaAdapter(db),

  emailAndPassword: {
    enabled: true,
  },

  socialProviders: {
        google: { 
            clientId: process.env.GOOGLE_CLIENT_ID as string, 
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string, 
        }, 
    },
});