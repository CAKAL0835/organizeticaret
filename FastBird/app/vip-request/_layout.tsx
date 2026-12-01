import { Stack } from 'expo-router';

export default function VipRequestLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="create" />
      <Stack.Screen name="deposit-payment" />
      <Stack.Screen name="payment-success" />
      <Stack.Screen name="rating" />
    </Stack>
  );
}
