import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google],
  pages: {
    signIn: "/signin",
  },
  callbacks: {
    signIn({ user }) {
      // Only the allowlisted email can access this app.
      // Set AUTH_ALLOWED_EMAIL in .env.local to your Google account email.
      return user.email === process.env.AUTH_ALLOWED_EMAIL;
    },
    authorized({ auth }) {
      return !!auth?.user;
    },
  },
});
