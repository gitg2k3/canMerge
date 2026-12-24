import { notFound } from "next/navigation";

// Deeper unknown paths (e.g. /pr/express-entry/foo) get the site's 404 with header and footer.
export default function CatchAll() {
  notFound();
}
