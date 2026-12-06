-- CreateTable
CREATE TABLE "school_regulations" (
    "id" TEXT NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT NOT NULL,
    "category" VARCHAR(50) NOT NULL,
    "severity" VARCHAR(20) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "class_id" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "school_regulations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "school_regulations_class_id_idx" ON "school_regulations"("class_id");

-- CreateIndex
CREATE INDEX "school_regulations_category_idx" ON "school_regulations"("category");

-- CreateIndex
CREATE INDEX "school_regulations_is_active_idx" ON "school_regulations"("is_active");

-- AddForeignKey
ALTER TABLE "school_regulations" ADD CONSTRAINT "school_regulations_class_id_fkey" FOREIGN KEY ("class_id") REFERENCES "classes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
