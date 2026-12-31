"""Tạo giọng đọc cho mọi câu tiếng Anh trong app bằng Kokoro-82M (Apache-2.0), giọng Mỹ af_heart.

  pip install kokoro-onnx   (cần thêm ffmpeg và node)
  python3 tools/audio.py <kokoro-v1.0.onnx> <voices-v1.0.bin> <thư mục vits-piper-vi_VN-vais1000-medium> [thư mục cache]
Lời dẫn tiếng Việt (vi:…) dùng giọng Piper vais1000; tiếng con vật (keu:…) lấy từ tools/animal-sounds.
Mỗi chủ đề là một file public/audio/<gói>.mp3, gồm nhiều đoạn mp3 nối nhau;
public/audio.js ghi vị trí từng đoạn. Đoạn đã có trong cache thì không tạo lại.
"""
import glob
import hashlib
import json
import os
import shutil
import subprocess
import sys
import unicodedata
from concurrent.futures import ProcessPoolExecutor

import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')
COLLECT = '''
const fs = require('fs');
const load = (file, name) => eval(fs.readFileSync(process.argv[1] + '/' + file, 'utf8') + ';' + name);
const [topics, alphabet, clues] = load('topics.js', '[TOPICS, ALPHABET, CLUES]');
const [more, riddles] = load('more.js', '[MORE, RIDDLES]');
const packs = {};
for (const t of topics) packs[t.id] = [...t.words, ...(more[t.id] || [])].filter(Array.isArray).flatMap(w => [w[0], w[3]]);
for (const l of load('lessons.js', 'LESSONS')) packs['bai-' + l.id] = [...l.words.flatMap(w => [w[0], w[3]]), ...l.talk.map(t => t[1])];
packs['chu-cai'] = alphabet.flatMap(a => [a[0], 'sound:' + a[2], a[3]]);
packs['cau-do'] = [...Object.values(clues), ...Object.values(riddles)].map(c => c[0]);
for (const s of load('stories.js', 'STORIES')) packs['truyen-' + s.id] = [...s.pages.map(p => p[1]), ...s.ask.map(a => a[0])];
const [units, line, ask, yay, guide, says] = load('toddler.js', '[TODDLER, TODDLER_LINE, TODDLER_ASK, TODDLER_YAY, GUIDE, ANIMAL_SAYS]');
const asks = load('play.js'.replace('play', 'asks'), 'ASKS');
packs['be-khen'] = yay;
for (const u of units) packs['be-' + u.id] = u.letters ? alphabet.flatMap(a => [`${a[0]} is for ${a[3]}.`, ask(u.id, a[0])])
  : u.words.flatMap(w => { const en = [].concat(w)[0]; return [en, line(u.id, en), ask(u.id, en)]; });
packs['tieng-keu'] = Object.keys(says).map(a => 'keu:' + a);
packs['loi-dan'] = [...Object.values(guide), ...units.map(u => u.title)].map(t => 'vi:' + t);
packs['cau-hoi'] = Object.values(asks).map(t => 'vi:' + t);
console.log(JSON.stringify(packs));
'''
# Âm chữ cái: phụ âm kéo dài được thì kéo dài, còn lại đọc kèm "ơ" rất ngắn.
SOUNDS = {'æ': 'æː', 'b': 'bə', 'k': 'kʰə', 'd': 'də', 'e': 'ɛː', 'f': 'fːː', 'ɡ': 'ɡə', 'h': 'hə', 'ɪ': 'ɪː', 'dʒ': 'ʤə',
          'l': 'lːə', 'm': 'mːː', 'n': 'nːː', 'ɑː': 'ɑː', 'p': 'pʰə', 'kw': 'kwə', 'r': 'ɹːə', 's': 'sːː', 't': 'tʰə',
          'ʌ': 'ʌː', 'v': 'vːə', 'w': 'wə', 'ks': 'ks', 'j': 'jə', 'z': 'zːː'}
# Giữ speed gần 1: chậm hơn thì từ ngắn bị dính một tiếng thừa ở đầu, nên làm chậm bằng atempo của ffmpeg.
# Từ nào nghe chưa rõ thì ghi cách đọc lại ở đây: (speed, dấu câu cuối, giọng nếu khác).
RETAKES = {
    'six': (1.05, '.'), 'oval': (1.05, ','), 'fish': (1.05, '.'), 'cake': (1.05, ','), 'cheese': (1.05, '!'),
    'scarf': (1.05, '.'), 'shorts': (1.05, '.'), 'school': (1.05, '.'), 'truck': (1.05, '.'), 'live': (1.05, '.'),
    'wife': (1.05, '.'), 'half': (0.95, '.'), 'coat': (1.1, '!'), 'fox': (1.05, '.'), 'N': (1.05, ','),
    'E': (1.05, '.'), 'far': (1.05, '!'), 'sofa': (1.1, '!'), 'TV': (1.1, '.'), 'sock': (1.05, '.'),
    'peach': (1, '.', 'af_bella'), 'cook': (1, '.', 'af_bella'), 'cheap': (1, '.', 'af_bella'),
    'bath': (1, '!', 'af_bella'), 'doll': (1, '.', 'af_nova'), 'glove': (1, '.', 'af_nova'), 'cup': (1.05, '.'),
    'mouth': (1, '.', 'af_nova'),
    'onion': (1, '.', 'af_bella'),
    'thumb': (1, '.', 'af_nova'),
    'cactus': (1.05, ','),
    'ride': (1.05, '!'),
    'canoe': (1, '.', 'af_bella'),
    'cable car': (1.05, '!'),
    'trumpet': (1, '!', 'af_nova'),
    'You do this with a book.': (1, '.', 'af_bella'),
    'I am in your head. You think with me.': (1, '.', 'af_bella'),
}
voice = None


def start(model, voices, vi):
    global voice, viet
    import onnxruntime
    from kokoro_onnx import Kokoro
    options = onnxruntime.SessionOptions()
    options.intra_op_num_threads = 1  # mỗi tiến trình một luồng, tránh giành CPU
    voice = Kokoro.from_session(onnxruntime.InferenceSession(model, options), voices)
    with open(glob.glob(vi + '/*.onnx.json')[0]) as f:
        ids = json.load(f)['phoneme_id_map']
    viet = onnxruntime.InferenceSession(glob.glob(vi + '/*.onnx')[0], options), ids


def vietnamese(text):
    from phonemizer import phonemize
    session, ids = viet
    ipa = phonemize(text, language='vi', backend='espeak', preserve_punctuation=True, with_stress=True, language_switch='remove-flags', strip=True)
    tokens = list(ids['^']) + list(ids['_'])
    for c in unicodedata.normalize('NFD', ipa):
        if c in ids:
            tokens += [*ids[c], *ids['_']]
    tokens += ids['$']
    return session.run(None, {'input': np.array([tokens], np.int64), 'input_lengths': np.array([len(tokens)], np.int64),
                              'scales': np.array([.35, 1.7, .5], np.float32)})[0].squeeze()


def clip(job):
    text, path = job
    if os.path.exists(path):
        return
    tempo = '.88'
    if text.startswith('keu:'):
        shutil.copy(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'animal-sounds', text[4:] + '.mp3'), path)
        return
    if text.startswith('vi:'):
        wave, rate, tempo = vietnamese(text[3:] if text[-1] in '.!?' else text[3:] + '.'), 22050, '1'
    elif text.startswith('sound:'):
        wave, rate = voice.create(SOUNDS[text[6:].strip('/')], voice='af_heart', speed=1, lang='en-us', is_phonemes=True)
    else:
        speed, end, *other = RETAKES.get(text, (1, '.'))
        wave, rate = voice.create(text if text[-1] in '.!?' else text + end, voice=other[0] if other else 'af_heart', speed=speed, lang='en-us')
    pad = np.zeros(int(rate * .06), dtype=np.float32)
    wave = np.concatenate([pad, wave / max(abs(wave).max(), .01) * .85, pad]).astype(np.float32)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(rate), '-ac', '1', '-i', '-', '-af', 'atempo=' + tempo, '-ar', '24000', '-b:a', '48k',
                    '-write_xing', '0', '-id3v2_version', '0', '-map_metadata', '-1', path], input=wave.tobytes(), check=True)


def main(model, voices, vi, cache='/tmp/audio-cache'):
    os.makedirs(cache, exist_ok=True)
    os.makedirs(os.path.join(ROOT, 'audio'), exist_ok=True)
    packs = json.loads(subprocess.check_output(['node', '-e', COLLECT, ROOT]))
    path = lambda text: os.path.join(cache, hashlib.sha1(text.encode()).hexdigest() + '.mp3')
    texts = sorted({t for pack in packs.values() for t in pack})
    with ProcessPoolExecutor(os.cpu_count(), initializer=start, initargs=(model, voices, vi)) as pool:
        for i, _ in enumerate(pool.map(clip, [(t, path(t)) for t in texts])):
            if i % 100 == 0:
                print(i, '/', len(texts), flush=True)
    index, seen, whole = {}, set(), hashlib.sha1()
    for name, pack in packs.items():
        data, clips = b'', []
        for text in pack:
            if text in seen:
                continue
            seen.add(text)
            part = open(path(text), 'rb').read()
            clips.append([text, len(part)])
            data += part
        whole.update(data)
        open(os.path.join(ROOT, 'audio', name + '.mp3'), 'wb').write(data)
        index[name] = clips
    lines = ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in index.items())
    with open(os.path.join(ROOT, 'audio.js'), 'w') as out:
        out.write('// File này do tools/audio.py tạo ra. Mỗi gói: [câu, số byte] theo đúng thứ tự trong file mp3.\n'
                  f"const AUDIO_VERSION = '{whole.hexdigest()[:8]}';\nconst AUDIO_PACKS = {{\n{lines}\n}};\n")


if __name__ == '__main__':
    main(*sys.argv[1:])
