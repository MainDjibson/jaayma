import React from 'react';
import Svg, { Defs, LinearGradient, Stop, Circle, Path, G } from 'react-native-svg';

interface LogoProps {
  size?: number;
}

/** Logo JAAYMA — J stylisé avec panier, dégradé vert→doré */
export function Logo({ size = 36 }: LogoProps): React.JSX.Element {
  return (
    <Svg width={size} height={(size * 280) / 240} viewBox="0 0 240 280">
      <Defs>
        <LinearGradient id="jaaymaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#1B4332" />
          <Stop offset="100%" stopColor="#B8960C" />
        </LinearGradient>
      </Defs>
      <Circle cx={158} cy={36} r={26} fill="url(#jaaymaGrad)" />
      <Path
        d="M132 84 h52 v110 a62 62 0 0 1 -62 62 a62 62 0 0 1 -62 -62 v-10 h52 v10 a10 10 0 0 0 20 0 Z"
        fill="url(#jaaymaGrad)"
      />
      <Path
        d="M112 96 a52 52 0 0 0 -52 52 v36 h36 a52 52 0 0 0 52 -52 v-36 Z"
        fill="url(#jaaymaGrad)"
        opacity={0.92}
      />
      <G fill="#0D1B12">
        <Path d="M84 128 h6 l4 8 h32 l-5 18 h-24 Z" />
        <Circle cx={100} cy={160} r={4} />
        <Circle cx={116} cy={160} r={4} />
      </G>
    </Svg>
  );
}
