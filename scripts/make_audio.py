"""Synthesises the original piano theme and sound effects. Needs numpy + ffmpeg."""
import os, subprocess, tempfile, wave
import numpy as np

SR = 44100
rng = np.random.default_rng(7)
ROOT = os.path.join(os.path.dirname(__file__), '..', 'public', 'assets')

def hz(m): return 440.0 * 2 ** ((m - 69) / 12)

def piano(midi, dur, vel=1.0):
    f = hz(midi)
    n = int(SR * (dur + 2.2))
    t = np.arange(n) / SR
    out = np.zeros(n)
    decay = 0.9 + (midi - 40) * 0.028
    for k in range(1, 9):
        fk = f * k * np.sqrt(1 + 0.00035 * k * k)
        if fk > SR / 2.5: break
        amp = (1 / k ** 1.75) * (1.0 if k < 4 else 0.6 * vel)
        for det in (-0.6, 0.6):
            out += 0.5 * amp * np.sin(2 * np.pi * (fk + det * 0.35) * t + rng.random() * 0.3) * np.exp(-t * decay * (0.55 + 0.28 * k))
    out *= np.minimum(1, t / 0.008)
    hold = int(SR * dur)
    out[hold:] *= np.exp(-(t[hold:] - dur) * 2.6)
    return out * vel * min(1.0, (60 / max(midi, 36)) ** 0.5)

def reverb(x, secs=2.4, mix=0.28):
    n = int(SR * secs)
    out = []
    for ch in range(2):
        ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 3.1)
        ir[:int(SR * 0.018)] = 0
        ir = np.convolve(ir, np.ones(9) / 9, 'same')
        ir /= np.sqrt(np.sum(ir ** 2))
        size = len(x) + n
        wet = np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(ir, size), size)
        dry = np.pad(x, (0, n))
        out.append(dry * (1 - mix) + wet * mix)
    return np.stack(out, 1)

def save(path, data, peak, bitrate='128k'):
    data = data / np.max(np.abs(data)) * peak
    pcm = (data * 32767).astype('<i2')
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as tmp:
        name = tmp.name
    with wave.open(name, 'wb') as w:
        w.setnchannels(2 if data.ndim == 2 else 1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', name, '-b:a', bitrate, os.path.join(ROOT, path)], check=True)
    os.remove(name)

# --- theme: C major, gentle 3/4 waltz-lullaby, 72 bpm, 32 bars, loops cleanly ---
beat = 60 / 76
CH = {'C': [48, 55, 60, 64], 'G': [43, 55, 59, 62], 'Am': [45, 57, 60, 64], 'Em': [40, 55, 59, 64],
      'F': [41, 57, 60, 65], 'Dm': [38, 57, 62, 65], 'Gsus': [43, 55, 60, 62], 'Fm': [41, 56, 60, 65]}
prog = ['C','Em','F','C','Am','Em','F','G',  'C','Em','F','C','Dm','G','C','Gsus',
        'Am','Em','F','C','Dm','Am','F','G',  'C','Em','F','Fm','C','G','C','Gsus']
# melody per bar as (midi, beats)
A = [[(76,2),(79,1)], [(79,1.5),(76,.5),(71,1)], [(72,1),(77,1),(76,1)], [(76,3)],
     [(72,2),(76,1)], [(74,1.5),(71,.5),(67,1)], [(69,1),(72,1),(77,1)], [(74,3)]]
B = [[(76,2),(79,1)], [(83,1.5),(79,.5),(76,1)], [(81,1),(79,1),(77,1)], [(76,3)],
     [(77,1),(76,1),(74,1)], [(74,1.5),(71,.5),(74,1)], [(72,3)], [(67,2),(74,1)]]
C = [[(81,2),(79,1)], [(79,2),(76,1)], [(77,1),(81,1),(84,1)], [(79,3)],
     [(77,2),(74,1)], [(76,2),(72,1)], [(72,1),(74,1),(77,1)], [(79,3)]]
D = [[(84,2),(79,1)], [(83,1.5),(79,.5),(76,1)], [(81,1),(77,1),(72,1)], [(80,3)],
     [(79,2),(76,1)], [(74,1.5),(71,.5),(74,1)], [(72,3)], [(0,3)]]
melody = A + B + C + D
total = int(SR * beat * 3 * len(prog))
song = np.zeros(total + SR * 6)
def put(sig, at):
    i = int(SR * max(0, at + rng.normal(0, 0.006)))
    song[i:i + len(sig)] += sig
for bar, name in enumerate(prog):
    t0 = bar * 3 * beat
    bass, a, b, c = CH[name]
    put(piano(bass, 2.8 * beat, 0.55), t0)
    for i, note in enumerate([a, b, c, b, a]):
        put(piano(note, (3 - (i + 1) * 0.5) * beat, 0.22 + 0.03 * (i == 2)), t0 + (i + 1) * 0.5 * beat)
    at = t0
    for note, length in melody[bar]:
        if note: put(piano(note, length * beat * 1.05, 0.6 + 0.05 * rng.random()), at + 0.012)
        at += length * beat
stereo = reverb(song)
loop = stereo[:total].copy()
tail = stereo[total:]
loop[:len(tail)] += tail  # wrap the ring-out into the start so the loop is seamless
save('music/birthday-theme.mp3', loop, 0.55, '112k')

# --- effects ---
def noise(sec): return rng.standard_normal(int(SR * sec))
def band(x, lo, hi):
    f = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR)
    f *= 1 / (1 + (lo / np.maximum(fr, 1)) ** 4) / (1 + (fr / hi) ** 4)
    return np.fft.irfft(f, len(x))

clap = np.zeros(int(SR * 3.2))
for person in range(4):
    t = person * 0.06
    while t < 3.05:
        burst = band(noise(0.07), 700 + person * 160, 3200 + person * 300)
        burst *= np.exp(-np.arange(len(burst)) / SR * 70) * rng.uniform(.5, 1)
        i = int(SR * t); clap[i:i + len(burst)] += burst[:len(clap) - i]
        t += 0.34 + rng.normal(0, .025)
save('sounds/clap.mp3', clap, 0.4, '80k')

cel = np.zeros(int(SR * 4))
for k, m in enumerate([72, 76, 79, 84, 88, 91]):
    s = piano(m, 1.2, .7); i = int(SR * k * 0.09); cel[i:i + len(s)] += s[:len(cel) - i]
sp = band(noise(2.5), 5000, 12000) * np.exp(-np.arange(int(SR * 2.5)) / SR * 1.8)
sp *= (rng.random(len(sp)) > .96) * 3
cel[:len(sp)] += sp * .25
save('sounds/celebrate.mp3', reverb(cel[:int(SR * 3)], 1.2, .3), 0.5, '96k')

sh = np.zeros(int(SR * .35))
for at, g in ((0, 1), (.11, .7)):
    c = band(noise(.045), 1500, 7000) * np.exp(-np.arange(int(SR * .045)) / SR * 110) * g
    i = int(SR * at); sh[i:i + len(c)] += c
save('sounds/shutter.mp3', sh, 0.35, '80k')

pp = band(noise(1.4), 900, 6500)
t = np.arange(len(pp)) / SR
crackle = np.repeat(rng.random(len(pp) // 441 + 1) ** 3, 441)[:len(pp)]
pp *= crackle * np.sin(np.pi * t / 1.4) ** 2
save('sounds/letter.mp3', pp, 0.35, '80k')
