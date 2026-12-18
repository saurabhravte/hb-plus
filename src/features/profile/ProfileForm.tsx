import { Pressable, View } from 'react-native';
import { radius, type Department, type ProfileInput } from '@/core';
import { Input } from '@/components/ui/Input';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme/theme-context';

interface ProfileFormProps {
  value: ProfileInput;
  error?: string;
  /** From the `departments` table. */
  departments: readonly Department[];
  onChange: (value: ProfileInput) => void;
}

/** Name + team. Team choices come from the database, not the code. */
export function ProfileForm({ value, error, departments, onChange }: ProfileFormProps) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: 18 }}>
      <Input
        label="Full name"
        value={value.fullName}
        autoComplete="name"
        textContentType="name"
        error={error}
        onChangeText={(fullName) => onChange({ ...value, fullName })}
      />
      <View style={{ gap: 8 }}>
        <Text size="sm" weight="semibold">
          Team
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {departments.map((department) => {
            const active = value.departmentId === department.id;
            return (
              <Pressable
                key={department.id}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => onChange({ ...value, departmentId: active ? null : department.id })}
                style={{
                  height: 32,
                  paddingHorizontal: 12,
                  justifyContent: 'center',
                  borderRadius: radius.md,
                  borderWidth: 1,
                  borderColor: active ? colors.primary : colors.border,
                  backgroundColor: active ? colors.primarySoft : colors.card,
                }}
              >
                <Text size="sm" weight="medium" tone={active ? 'primary' : 'default'}>
                  {department.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}
