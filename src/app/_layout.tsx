import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack>
      {/* Configura la pantalla index para que no muestre la cabecera por defecto */}
      <Stack.Screen name="index" options={{ headerShown: false }} />
    </Stack>
  );
}