import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Image,
  Animated,
  Dimensions,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

const FOOD_LAYERS = [
  {
    id: 'top',
    source: require('../../assets/splash/food_top.png'),
  },
  {
    id: 'middle',
    source: require('../../assets/splash/food_middle.png'),
  },
  {
    id: 'down',
    source: require('../../assets/splash/food_down.png'),
  },
];

export default function AnimatedSplashScreen({ onFinish }) {
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.75)).current;

  const textOpacity = useRef(new Animated.Value(0)).current;
  const textTranslateY = useRef(new Animated.Value(16)).current;

  const foodAnims = useRef(
    FOOD_LAYERS.map(() => ({
      opacity: new Animated.Value(0),
      translateY: new Animated.Value(120),
    }))
  ).current;

  const screenOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const foodAnimations = foodAnims.map((anim) =>
      Animated.parallel([
        Animated.timing(anim.opacity, {
          toValue: 1,
          duration: 380,
          useNativeDriver: true,
        }),
        Animated.spring(anim.translateY, {
          toValue: 0,
          friction: 7,
          tension: 55,
          useNativeDriver: true,
        }),
      ])
    );

    Animated.sequence([
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 450,
          useNativeDriver: true,
        }),
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 6,
          tension: 60,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(textTranslateY, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
      Animated.stagger(160, foodAnimations),
      Animated.delay(750),
      Animated.timing(screenOpacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onFinish?.();
    });
  }, []);

  return (
    <Animated.View style={[styles.container, { opacity: screenOpacity }]}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      <LinearGradient
        colors={['#4B24D8', '#7822B5', '#A82394']}
        locations={[0, 0.55, 1]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.brandSection}>
        <Animated.View
          style={[
            styles.logoWrapper,
            {
              opacity: logoOpacity,
              transform: [{ scale: logoScale }],
            },
          ]}
        >
          <Image
            source={require('../../assets/splash/bragam_logo_openapp.png')}
            style={styles.logoImage}
            resizeMode="contain"
          />
        </Animated.View>

        <Animated.View
          style={{
            alignItems: 'center',
            opacity: textOpacity,
            transform: [{ translateY: textTranslateY }],
          }}
        >
          <Text style={styles.titleText}>BRAGAm</Text>
          <Text style={styles.subtitleText}>
            Bikin Jalan-Jalan di Braga Lebih Terencana!
          </Text>
        </Animated.View>
      </View>

      <View style={styles.foodLayer} pointerEvents="none">
        {FOOD_LAYERS.map((item, idx) => (
          <Animated.Image
            key={item.id}
            source={item.source}
            resizeMode="contain"
            onError={(e) =>
              console.warn(`Gagal memuat ${item.id}:`, e.nativeEvent?.error)
            }
            style={[
              styles.foodFullScreen,
              {
                opacity: foodAnims[idx].opacity,
                transform: [{ translateY: foodAnims[idx].translateY }],
              },
            ]}
          />
        ))}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#4B24D8',
  },
  brandSection: {
    marginTop: SCREEN_H * 0.21,
    alignItems: 'center',
    paddingHorizontal: 24,
    zIndex: 10,
  },
  logoWrapper: {
    width: 175,
    height: 175,
    borderRadius: 42,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  logoImage: {
    width: 120,
    height: 120,
  },
  titleText: {
    fontSize: 32,
    fontWeight: '800',
    fontStyle: 'italic',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  subtitleText: {
    marginTop: 6,
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  foodLayer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: SCREEN_H,
    zIndex: 5,
  },
  foodFullScreen: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    width: SCREEN_W,
    height: SCREEN_H,
  },
});