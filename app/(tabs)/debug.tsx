import { View, StyleSheet, Button, TextInput } from "react-native";
import useGetTour from "@/hooks/useGetTour";
import usePostNewTour from "@/hooks/usePostNewTour";
import ParallaxScrollView from "@/components/parallax-scroll-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useState, useEffect } from "react";

export default function debugScreen() {
  const [id, setId] = useState<string>();

  const handlePost = async () => {
    const num = Number(id);
    console.debug(num);
    console.debug(typeof num);
    try {
      await usePostNewTour(num);
    } catch (err) {
      console.debug(err);
    }
  }

  useEffect(() => {
    useGetTour();
  });

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#fff', dark: '#412f2f'}}
      headerImage={
        <IconSymbol
          size={310}
          color='#fff'
          name="norwegiankronesign.square.fill"
          style={styles.headerImage}
        />
      }
    >
      <View style={styles.main}>
        <TextInput
          keyboardType="number-pad"
          value={id}
          onChangeText={setId}
        />
        <Button 
          title='SendData'
          onPress={handlePost}
        />
      </View>
    </ParallaxScrollView>
  )
}

const styles = StyleSheet.create({
  main: {
    flex: 1,
    backgroundColor: '#fff'
  },

  headerImage: {
    color: '#808080',
    bottom: -90,
    left: -35,
    position: 'absolute',
  },

  titleContainer: {
    flexDirection: 'row',
    gap: 8,
  },
});