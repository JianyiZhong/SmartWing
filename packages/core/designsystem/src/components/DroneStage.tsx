/** 与网页 Demo 同款的产品主视觉：悬浮无人机 + 细微浮动。 */
import React, { useEffect, useRef } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { colors, radius } from '../theme';
import { images } from '../content/scenes';
import { Icon } from './Icon';

export function DroneStage({
  variant = 'hero',
  height = 286,
  style,
  onPress,
}: {
  variant?: 'hero' | 'prepare' | 'launch';
  height?: number;
  style?: ViewStyle;
  onPress?: () => void;
}) {
  const float = useRef(new Animated.Value(0)).current;
  const [reduceMotion, setReduceMotion] = React.useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then(value => {
      if (mounted) {
        setReduceMotion(value);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      return;
    }
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 2600, useNativeDriver: true }),
        Animated.timing(float, { toValue: 0, duration: 2600, useNativeDriver: true }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [float, reduceMotion]);

  const gradient =
    variant === 'hero'
      ? ['#FFFFFF', '#F0F0EE', '#E2E2DE']
      : ['#C8C0B4', '#C3B6A6', '#A99A89'];

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="imagebutton"
      accessibilityLabel="SmartWing One 无人机，轻点查看 3D 提示"
      style={[styles.stage, { height }, style]}>
      {variant === 'hero' ? (
        <LinearGradient colors={gradient} style={StyleSheet.absoluteFill} />
      ) : null}
      <Animated.View
        style={{
          flex: 1,
          transform: [
            {
              translateY: float.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -7],
              }),
            },
            {
              rotate: float.interpolate({
                inputRange: [0, 1],
                outputRange: ['-1.5deg', '1.5deg'],
              }),
            },
          ],
        }}>
        <Image source={images.drone} style={styles.image} resizeMode="contain" />
      </Animated.View>
      <View style={styles.hint}>
        <Icon name="move3d" size={13} color={variant === 'hero' ? colors.muted : '#4F3E31'} />
        <Text style={[styles.hintText, variant !== 'hero' && { color: '#4F3E31' }]}>
          拖动查看 3D
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  stage: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
    alignSelf: 'center',
  },
  hint: {
    position: 'absolute',
    bottom: 12,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(247,245,239,0.75)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  hintText: { fontSize: 10.5, color: colors.muted, fontWeight: '600' },
});
