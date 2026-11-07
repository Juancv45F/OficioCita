import { useNavigation } from "expo-router";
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
  // El router imperativo no existe durante el render estático: lanza y deja la ruta sin HTML
  const navigation = useNavigation();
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
      {navigation.canGoBack() && (
        <Action secondary onPress={() => navigation.goBack()}>
          Volver
        </Action>
      )}
    </AuthShell>
  );
}
