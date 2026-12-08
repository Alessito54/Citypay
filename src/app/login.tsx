import { LightThemeScope } from '@/features/theme/theme-context';
import { router } from 'expo-router';

import { LoginScreen } from '@/features/auth/login-screen';

export default function Login() {
  return (
    <LightThemeScope>
      <LoginScreen onSuccess={() => router.replace('/loading')} />
    </LightThemeScope>
  );
}
