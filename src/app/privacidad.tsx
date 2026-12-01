import { LegalDocument } from "@/components/legal-document";
import { PRIVACY_NOTICE } from "@/constants/legal";

export default function Privacy() {
  return <LegalDocument title="Aviso de Privacidad" sections={PRIVACY_NOTICE} />;
}
