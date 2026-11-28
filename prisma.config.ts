import "dotenv/config";
import { definePrismaConfig } from "@prisma/cli-engine";

export default definePrismaConfig({
  orm: {
    schema: "prisma/schema.prisma",
    adapter: {
      type: "pg",
      url: process.env.DATABASE_URL!,
    },
    family: "node",
    target: "esm",
  },
});
