import MapView, { Polyline, Marker } from "react-native-maps"
import { useState, useEffect } from "react";
import { View, StyleSheet, Text, ScrollView } from "react-native";
import { Image } from "expo-image";
import ParallaxScrollView from "@/components/parallax-scroll-view";
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useFetchCache } from '@/components/database/useFetchCache'
import ThemedButton from "@/components/custom-button";
import SearchBar from "@/components/search-bar";
import { startGPSTracking, stopGPSTracking } from '@/components/database/gpsTracker';
import postData from "@/components/database/postNewLocation";
import useTimer from "@/hooks/useTimer";
import useGetTour from "@/hooks/useGetTour";
import usePostNewTour from "@/hooks/usePostNewTour";

export default function MapScreen() {
  const [coords, setCoords] = useState<coord[]>([]);
  const [entries, setEntries] = useState<GpsEntry[]>([]);
  const [sPos, setSPos] = useState('');
  const [loaded, setLoaded] = useState<boolean>(false);
  const [isTracking, setIsTracking] = useState<boolean>(false);
  const [curTour, setCurTour] = useState<number>(0);
  const {
    fetchWithCache,
    data: PosData,
    loading,
    error,
    clearCacheEntry
  } = useFetchCache<GpsEntry[]>();
  const {
    time,
    active,
    staStoTimer,
    resetTimer
  } = useTimer();

  const handleFetch = async () => {
    console.log("sPos:", sPos)
    const newPos = Number(sPos)
    try {
      if (newPos == 0 || newPos == null) {
        console.log("Pos:", newPos, "Not valid")
        return;
      }
      console.log("newPos:", newPos);
      const data = await fetchWithCache(newPos);
      if (data) {
        setEntries(data);
      }
    } catch (err) {
      console.error(`Error: ${err}, Pos: ${newPos}, Fetch error: ${error}`);
    }
  }

  const handleTracker = async () => {
    const id = await useGetTour() + 1;
    setCurTour(id);
    startGPSTracking(id, (entry) => {
      const formatted = {
        ...entry,
        RECORDTIME: entry.RECORDTIME,
      };
      console.debug("CurEntries:", entries.length);
      let newEntries: GpsEntry[] = [];
      setEntries(prevEntries => {
        if (prevEntries[0]?.TOURID === id) {
          return [...prevEntries, entry];
        } else {
          return [entry];
        }
      });

      console.log("GPS Entry:", formatted);

      postData(formatted);
      clearCacheEntry(entry.TOURID);
    });

    setIsTracking(true);
    staStoTimer();
  }

  const handleStop = async () => {
    stopGPSTracking();
    setIsTracking(false);
    resetTimer();
    await usePostNewTour(curTour);
  }

  const handleClearCoords = () => {
    setCoords([]);
  }

  const toCoords = async () => {
    let coordinates: coord[] = entries.map((entry) => ({
      latitude: entry.LATITUDE,
      longitude: entry.LONGITUDE,
    }));
    handleClearCoords();
    setCoords(coordinates);
    setLoaded(true);
    console.debug('Loaded?:', loaded);
  };

  useEffect(() => {
    if (entries.length === 0 && !loading && PosData) {
      setEntries(PosData);
    }
  }, []);

  useEffect(() => {
    if (entries.length > 0) {
      toCoords();
    }
  }, [entries]);

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#fff', dark: '#000'}}
      headerImage={
        <Image
          source={require('@/assets/images/partial-react-logo.png')}
          style={styles.reactLogo}
        />
      }
    >
      <View style={styles.mainContainer}>
        <ThemedView style={styles.titleContainer}>
          <ThemedText type="title">Hi</ThemedText>
        </ThemedView>
        <View style={styles.trackerContainer}>
          <View style={styles.buttonRow}>
            <SearchBar
              keyboard="number-pad"
              value={sPos}
              placeholder="Write numbers here..."
              placeholderColor="#fff"
              onChangeText={setSPos}
              buttonTitle="FetchData"
              onButtonPress={handleFetch}
            />
          </View>
          <View style={styles.buttonRow}>
            <View style={{alignItems: 'center', justifyContent: 'center', width: '25%'}}>
              <Text>Timer: {time}</Text>
            </View>
            <ThemedButton 
              title={isTracking ? "StopTracker" : "StartTracker"}
              onPress={isTracking ? handleStop : handleTracker}
              style={styles.buttonStyle}
            />
          </View>
          
          <ScrollView 
            style={styles.debugContainer}
            showsVerticalScrollIndicator={true}
          >
            <ThemedText type='subtitle' style={styles.debugTitle}>
              Header Content ({coords?.length || 0} items)
            </ThemedText>

            {coords?.map((item, index) => (
              <View key={index} style={styles.debugItem}>
                <Text>Latitude: {item.latitude}</Text>
                <Text>Longitude: {item.longitude}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
        <View style={styles.mapContainer}>
          {loaded && coords.length > 0 && !loading && (
            <MapView
              style={{ flex: 1 }}
              initialRegion={{
                latitude: coords[0].latitude,
                longitude: coords[0].longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }}
            >
              <Polyline
                coordinates={coords}
                strokeColor='#000'
                strokeWidth={3}
                lineDashPattern={[1]}
              />

              {coords.map((coordinate, index) => {
                const isFirst = index === 0;
                const isLast = index === coords.length - 1;
                const pinColor = isFirst ? 'green' : isLast ? 'red' : 'blue';
                
                console.log(`Marker ${index}: isLast=${isLast}, pinColor=${pinColor}`);
                
                return (
                  <Marker
                    key={`point-${index}-${coordinate.latitude}-${coordinate.longitude}`}
                    coordinate={coordinate}
                    title={isFirst ? 'Start' : isLast ? 'End' : `Point-${index}`}
                  >
                    <View style={{
                      backgroundColor: isFirst ? '#4CAF50' : isLast ? '#F44336' : '#2196F3',
                      width: 30,
                      height: 30,
                      borderRadius: 15,
                      borderWidth: 2,
                      borderColor: 'white',
                      justifyContent: 'center',
                      alignItems: 'center'
                    }}>
                      <Text style={{ color: 'white', fontWeight: 'bold' }}>
                        {isFirst ? 'S' : isLast ? 'E' : '•'}
                      </Text>
                    </View>
                  </Marker>
                );
              })}
            </MapView>
          )}
        </View>
      </View>
    </ParallaxScrollView>
  )
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  stepContainer: {
    gap: 8,
    marginBottom: 8,
  },

  reactLogo: {
    height: 178,
    width: 290,
    bottom: 0,
    left: 0,
    position: 'absolute',
  },

  mainContainer: {
    flex: 1,  // Take all available space
    gap: 10,  // Space between tracker and map
  },

  trackerContainer: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 8,
  },

  buttonRow: {
    flexDirection: 'row',
    marginVertical: 8,
    flex: 1,
    paddingHorizontal: '5%',
  },

  searchBar: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#2e4fbb',
  },

  buttonStyle: {
    borderRadius: 4,
    width: '75%'
  },

  debugContainer: {
    maxHeight: 100,
    backgroundColor: '#000',
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: '#fff',
    marginTop: 8,
    borderBottomRightRadius: 8,
    borderBottomLeftRadius: 8,
  },

  debugTitle: {
    color: '#fff',
    borderBottomWidth: 2,
    borderColor: '#fff'
  },

  debugItem: {
    height: 50,
    width: '100%',
    backgroundColor: '#fff',
    borderWidth: 1,
    padding: '1%',
    borderColor: '#000'
  },

  mapContainer: {
    height: 250,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#fff',
  }
});