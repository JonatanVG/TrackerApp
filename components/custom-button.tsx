import { View, Text, TouchableOpacity, type ViewProps, StyleSheet, GestureResponderEvent } from 'react-native';
import { useThemeColor } from '@/hooks/use-theme-color';

export type ThemedButtonProps = ViewProps & {
  lightColor?: string;
  darkColor?: string;
  title: string;
  onPress?: ((event: GestureResponderEvent) => void);
};

export default function ThemedButton({ style, lightColor, darkColor, title, onPress }: ThemedButtonProps) {
  const backgroundColor = useThemeColor({ light: lightColor, dark: darkColor }, 'background');

  return (
    <View style={[{backgroundColor}, styles.main, style]}>
      <TouchableOpacity
        onPress={onPress}
        style={{flex: 1}}
      >
        <View style={styles.view}>
          <Text style={styles.text}>{title}</Text>
        </View>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  main: {
    maxWidth: '100%',
    backgroundColor: '#499eff',
    height: 50,
  },

  view: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  
  text: {
    color: '#fff',
    fontWeight: 'bold'
  }
});