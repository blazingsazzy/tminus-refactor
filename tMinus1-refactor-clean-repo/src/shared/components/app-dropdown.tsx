import { Colors } from "@shared/theme/colors";
import { useState } from "react";
import { Control, Controller, FieldValues, Path } from "react-hook-form";
import { View, Pressable, Modal, StyleSheet } from "react-native";
import { AppText } from "./app-text";
import { Typography } from "@shared/theme/typography";
import { EssentialsArrowDownSvg, EssentialsArrowUpSvg } from "@shared/components/icons";

type DropdownOption = {
  label: string;
  value: string;
};

type AppDropdownProps<T extends FieldValues> = {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  placeholder?: string;
  options: DropdownOption[];
  action?: string;
  onActionPress?: () => void;
};

export function AppDropdown<T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  options,
  action,
  onActionPress,
}: AppDropdownProps<T>) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Controller
        control={control}
        name={name}
        render={({ field: { value, onChange }, fieldState: { error } }) => {
          const selected = options.find((option) => option.value === value);

          return (
            <View>
              {label || action ? (
                <View style={styles.labelContainer}>
                  {label && <AppText style={styles.label}>{label}</AppText>}

                  <View style={{ flex: 1 }} />

                  {action && (
                    <AppText style={styles.actionText} onPress={onActionPress}>
                      {action}
                    </AppText>
                  )}
                </View>
              ) : null}

              <Pressable
                onPress={() => setOpen(true)}
                style={[styles.container, error && styles.errorContainer]}
              >
                <AppText
                  color={selected ? Colors.onBackground : Colors.disabled}
                >
                  {selected?.label ?? placeholder}
                </AppText>

                {!open ? <EssentialsArrowDownSvg /> : <EssentialsArrowUpSvg />}
              </Pressable>

              {error && (
                <AppText style={styles.errorText}>{error.message}</AppText>
              )}

              <Modal visible={open} transparent animationType="slide">
                <Pressable style={{ flex: 1 }} onPress={() => setOpen(false)}>
                  <View
                    style={{
                      marginTop: "auto",
                      backgroundColor: Colors.surface,
                      borderTopLeftRadius: 24,
                      borderTopRightRadius: 24,
                      padding: 20,
                      gap: 8,
                    }}
                  >
                    {options.map((option) => (
                      <Pressable
                        key={option.value}
                        onPress={() => {
                          onChange(option.value);
                          setOpen(false);
                        }}
                        style={{
                          paddingVertical: 16,
                        }}
                      >
                        <AppText>{option.label}</AppText>
                      </Pressable>
                    ))}
                  </View>
                </Pressable>
              </Modal>
            </View>
          );
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.background,
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 16
  },
  base: {
    flex: 1,
    color: Colors.onBackground,
    fontFamily: Typography.regular,
    paddingVertical: 18,
  },
  labelContainer: {
    paddingBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  label: {
    color: Colors.onSurface,
  },
  actionText: {
    color: Colors.primary,
  },
  errorText: {
    paddingTop: 4,
    color: Colors.error,
  },
  errorContainer: {
    borderWidth: 1,
    borderColor: Colors.error,
  },
});
