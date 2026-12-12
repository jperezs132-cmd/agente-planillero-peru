-- Crear tabla PasswordReset para recuperación de contraseña
-- Ejecutar en: Supabase SQL Editor
-- https://supabase.com/dashboard/project/bonfbedxinkkvcusfrvo/sql/new

CREATE TABLE IF NOT EXISTS "PasswordReset" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "usado" BOOLEAN NOT NULL DEFAULT false,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PasswordReset_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "PasswordReset_token_key" ON "PasswordReset"("token");
CREATE INDEX IF NOT EXISTS "PasswordReset_email_idx" ON "PasswordReset"("email");

-- Foreign key hacia User (email)
ALTER TABLE "PasswordReset" DROP CONSTRAINT IF EXISTS "PasswordReset_email_fkey";
ALTER TABLE "PasswordReset" ADD CONSTRAINT "PasswordReset_email_fkey"
    FOREIGN KEY ("email") REFERENCES "User"("email")
    ON DELETE CASCADE ON UPDATE CASCADE;

-- Success!
