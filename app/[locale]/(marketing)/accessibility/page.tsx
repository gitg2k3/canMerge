import { LegalView, legalMetadata } from "@/components/marketing/LegalView";

export const generateMetadata = () => legalMetadata("accessibility");
export default function Page() {
  return <LegalView slug="accessibility" />;
}
