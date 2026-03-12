import * as THREE from 'three';
import { shaderMaterial } from '@react-three/drei';
import { extend } from '@react-three/fiber';

const VortexShaderMaterial = shaderMaterial(
    {
        uTime: 0,
        uIntensity: 1.0, // Controls glow and speed roughly
        uColor1: new THREE.Color('#001133'), // Dark Blue
        uColor2: new THREE.Color('#0066ff'), // Bright Blue/Plasma
        uColor3: new THREE.Color('#ffffff'), // White/Hot center
    },
    // Vertex Shader
    `
    varying vec2 vUv;
    varying vec3 vPosition;
    uniform float uTime;
    
    void main() {
      vUv = uv;
      vPosition = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
    // Fragment Shader
    `
    varying vec2 vUv;
    varying vec3 vPosition;
    uniform float uTime;
    uniform float uIntensity;
    uniform vec3 uColor1;
    uniform vec3 uColor2;
    uniform vec3 uColor3;

    // Simplex 2D noise
    vec3 permute(vec3 x) { return mod(((x*34.0)+1.0)*x, 289.0); }

    float snoise(vec2 v){
      const vec4 C = vec4(0.211324865405187, 0.366025403784439,
               -0.577350269189626, 0.024390243902439);
      vec2 i  = floor(v + dot(v, C.yy) );
      vec2 x0 = v -   i + dot(i, C.xx);
      vec2 i1;
      i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
      vec4 x12 = x0.xyxy + C.xxzz;
      x12.xy -= i1;
      i = mod(i, 289.0);
      vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 ))
      + i.x + vec3(0.0, i1.x, 1.0 ));
      vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
      m = m*m ;
      m = m*m ;
      vec3 x = 2.0 * fract(p * C.www) - 1.0;
      vec3 h = abs(x) - 0.5;
      vec3 ox = floor(x + 0.5);
      vec3 a0 = x - ox;
      m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );
      vec3 g;
      g.x  = a0.x  * x0.x  + h.x  * x0.y;
      g.yz = a0.yz * x12.xz + h.yz * x12.yw;
      return 130.0 * dot(m, g);
    }

    void main() {
      // Polar coordinates
      vec2 center = vec2(0.5, 0.5);
      vec2 pos = vUv - center;
      float r = length(pos);
      float a = atan(pos.y, pos.x);

      // Swirl effect
      float swirl = a + r * 10.0 - uTime * 2.0 * uIntensity;
      
      // Noise fields
      float n1 = snoise(vec2(vUv.x * 3.0 + uTime * 0.5, vUv.y * 3.0));
      float n2 = snoise(vec2(r * 5.0 - uTime * 1.5, swirl));
      
      // Combine noise for "plasma" look
      float plasma = n1 * 0.5 + n2 * 0.5;
      
      // Radial gradient for depth
      float vignette = 1.0 - smoothstep(0.3, 0.5, r);
      
      // Mixing colors based on noise and intensity
      vec3 color = mix(uColor1, uColor2, smoothstep(-0.2, 0.8, plasma));
      color = mix(color, uColor3, smoothstep(0.6, 1.0, plasma) * uIntensity);
      
      // Darken edges significantly for the "Orb" look
      color *= vignette;
      
      // Alpha handling (soft edges)
      float alpha = smoothstep(0.5, 0.48, r);

      gl_FragColor = vec4(color, alpha);
    }
  `
);

extend({ VortexShaderMaterial });

export { VortexShaderMaterial };
