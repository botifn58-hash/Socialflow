-- Add profile metadata for OAuth-linked accounts.
ALTER TABLE "SocialAccount" ADD COLUMN "avatarUrl" TEXT;
