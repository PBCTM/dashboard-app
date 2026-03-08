"""Generate a hummingbird-like chirp sound as an MP3 file."""
import wave
import struct
import math
import subprocess
import os

OUTPUT_WAV = os.path.join(os.path.dirname(__file__), 'static', 'audio', 'hummingbird.wav')
OUTPUT_MP3 = os.path.join(os.path.dirname(__file__), 'static', 'audio', 'hummingbird.mp3')

SAMPLE_RATE = 44100
DURATION = 2.0  # seconds


def generate_chirp():
    """Generate a multi-tone chirp that resembles a hummingbird sound."""
    samples = []
    num_samples = int(SAMPLE_RATE * DURATION)

    for i in range(num_samples):
        t = i / SAMPLE_RATE

        # Multiple chirp bursts at different frequencies to mimic hummingbird
        # Rapid frequency sweep (chirp)
        freq1 = 2800 + 1200 * math.sin(2 * math.pi * 8 * t)  # Main oscillating freq
        freq2 = 4200 + 800 * math.sin(2 * math.pi * 12 * t)  # Higher harmonic

        # Amplitude envelope: burst pattern
        burst_rate = 6  # bursts per second
        envelope = max(0, math.sin(2 * math.pi * burst_rate * t)) ** 3

        # Fade in/out
        fade_in = min(t / 0.1, 1.0)
        fade_out = min((DURATION - t) / 0.3, 1.0)
        fade = fade_in * fade_out

        # Combine tones
        sample = 0.5 * math.sin(2 * math.pi * freq1 * t)
        sample += 0.3 * math.sin(2 * math.pi * freq2 * t)
        sample += 0.15 * math.sin(2 * math.pi * (freq1 * 1.5) * t)

        # Add subtle tremolo
        tremolo = 0.8 + 0.2 * math.sin(2 * math.pi * 35 * t)

        sample *= envelope * fade * tremolo * 0.6

        # Clamp
        sample = max(-1.0, min(1.0, sample))
        samples.append(sample)

    return samples


def save_wav(samples, filename):
    """Save samples as a WAV file."""
    os.makedirs(os.path.dirname(filename), exist_ok=True)
    with wave.open(filename, 'w') as wav:
        wav.setnchannels(1)
        wav.setsampwidth(2)
        wav.setframerate(SAMPLE_RATE)
        for s in samples:
            wav.writeframes(struct.pack('<h', int(s * 32767)))
    print(f'[✓] WAV saved: {filename}')


if __name__ == '__main__':
    print('Generating hummingbird sound...')
    chirp_samples = generate_chirp()
    save_wav(chirp_samples, OUTPUT_WAV)

    # Try to convert to MP3 using ffmpeg if available, otherwise keep WAV
    try:
        subprocess.run(
            ['ffmpeg', '-y', '-i', OUTPUT_WAV, '-b:a', '192k', OUTPUT_MP3],
            check=True, capture_output=True
        )
        os.remove(OUTPUT_WAV)
        print(f'[✓] MP3 saved: {OUTPUT_MP3}')
    except (FileNotFoundError, subprocess.CalledProcessError):
        # ffmpeg not available, rename WAV to MP3 extension (browsers handle it)
        if os.path.exists(OUTPUT_MP3):
            os.remove(OUTPUT_MP3)
        os.rename(OUTPUT_WAV, OUTPUT_MP3)
        print(f'[i] ffmpeg not found, saved as WAV with .mp3 extension: {OUTPUT_MP3}')

    print('Done!')
