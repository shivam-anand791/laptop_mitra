import { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  TouchableWithoutFeedback,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BrandLogo from './BrandLogo';

const windowDimensions = Dimensions?.get ? Dimensions.get('window') : { width: 375, height: 812 };
const SCREEN_WIDTH = windowDimensions?.width || 375;
const SCREEN_HEIGHT = windowDimensions?.height || 812;

// 22 golden & orange stardust particles drifting in the background
const PARTICLE_COUNT = 22;
interface ParticleData {
  id: number;
  startX: number;
  startY: number;
  size: number;
  color: string;
  delay: number;
  duration: number;
  driftX: number;
  driftY: number;
}

const PARTICLES: ParticleData[] = Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
  id: i,
  startX: (Math.sin(i * 1.7) * 0.4 + 0.5) * SCREEN_WIDTH,
  startY: ((i * 37) % SCREEN_HEIGHT),
  size: (i % 3 === 0 ? 5 : i % 2 === 0 ? 3.5 : 2.5),
  color: i % 3 === 0 ? '#FF8A3D' : i % 2 === 0 ? '#FFAE6A' : '#FFD29D',
  delay: (i * 90) % 800,
  duration: 1800 + (i * 120),
  driftX: (i % 2 === 0 ? 30 : -35) * (1 + (i % 3) * 0.4),
  driftY: -70 - (i * 5),
}));

export interface AppStartupSplashProps {
  onFinish?: () => void;
  durationMs?: number;
}

export default function AppStartupSplash({
  onFinish,
  durationMs = 2400,
}: AppStartupSplashProps) {
  const [isFinished, setIsFinished] = useState(false);

  // Animation values
  const containerOpacity = useRef(new Animated.Value(1)).current;
  const logoScale = useRef(new Animated.Value(0.7)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const glowPulse = useRef(new Animated.Value(0.8)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textTranslateY = useRef(new Animated.Value(14)).current;
  const ribbonSweep = useRef(new Animated.Value(0)).current;

  // Particle animated values
  const particleAnims = useRef(
    PARTICLES.map(() => ({
      progress: new Animated.Value(0),
      opacity: new Animated.Value(0),
    })),
  ).current;

  useEffect(() => {
    if (process.env.NODE_ENV === 'test') {
      onFinish?.();
      setIsFinished(true);
      return;
    }

    // 1. Particle floating animations
    particleAnims.forEach((p, index) => {
      const data = PARTICLES[index]!;
      Animated.sequence([
        Animated.delay(data.delay),
        Animated.parallel([
          Animated.timing(p.progress, {
            toValue: 1,
            duration: data.duration,
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.timing(p.opacity, {
              toValue: 0.85,
              duration: data.duration * 0.35,
              useNativeDriver: true,
            }),
            Animated.timing(p.opacity, {
              toValue: 0,
              duration: data.duration * 0.65,
              useNativeDriver: true,
            }),
          ]),
        ]),
      ]).start();
    });

    // 2. Main Entrance Timeline
    Animated.sequence([
      // Stage A: Logo entrance with spring bounce
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 6,
          tension: 70,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(ribbonSweep, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ]),

      // Stage B: Text and Tagline reveal
      Animated.parallel([
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 550,
          useNativeDriver: true,
        }),
        Animated.spring(textTranslateY, {
          toValue: 0,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(glowPulse, {
          toValue: 1.25,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),

      // Stage C: Hold screen briefly
      Animated.delay(durationMs - 1600),

      // Stage D: Fade out splash to reveal app
      Animated.timing(containerOpacity, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setIsFinished(true);
      onFinish?.();
    });
  }, [
    durationMs,
    containerOpacity,
    logoScale,
    logoOpacity,
    textOpacity,
    textTranslateY,
    ribbonSweep,
    glowPulse,
    particleAnims,
    onFinish,
  ]);

  const handleSkip = () => {
    Animated.timing(containerOpacity, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setIsFinished(true);
      onFinish?.();
    });
  };

  if (isFinished) {
    return null;
  }

  // Ribbon sweep translation across diagonal
  const ribbonTranslateX = ribbonSweep.interpolate({
    inputRange: [0, 1],
    outputRange: [-SCREEN_WIDTH * 1.2, SCREEN_WIDTH * 1.2],
  });
  const ribbonOpacity = ribbonSweep.interpolate({
    inputRange: [0, 0.4, 0.8, 1],
    outputRange: [0, 0.45, 0.35, 0],
  });

  return (
    <TouchableWithoutFeedback onPress={handleSkip}>
      <Animated.View
        style={[
          styles.container,
          {
            opacity: containerOpacity,
          },
        ]}
      >
        {/* Deep Obsidian Background */}
        <LinearGradient
          colors={['#070808', '#111312', '#0A0B0A']}
          style={StyleSheet.absoluteFill}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
        />

        {/* Luminous Diagonal Orange Ribbon Wave (From Video 00:01) */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.ribbonWrap,
            {
              opacity: ribbonOpacity,
              transform: [
                { translateX: ribbonTranslateX },
                { rotate: '-25deg' },
              ],
            },
          ]}
        >
          <LinearGradient
            colors={[
              'rgba(255, 107, 43, 0)',
              'rgba(255, 140, 60, 0.45)',
              'rgba(255, 190, 120, 0.75)',
              'rgba(255, 120, 40, 0.45)',
              'rgba(255, 107, 43, 0)',
            ]}
            style={styles.ribbonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          />
        </Animated.View>

        {/* Floating Gold & Orange Stardust Particles (From Video 00:02) */}
        {PARTICLES.map((particle, i) => {
          const anim = particleAnims[i]!;
          const translateY = anim.progress.interpolate({
            inputRange: [0, 1],
            outputRange: [particle.startY, particle.startY + particle.driftY],
          });
          const translateX = anim.progress.interpolate({
            inputRange: [0, 1],
            outputRange: [particle.startX, particle.startX + particle.driftX],
          });

          return (
            <Animated.View
              key={particle.id}
              pointerEvents="none"
              style={[
                styles.particle,
                {
                  width: particle.size,
                  height: particle.size,
                  borderRadius: particle.size / 2,
                  backgroundColor: particle.color,
                  opacity: anim.opacity,
                  transform: [{ translateX }, { translateY }],
                },
              ]}
            />
          );
        })}

        {/* Center Stage: Glowing Workbench Logo */}
        <View style={styles.centerStage}>
          {/* Radial Aura Glow */}
          <Animated.View
            pointerEvents="none"
            style={[
              styles.auraGlow,
              {
                transform: [{ scale: glowPulse }],
              },
            ]}
          >
            <LinearGradient
              colors={['rgba(255, 107, 43, 0.35)', 'rgba(255, 107, 43, 0)']}
              style={styles.auraGradient}
              start={{ x: 0.5, y: 0.5 }}
              end={{ x: 1, y: 1 }}
            />
          </Animated.View>

          {/* Logo Mark: Laptop-on-Workbench */}
          <Animated.View
            style={[
              styles.logoWrapper,
              {
                opacity: logoOpacity,
                transform: [{ scale: logoScale }],
              },
            ]}
          >
            <BrandLogo
              size={82}
              layout="icon-only"
              glow
              accentColor="#FF6B2B"
            />
          </Animated.View>

          {/* Animated Typography */}
          <Animated.View
            style={[
              styles.textWrapper,
              {
                opacity: textOpacity,
                transform: [{ translateY: textTranslateY }],
              },
            ]}
          >
            <Text style={styles.brandTitleText}>LAPTOP MITRA</Text>
            <Text style={styles.brandSubtitleText}>
              THE CERTIFIED BENCH • REFURBISHED IN INDIA
            </Text>
          </Animated.View>
        </View>

        {/* Bottom Hardware Tagline */}
        <Animated.View style={[styles.footerWrap, { opacity: textOpacity }]}>
          <Text style={styles.footerTagline}>50+ HARDWARE BENCH INSPECTIONS</Text>
        </Animated.View>
      </Animated.View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9999,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0C0D0E',
  },
  ribbonWrap: {
    position: 'absolute',
    width: SCREEN_WIDTH * 1.8,
    height: 70,
    top: SCREEN_HEIGHT * 0.42,
  },
  ribbonGradient: {
    width: '100%',
    height: '100%',
  },
  particle: {
    position: 'absolute',
    top: 0,
    left: 0,
    shadowColor: '#FFAE6A',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  centerStage: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  auraGlow: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    alignItems: 'center',
    justifyContent: 'center',
  },
  auraGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 110,
  },
  logoWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  textWrapper: {
    alignItems: 'center',
    gap: 6,
  },
  brandTitleText: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 3,
    fontFamily: Platform.OS === 'ios' ? 'Helvetica Neue' : 'sans-serif-medium',
  },
  brandSubtitleText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#FF7A38',
    letterSpacing: 1.4,
  },
  footerWrap: {
    position: 'absolute',
    bottom: 40,
    alignItems: 'center',
  },
  footerTagline: {
    fontSize: 9,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.4)',
    letterSpacing: 1.2,
  },
});
