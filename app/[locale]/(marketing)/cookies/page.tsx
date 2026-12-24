import { LegalView, legalMetadata } from "@/components/marketing/LegalView";

export const generateMetadata = () => legalMetadata("cookies");
export default function Page() {
  return <LegalView slug="cookies" />;
}
