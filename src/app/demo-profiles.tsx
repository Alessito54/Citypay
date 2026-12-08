import { LightThemeScope } from '@/features/theme/theme-context';
import { DemoProfilesScreen } from '@/features/auth/demo-profiles-screen';

export default function DemoProfiles() {
  return (
    <LightThemeScope>
      <DemoProfilesScreen />
    </LightThemeScope>
  );
}
