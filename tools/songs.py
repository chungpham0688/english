"""Hát và phối nhạc các bài đồng dao đã hết bản quyền, ra public/audio/hat-<id>.mp3 và public/songs.js.

  pip install kokoro-onnx pyworld-prebuilt numpy   (cần thêm ffmpeg)
  python3 tools/songs.py <kokoro-v1.0.onnx> <voices-v1.0.bin> [id bài]
Mỗi từ được đọc bằng Kokoro, rồi pyworld chỉnh cao độ và độ dài theo nốt nhạc. Nhạc nền là tiếng hộp nhạc tự tổng hợp.
Lời: "từ:nốt" cách nhau bởi dấu cách; nốt là <tên><quãng>/<phách>, từ nhiều âm tiết có nhiều nốt nối bằng dấu phẩy.
"""
import json
import os
import subprocess
import sys

import numpy as np
import pyworld
from kokoro_onnx import Kokoro

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')
RATE = 24000
SPLIT = {'little': [.45], 'twinkle': [.5], 'wonder': [.5], 'above': [.35], 'diamond': [.55], 'MacDonald': [.3, .72], 'merrily': [.35, .65],
         'gently': [.5], 'Mary': [.5], 'again': [.35], 'another': [.25, .6], 'children': [.55], 'W': [.4, .7], 'everywhere': [.3, .6], 'ABCs': [.33, .66], 'letters': [.5], 'only': [.5]}
TW = [('Twinkle:C4/1,C4/1 twinkle:G4/1,G4/1 little:A4/1,A4/1 star:G4/2', ['star']), ('How:F4/1 I:F4/1 wonder:E4/1,E4/1 what:D4/1 you:D4/1 are:C4/2', ['star', 'moon']),
      ('Up:G4/1 above:G4/1,F4/1 the:F4/1 world:E4/1 so:E4/1 high:D4/2', ['moon', 'cloud']), ('Like:G4/1 a:G4/1 diamond:F4/1,F4/1 in:E4/1 the:E4/1 sky:D4/2', ['diamond', 'star'])]
FARM = 'Old:G4/1 MacDonald:G4/1,G4/1,D4/1 had:E4/1 a:E4/1 farm:D4/2'
EIO = 'E:B4/1 I:B4/1 E:A4/1 I:A4/1 O:G4/3 :-/1'


def farm(animal, says, first=False):
    a = 'And:D4/1' if not first else 'And:D4/1'
    n = says
    return [(FARM, ['house', animal]), (EIO, ['house', animal]),
            (f'{a} on:G4/.67 his:G4/.67 farm:G4/.66 he:D4/1 had:E4/.67 a:E4/.33 {animal}:D4/2', [animal]), (EIO, [animal]),
            (f'With:D4/.5 a:D4/.5 {n}:G4/.5 {n}:G4/.5 here:G4/1 and:D4/.5 a:D4/.5 {n}:G4/.5 {n}:G4/.5 there:G4/1', [animal, animal]),
            (f'Here:G4/.5 a:G4/.5 {n}:G4/1 there:G4/.5 a:G4/.5 {n}:G4/1 everywhere:G4/.5,G4/.25,G4/.25 a:G4/.5 {n}:G4/.5 {n}:G4/1', [animal, animal, animal])]


SONGS = {
    'abc': dict(title='ABC Song', vi='Bài hát chữ cái', cover='ui-abc', scene='sky', bpm=112, lines=[
        ('A:C4/1 B:C4/1 C:G4/1 D:G4/1 E:A4/1 F:A4/1 G:G4/2', ['A', 'B', 'C', 'D', 'E', 'F', 'G']),
        ('H:F4/1 I:F4/1 J:E4/1 K:E4/1 L:D4/.5 M:D4/.5 N:D4/.5 O:D4/.5 P:C4/2', ['H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P']),
        ('Q:G4/1 R:G4/1 S:F4/2 T:E4/1 U:E4/1 V:D4/2', ['Q', 'R', 'S', 'T', 'U', 'V']),
        ('W:G4/.5,G4/.5,G4/1 X:F4/2 Y:E4/1 and:E4/1 Z:D4/2', ['W', 'X', 'Y', 'Z']),
        ('Now:C4/1 I:C4/1 know:G4/1 my:G4/1 ABCs:A4/.67,A4/.67,A4/.66', ['A', 'B', 'C']),
        ("Next:F4/1 time:F4/1 won't:E4/1 you:E4/1 sing:D4/1 with:D4/1 me:C4/2", ['ui-note', 'A', 'B', 'C'])]),
    'twinkle': dict(title='Twinkle, Twinkle, Little Star', vi='Ngôi sao lấp lánh', cover='star', scene='night', bpm=96, lines=[*TW, *TW[:2]]),
    'macdonald': dict(title='Old MacDonald Had a Farm', vi='Bác nông dân MacDonald', cover='cow', scene='farm', bpm=132, lines=[
        *farm('cow', 'moo'), *farm('duck', 'quack'), *farm('sheep', 'baa'), (FARM, ['cow', 'duck', 'sheep']), (EIO, ['cow', 'duck', 'sheep'])]),
    'row': dict(title='Row, Row, Row Your Boat', vi='Chèo thuyền nào', cover='boat', scene='beach', bpm=100, lines=[
        ('Row:C4/1.5 row:C4/1.5 row:C4/1 your:D4/.5 boat:E4/1.5', ['boat']), ('Gently:E4/1,D4/.5 down:E4/1 the:F4/.5 stream:G4/3', ['boat', 'duck']),
        ('Merrily:C5/.5,C5/.5,C5/.5 merrily:G4/.5,G4/.5,G4/.5 merrily:E4/.5,E4/.5,E4/.5 merrily:C4/.5,C4/.5,C4/.5', ['boat', 'fish', 'happy']),
        ('Life:G4/1 is:F4/.5 but:E4/1 a:D4/.5 dream:C4/3', ['boat', 'moon'])] * 2),
    'mary': dict(title='Mary Had a Little Lamb', vi='Chú cừu nhỏ của Mary', cover='sheep', scene='meadow', bpm=112, lines=[
        ('Mary:E4/1,D4/1 had:C4/1 a:D4/1 little:E4/1,E4/1 lamb:E4/2', ['girl', 'sheep']), ('Little:D4/1,D4/1 lamb:D4/2 little:E4/1,G4/1 lamb:G4/2', ['sheep']),
        ('Mary:E4/1,D4/1 had:C4/1 a:D4/1 little:E4/1,E4/1 lamb:E4/1', ['girl', 'sheep']), ('Its:E4/1 fleece:D4/1 was:D4/1 white:E4/1 as:D4/1 snow:C4/3', ['sheep', 'snow'])] * 2),
    'rain': dict(title='Rain, Rain, Go Away', vi='Mưa ơi tạnh đi', cover='umbrella', scene='meadow', bpm=108, lines=[
        ('Rain:G4/2 rain:E4/2 go:G4/1 away:G4/1,E4/2 :-/1' , ['rain']), ('Come:G4/1 again:G4/1,E4/1 another:A4/.5,G4/.5,G4/.5 day:E4/2 :-/.5', ['rain', 'umbrella']),
        ('Little:G4/1,G4/1 children:E4/1,E4/1 want:G4/1 to:G4/1 play:E4/2', ['boy', 'girl', 'ball']), ('Rain:G4/2 rain:E4/2 go:G4/1 away:G4/1,E4/2 :-/1', ['sun', 'rainbow'])] * 2),
}
SPLIT['away'] = [.35]
NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
hz = lambda n: 440 * 2 ** ((NOTE[n[0]] + 12 * (int(n[1]) + 1) - 69) / 12)
words = {}


def spoken(voice, word):
    """Tiếng đọc của một từ: đường cao độ, phổ và độ ồn, đã cắt lặng hai đầu."""
    if word not in words:
        text = {'I': 'I', 'A': 'A', 'moo': 'moo', 'baa': 'bah'}.get(word, word)
        wave, _ = voice.create(text + '.', voice='af_heart', speed=1, lang='en-us')
        loud = np.where(np.abs(wave) > .02 * np.abs(wave).max())[0]
        wave = wave[max(0, loud[0] - 120):loud[-1] + 240].astype(np.float64)
        words[word] = pyworld.wav2world(wave / np.abs(wave).max(), RATE, frame_period=5)
    return words[word]


def sing(voice, word, notes, beat):
    f0, sp, ap = spoken(voice, word)
    cuts = [0, *(SPLIT.get(word) or SPLIT.get(word.lower()) or [(i + 1) / len(notes) for i in range(len(notes) - 1)]), 1]
    pos, pitch = [], []
    last = None
    for (name, beats), a, b in zip(notes, cuts, cuts[1:]):
        a, b = int(a * len(f0)), max(int(a * len(f0)) + 2, int(b * len(f0)))
        n = max(8, int(beats * beat * .97 / .005))
        # Phụ âm giữ gần nguyên tốc độ, phần giữa có tiếng được kéo dài theo nốt.
        voiced = np.where(f0[a:b] > 0)[0]
        lo, hi = (voiced[0], voiced[-1]) if len(voiced) > 4 else (0, b - a - 1)
        head, tail = min(lo, n // 4), min(b - a - 1 - hi, n // 4)
        mid = n - head - tail
        seg = np.concatenate([np.linspace(0, lo, head, endpoint=False), np.linspace(lo, hi, mid), np.linspace(hi, b - a - 1, tail + 1)[1:]])
        pos.append(a + seg)
        base = hz(name)
        curve = np.full(n, base)
        if last: curve[:12] = np.linspace(last, base, min(12, n))[:n]
        t = np.arange(n) * .005
        curve *= 1 + .006 * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - .25) / .3, 0, 1)
        pitch.append(curve)
        last = base
    pos, pitch = np.clip(np.concatenate(pos), 0, len(f0) - 1), np.concatenate(pitch)
    lo = np.floor(pos).astype(int)
    hi = np.minimum(lo + 1, len(f0) - 1)
    w = (pos - lo)[:, None]
    near = np.round(pos).astype(int)
    out = pyworld.synthesize(np.where(f0[near] > 0, pitch, 0), np.ascontiguousarray(sp[lo] * (1 - w) + sp[hi] * w), np.ascontiguousarray(ap[lo] * (1 - w) + ap[hi] * w), RATE, 5)
    fade = min(240, len(out) // 4)
    out[:fade] *= np.linspace(0, 1, fade)
    out[-fade:] *= np.linspace(1, 0, fade)
    return out / (np.sqrt((out ** 2).mean()) + 1e-6) * .13


def bell(freq, length, gain):
    t = np.arange(int(min(length + .9, 2.2) * RATE)) / RATE
    return gain * sum(a * np.sin(2 * np.pi * freq * k * t) * np.exp(-t * d) for k, a, d in ((1, 1, 3.2), (2, .35, 5), (4, .12, 9)))


def put(track, at, wave):
    a = int(at * RATE)
    track[a:a + len(wave)] += wave[:max(0, len(track) - a)]


def main(model, voices, only=None):
    voice = Kokoro(model, voices)
    index = []
    for name, song in SONGS.items():
        beat = 60 / song['bpm']
        parsed = []
        for text, items in song['lines']:
            row = []
            for token in text.split():
                word, _, notes = token.rpartition(':')
                notes = [(p.split('/')[0], float(p.split('/')[1])) for p in notes.split(',')]
                row.append((word, [n for n in notes if n[1]]))
            parsed.append((row, items))
        at = 4 * beat  # một ô nhịp dạo đầu
        lines = []
        for row, items in parsed:
            start = at
            at += sum(n[1] for _, notes in row for n in notes) * beat
            shown = ' '.join(w for w, _ in row if w)
            lines.append([round(start, 2), round(at, 2), shown[0].upper() + shown[1:], items])
        index.append(dict(id=name, title=song['title'], vi=song['vi'], cover=song['cover'], scene=song['scene'], time=round(at + 1.5, 1), lines=lines))
        if only and only != name:
            continue
        track = np.zeros(int((at + 2) * RATE))
        for i in range(4):
            put(track, i * beat, bell(hz(('C5', 'E5', 'G5', 'E5')[i]), beat, .1))
        now = 4 * beat
        for row, _ in parsed:
            step = 0
            for word, notes in row:
                if word:
                    put(track, now, sing(voice, word, notes, beat))
                for note, beats in notes:
                    if note != '-':
                        up = note[0] + str(int(note[1]) + 1)
                        put(track, now, bell(hz(up), beats * beat, .045))
                        if step % 2 < .01:
                            put(track, now, bell(hz(note) / 2, beats * beat, .05))
                    now += beats * beat
                    step += beats
        put(track, now, bell(hz('C5'), 1, .1))
        track = np.tanh(track / np.abs(track).max() * 1.4) * .8
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-b:a', '56k', '-map_metadata', '-1',
                        os.path.join(ROOT, 'audio', f'hat-{name}.mp3')], input=track.astype(np.float32).tobytes(), check=True)
        print(name, round(at, 1), 's', flush=True)
    with open(os.path.join(ROOT, 'songs.js'), 'w') as out:
        out.write('// File này do tools/songs.py tạo ra. lines: [giây bắt đầu, giây kết thúc, lời, các hình].\nconst SONGS = [\n'
                  + ''.join(f'  {json.dumps(s, ensure_ascii=False)},\n' for s in index) + '];\n')


if __name__ == '__main__':
    main(*sys.argv[1:])
