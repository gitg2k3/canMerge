import { LegalView, legalMetadata } from "@/components/marketing/LegalView";

export const generateMetadata = () => legalMetadata("privacy");
export default function Page() {
  return <LegalView slug="privacy" />;
}
