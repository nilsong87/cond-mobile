import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ title: 'Login' }} />
      <Stack.Screen name="packages" options={{ title: 'Encomendas' }} />
      <Stack.Screen name="reservations" options={{ title: 'Reservas' }} />
      {/* Adicione outras telas aqui */}
    </Stack>
  );
}