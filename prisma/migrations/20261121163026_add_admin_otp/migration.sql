-- CreateTable
CREATE TABLE "admin_accounts" (
    "id" TEXT NOT NULL,
    "login" VARCHAR(100) NOT NULL,
    "password_hash" TEXT NOT NULL,
    "telegram_chat_id" VARCHAR(64) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admin_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_otp_codes" (
    "id" TEXT NOT NULL,
    "admin_id" TEXT NOT NULL,
    "code" VARCHAR(6) NOT NULL,
    "expires_at" TIMESTAMPTZ NOT NULL,
    "used_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admin_otp_codes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "admin_accounts_login_key" ON "admin_accounts"("login");

-- AddForeignKey
ALTER TABLE "admin_otp_codes" ADD CONSTRAINT "admin_otp_codes_admin_id_fkey" FOREIGN KEY ("admin_id") REFERENCES "admin_accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
