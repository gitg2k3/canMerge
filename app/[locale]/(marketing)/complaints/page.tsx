import { LegalView, legalMetadata } from "@/components/marketing/LegalView";

export const generateMetadata = () => legalMetadata("complaints");
export default function Page() {
  return <LegalView slug="complaints" />;
}
