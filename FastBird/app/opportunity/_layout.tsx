import { Stack } from 'expo-router';

export default function OpportunityLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="details" />
      <Stack.Screen name="contact" />
    </Stack>
  );
}