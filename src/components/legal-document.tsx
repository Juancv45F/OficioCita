import { router } from "expo-router";
import { Text, View } from "react-native";
import { Action, AuthShell, s } from "@/components/auth-ui";
import { LEGAL_UPDATED, type LegalSection } from "@/constants/legal";

export function LegalDocument({
  title,
  sections,
}: {
  title: string;
  sections: LegalSection[];
}) {
  return (
    <AuthShell title={title} subtitle={`Última actualización: ${LEGAL_UPDATED}`}>
      {sections.map((section) => (
        <View key={section.title} style={{ gap: 8 }}>
          <Text accessibilityRole="header" style={[s.label, { fontWeight: "700" }]}>
            {section.title}
          </Text>
          {section.paragraphs.map((paragraph) => (
            <Text key={paragraph} style={s.description}>
              {paragraph}
            </Text>
          ))}
        </View>
      ))}
      {router.canGoBack() && (
        <Action secondary onPress={() => router.back()}>
          Volver
        </Action>
      )}
    </AuthShell>
  );
}
