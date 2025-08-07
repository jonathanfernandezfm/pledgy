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
          scope: "campaigns identity identity.memberships identity[email]",
        },
      },
      clientId: env.AUTH_PATREON_ID,
      clientSecret: env.AUTH_PATREON_SECRET,
      id: "patreon",
      profile: async (profile, tokens) => {
        console.log("PATREON PROFILE ->>>>>>", profile, tokens);

        const acc = await db.account.findUnique({
          select: { scope: true },
          where: {
            provider_providerAccountId: {
              provider: "patreon",
              providerAccountId: (profile.data as UserPatreon)?.id,
            },
          },
        });

        if (acc === null) {
          return {
            id: (profile.data as UserPatreon).id,
            name: (profile.data as UserPatreon).attributes.full_name,
            email: (profile.data as UserPatreon).attributes.email,
            image: (profile.data as UserPatreon).attributes.image_url,
            data: profile,
          };
        }

        const accScopes = acc.scope?.split(" ") ?? [];
        const newScopes = tokens.scope?.split(" ");

        const subSet = new Set(accScopes);
        const storedScopes = new Set(subSet);

        if (newScopes) {
          newScopes.forEach((scope) => storedScopes.add(scope));
        }

        const finalScopesSet = new Set(storedScopes);
        const finalScopes = Array.from(finalScopesSet).join(" ");

        await db.account.update({
          data: {
            id_token: tokens.id_token,
            access_token: tokens.access_token,
            refresh_token: tokens.refresh_token,
            expires_at: tokens.expires_at,
            scope: finalScopes,
            token_type: tokens.token_type,
          },
          where: {
            provider_providerAccountId: {
              provider: "patreon",
              providerAccountId: (profile.data as UserPatreon).id,
            },
          },
        });

        return {
          id: (profile.data as UserPatreon).id,
          name: (profile.data as UserPatreon).attributes.full_name,
          email: (profile.data as UserPatreon).attributes.email,
          image: (profile.data as UserPatreon).attributes.image_url,
          data: profile,
        };
      },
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
