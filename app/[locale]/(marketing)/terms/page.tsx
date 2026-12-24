import { LegalView, legalMetadata } from "@/components/marketing/LegalView";

export const generateMetadata = () => legalMetadata("terms");
export default function Page() {
  return <LegalView slug="terms" />;
}
