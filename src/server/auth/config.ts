import { PrismaAdapter } from "@auth/prisma-adapter";
import { type DefaultSession, type NextAuthConfig } from "next-auth";
import PatreonProvider from "next-auth/providers/patreon";

import { db } from "@/server/db";

/**
 * Module augmentation for `next-auth` types. Allows us to add custom properties to the `session`
 * object and keep type safety.
 *
 * @see https://next-auth.js.org/getting-started/typescript#module-augmentation
 */
declare module "next-auth" {
  interface Session extends DefaultSession {
    accessToken: string;
    user: {
      id?: string;
      creatorCampaignId?: string;
      // ...other properties
      // role: UserRole;
    } & DefaultSession["user"];
  }

  // interface AdapterUser {
  //   // ...other properties
  // }
}

import { type UserPatreon } from "@/schemas/UserPatreon";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { env } from "@/env";
import { JWT } from "next-auth/jwt";
declare module "next-auth/jwt" {
  /** Returned by the `jwt` callback and `auth`, when using JWT sessions */
  interface JWT {
    /** OpenID ID Token */
    id?: string;
    creatorCampaignId?: string;
  }
}

/**
 * Options for NextAuth.js used to configure adapters, providers, callbacks, etc.
 *
 * @see https://next-auth.js.org/configuration/options
 */
export const authConfig = {
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 48, // 48h
  },
  jwt: {
    maxAge: 60 * 60 * 48, // 48h
  },
  providers: [
    PatreonProvider({
      authorization: {
        params: {
          scope: "campaigns identity.memberships identity[email] campaigns.members identity campaigns.members[email] campaigns.members.address",
        },
      },
      clientId: env.AUTH_PATREON_ID,
      clientSecret: env.AUTH_PATREON_SECRET,
    }),
    /**
     * ...add more providers here.
     *
     * Most other providers require a bit more work than the Discord provider. For example, the
     * GitHub provider requires you to add the `refresh_token_expires_in` field to the Account
     * model. Refer to the NextAuth.js docs for the provider you want to use. Example:
     *
     * @see https://next-auth.js.org/providers/github
     */
  ],
  pages: {
    error: "/",
  },
  adapter: PrismaAdapter(db),
  callbacks: {
    jwt({ token, account, user, profile }) {
      // console.log("JWT ->>>>>>", token, account, user, profile);
      if (account) {
        token.accessToken = account.access_token;
        token.tokenType = account.token_type;
        token.id = user.id;
        token.creatorCampaignId = (profile?.data as UserPatreon).relationships?.campaign?.data.id;
      }
      return token;
    },
    session: ({ session, token }) => {
      // console.log("SESSION ->>>>>>", session, user, token);
      return {
        ...session,
        accessToken: token.accessToken,
        user: {
          ...session.user,
          id: token.id,
          creatorCampaignId: token.creatorCampaignId,
        },
      };
    },
  },
} satisfies NextAuthConfig;
