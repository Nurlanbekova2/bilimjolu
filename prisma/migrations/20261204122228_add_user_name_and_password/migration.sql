-- CreateTable
CREATE TABLE "reviews" (
    "id" TEXT NOT NULL,
    "user_id" TEXT,
    "author_name" VARCHAR(120) NOT NULL,
    "initials" VARCHAR(8) NOT NULL DEFAULT '',
    "color" VARCHAR(32) NOT NULL DEFAULT '#7c3aed',
    "stars" INTEGER NOT NULL DEFAULT 5,
    "text_ru" TEXT NOT NULL,
    "text_kg" TEXT,
    "text_en" TEXT,
    "approved" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reviews_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
