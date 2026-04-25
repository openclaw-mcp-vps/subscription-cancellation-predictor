import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

import { hasAccessGrant } from "@/lib/access-store";

export const runtime = "nodejs";

const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt"
  },
  secret: process.env.NEXTAUTH_SECRET ?? "development-nextauth-secret",
  providers: [
    CredentialsProvider({
      name: "Email",
      credentials: {
        email: {
          label: "Email",
          type: "email",
          placeholder: "founder@company.com"
        }
      },
      async authorize(credentials) {
        const email = credentials?.email?.toLowerCase();

        if (!email) {
          return null;
        }

        const hasPaidAccess = await hasAccessGrant(email);
        if (!hasPaidAccess) {
          return null;
        }

        return {
          id: email,
          email,
          name: email
        };
      }
    })
  ],
  pages: {
    signIn: "/"
  }
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
