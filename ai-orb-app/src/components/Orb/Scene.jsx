import React, { useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { VortexShaderMaterial } from './VortexShader';
import * as THREE from 'three';

const OrbMesh = ({ analyserData }) => {
    const materialRef = useRef();

    useFrame((state, delta) => {
        if (materialRef.current) {
            // Base time increment
            materialRef.current.uTime += delta;

            // Ensure uniforms are defined before accessing
            if (materialRef.current.uniforms) {
                // Three js ShaderMaterial style
                // But we are using @react-three/drei shaderMaterial which exposes uniforms as props usually
                // However, safe to access via the ref helper or direct prop updates if this were a raw ShaderMaterial
                // For drei shaderMaterial, we can just assign to the ref current properties directly if they are exposed
            }

            // React-three/drei shaderMaterial exposes uniforms as properties on the material instance
            // We can ALSO pass them as props to the <vortexShaderMaterial /> element, 
            // but for high-freq updates (audio), ref manipulation is better for performance (sometimes), 
            // but react-three-fiber handles prop updates efficiently too. 
            // Let's use the ref to update uniforms directly to be safe and explicit.

            let targetIntensity = 1.0;

            if (analyserData && analyserData.getAverageVolume) {
                const vol = analyserData.getAverageVolume(); // 0.0 to 1.0
                // Boost the effect of volume
                targetIntensity = 1.0 + vol * 5.0;
            }

            // Smoothly interpolate intensity
            materialRef.current.uIntensity = THREE.MathUtils.lerp(
                materialRef.current.uIntensity,
                targetIntensity,
                0.1
            );
        }
    });

    return (
        <mesh>
            <planeGeometry args={[2, 2]} />
            {/* 
         We use a plane spanning the view. 
         The shader handles the circular shape via UV math.
      */}
            <vortexShaderMaterial
                ref={materialRef}
                transparent={true}
            />
        </mesh>
    );
};

const Scene = ({ analyserData }) => {
    return (
        <Canvas
            camera={{ position: [0, 0, 1] }}
            gl={{ alpha: true, antialias: true }}
        >
            <OrbMesh analyserData={analyserData} />
        </Canvas>
    );
};

export default Scene;
