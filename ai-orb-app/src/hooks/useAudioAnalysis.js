import { useEffect, useRef, useState, useCallback } from 'react';

export const useAudioAnalysis = () => {
    const [isSpeaking, setIsSpeaking] = useState(false);
    const audioContextRef = useRef(null);
    const analyserRef = useRef(null);
    const dataArrayRef = useRef(null);
    const sourceRef = useRef(null);
    const rafIdRef = useRef(null);

    // Initialize Audio Context
    const initAudio = useCallback(async () => {
        if (audioContextRef.current) return;

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
            analyserRef.current = audioContextRef.current.createAnalyser();

            // FFT Size determines frequency resolution (must be power of 2)
            analyserRef.current.fftSize = 512;

            sourceRef.current = audioContextRef.current.createMediaStreamSource(stream);
            sourceRef.current.connect(analyserRef.current);

            const bufferLength = analyserRef.current.frequencyBinCount;
            dataArrayRef.current = new Uint8Array(bufferLength);

            analyze();
        } catch (error) {
            console.error("Error accessing microphone:", error);
        }
    }, []);

    const analyze = () => {
        if (!analyserRef.current) return;

        analyserRef.current.getByteFrequencyData(dataArrayRef.current);

        // Calculate average volume
        let sum = 0;
        for (let i = 0; i < dataArrayRef.current.length; i++) {
            sum += dataArrayRef.current[i];
        }
        const average = sum / dataArrayRef.current.length;

        // Normalize volume (0.0 to 1.0 approx) - 255 is max byte value
        const normalizedVolume = average / 255;

        // Threshold for "Is Speaking" state
        const threshold = 0.01;
        setIsSpeaking(normalizedVolume > threshold);

        rafIdRef.current = requestAnimationFrame(analyze);
    };

    const getFrequencyData = () => {
        return dataArrayRef.current;
    };

    const getAverageVolume = () => {
        if (!dataArrayRef.current) return 0;
        let sum = 0;
        for (let i = 0; i < dataArrayRef.current.length; i++) {
            sum += dataArrayRef.current[i];
        }
        return (sum / dataArrayRef.current.length) / 255;
    };

    useEffect(() => {
        // Cleanup on unmount
        return () => {
            if (audioContextRef.current) {
                audioContextRef.current.close();
            }
            if (rafIdRef.current) {
                cancelAnimationFrame(rafIdRef.current);
            }
        };
    }, []);

    return { initAudio, isSpeaking, getFrequencyData, getAverageVolume };
};
