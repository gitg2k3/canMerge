import { LegalView, legalMetadata } from "@/components/marketing/LegalView";

export const generateMetadata = () => legalMetadata("disclaimer");
export default function Page() {
  return <LegalView slug="disclaimer" />;
}
