import { LegalDocument } from "@/components/legal-document";
import { TERMS } from "@/constants/legal";

export default function Terms() {
  return <LegalDocument title="Términos y Condiciones" sections={TERMS} />;
}
