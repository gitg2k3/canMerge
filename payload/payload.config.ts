import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildConfig } from "payload";
import sharp from "sharp";
import { contentCollections } from "./collections/content";
import { leadCollections } from "./collections/leads";
import { globals } from "./globals";

const dirname = path.dirname(fileURLToPath(import.meta.url));

if (!process.env.PAYLOAD_SECRET) throw new Error("PAYLOAD_SECRET is not set (see .env.example).");

export default buildConfig({
  admin: {
    user: "users",
    importMap: { baseDir: path.resolve(dirname, "..") },
    meta: { titleSuffix: " · CanMerge admin" },
  },
  collections: [...contentCollections, ...leadCollections],
  globals,
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET,
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
  db: postgresAdapter({ pool: { connectionString: process.env.DATABASE_URI } }),
  // No public GraphQL playground; staff use the admin UI.
  graphQL: { disablePlaygroundInProduction: true },
  sharp,
});
