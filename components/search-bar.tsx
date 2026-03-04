import ThemedButton from "./custom-button";
import {View, TextInput, StyleSheet, KeyboardTypeOptions, type ViewProps} from 'react-native';
import { useThemeColor } from "@/hooks/use-theme-color";

export type SearchBarProps = ViewProps & {
  lightColor?: string;
  darkColor?: string;
  keyboard?: KeyboardTypeOptions;
  placeholder?: string;
  placeholderColor?: string;
  buttonTitle: string;
  value: any;
  onChangeText?: ((text: string) => void);
  onButtonPress: () => {};
};

export default function SearchBar({ style, lightColor, darkColor, keyboard = 'default', placeholder, placeholderColor, buttonTitle, value, onChangeText, onButtonPress }: SearchBarProps) {
  const backgroundColor = useThemeColor({ light: lightColor, dark: darkColor }, 'background');

  return (
    <View style={[styles.container, {backgroundColor}, style]}>
      <TextInput
        keyboardType={keyboard}
        placeholder={placeholder}
        placeholderTextColor={placeholderColor}
        value={value}
        onChangeText={onChangeText}
        style={styles.bar}
      />
      <ThemedButton title={buttonTitle} onPress={onButtonPress} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
  },

  bar: {
    flex: 1,
    borderRightWidth: 2,
    borderColor: '#fff',
    color: '#fff'
  }
});