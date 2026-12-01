import { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableWithoutFeedback,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useVideoPlayer, VideoView } from 'expo-video';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const SPLASH_VIDEO = require('../../assets/splash/logo-animation.mp4');

// Matches the near-black outer vignette of logo-animation.mp4
const SPLASH_BG = '#080A0C';

export interface AppStartupSplashProps {
  onFinish?: () => void;
  durationMs?: number;
}

export default function AppStartupSplash({
  onFinish,
  durationMs = 3800,
}: AppStartupSplashProps) {
  const [isFinished, setIsFinished] = useState(false);
  const finishedRef = useRef(false);
  const containerOpacity = useRef(new Animated.Value(1)).current;

  const finishSplash = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;

    Animated.timing(containerOpacity, {
      toValue: 0,
      duration: 280,
      useNativeDriver: true,
    }).start(() => {
      setIsFinished(true);
      onFinish?.();
    });
  }, [containerOpacity, onFinish]);

  const player = useVideoPlayer(SPLASH_VIDEO, (p) => {
    p.loop = false;
    p.muted = true;
    p.volume = 0;
    p.play();
  });

  useEffect(() => {
    if (process.env.NODE_ENV === 'test') {
      finishedRef.current = true;
      setIsFinished(true);
      onFinish?.();
      return;
    }

    const endSub = player.addListener('playToEnd', finishSplash);
    const statusSub = player.addListener('statusChange', ({ status }) => {
      if (status === 'error') {
        finishSplash();
      }
    });

    const fallbackTimer = setTimeout(finishSplash, durationMs);

    return () => {
      endSub.remove();
      statusSub.remove();
      clearTimeout(fallbackTimer);
    };
  }, [player, finishSplash, durationMs, onFinish]);

  if (isFinished) {
    return null;
  }

  return (
    <TouchableWithoutFeedback
      onPress={finishSplash}
      accessibilityRole="button"
      accessibilityLabel="Skip startup animation"
    >
      <Animated.View style={[styles.container, { opacity: containerOpacity }]}>
        {/* 16:9 letterboxed container on matching near-black background */}
        <View style={styles.videoFrame}>
          <VideoView
            player={player}
            style={styles.video}
            contentFit="contain"
            nativeControls={false}
          />
          {/* Soft-edged corner mask to cover bottom-right generator watermark */}
          <LinearGradient
            pointerEvents="none"
            colors={['rgba(8, 10, 12, 0)', 'rgba(8, 10, 12, 0.95)', SPLASH_BG]}
            locations={[0, 0.35, 0.55]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0.75, y: 0.75 }}
            style={styles.watermarkMask}
          />
        </View>

        <View style={styles.footerWrap} pointerEvents="none">
          <Text style={styles.footerTagline}>THE CERTIFIED BENCH • REFURBISHED IN INDIA</Text>
        </View>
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
    backgroundColor: SPLASH_BG,
  },
  videoFrame: {
    width: '100%',
    aspectRatio: 16 / 9,
    position: 'relative',
    backgroundColor: SPLASH_BG,
  },
  video: {
    width: '100%',
    height: '100%',
  },
  watermarkMask: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: '14%',
    height: '24%',
  },
  footerWrap: {
    position: 'absolute',
    bottom: 40,
    alignItems: 'center',
  },
  footerTagline: {
    fontSize: 9,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.38)',
    letterSpacing: 1.2,
  },
});
