"""Tạo public/img/*.webp từ Microsoft Fluent Emoji 3D (giấy phép MIT) và hình SVG tự vẽ.

Cách dùng: npm pack @lobehub/fluent-emoji-3d, giải nén, rồi
  python3 tools/images.py <thư mục assets> <thư mục svg đã xuất png hoặc "-">
Mỗi dòng SPEC: tên từ = một hình, hoặc nhiều hình ghép "hình@x,y,cỡ" trên khung 256.
"""
import os
import re
import sys

from PIL import Image

OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'img')
SPEC = '''
cat 🐱|dog 🐶|bird 🐦|fish 🐟|rabbit 🐰|duck 🦆|monkey 🐵|elephant 🐘|lion 🦁|frog 🐸|cow 🐄|pig 🐖|horse 🐎|sheep 🐑|tiger 🐯|bear 🐻|giraffe 🦒|penguin 🐧|snake 🐍|butterfly 🦋
apple 🍎|banana 🍌|grapes 🍇|strawberry 🍓|watermelon 🍉|pineapple 🍍|mango 🥭|lemon 🍋|peach 🍑|coconut 🥥|carrot 🥕|tomato 🍅|potato 🥔|corn 🌽|broccoli 🥦
rice 🍚|bread 🍞|egg 🥚|milk 🥛|cake 🍰|ice cream 🍦|candy 🍬|cheese 🧀|noodles 🍜|juice 🧃|soup 🍲|pizza 🍕|cookie 🍪|chocolate 🍫|water 💧|chicken 🍗|coffee ☕
family 👪|mother 👩|father 👨|baby 👶|boy 👦|girl 👧|grandmother 👵|grandfather 👴|teacher 🧑‍🏫|doctor 🧑‍⚕️
eye 👁️|ear 👂|nose 👃|mouth 👄|hand ✋|foot 🦶|leg 🦵|arm 💪|tooth 🦷|tongue 👅|finger 👆|face 🙂
shirt 👕|pants 👖|dress 👗|shoe 👟|sock 🧦|hat 👒|scarf 🧣|coat 🧥|glove 🧤|glasses 👓|boots 👢|shorts 🩳|cap 🧢|watch ⌚|umbrella ☂️
teddy bear 🧸|doll 🪆|ball ⚽|kite 🪁|robot 🤖|puzzle 🧩|drum 🥁|balloon 🎈|yo-yo 🪀|scooter 🛴|dice 🎲|guitar 🎸|piano 🎹|skateboard 🛹|game 🎮
school 🏫|book 📕|pencil ✏️|pen 🖊️|ruler 📏|bag 🎒|scissors ✂️|computer 💻|clock 🕘|crayon 🖍️|notebook 📓|paintbrush 🖌️|globe 🌏|picture 🖼️|bell 🔔
house 🏠|bed 🛏️|chair 🪑|door 🚪|window 🪟|sofa 🛋️|light 💡|TV 📺|key 🔑|bath 🛁|mirror 🪞
bus 🚌|car 🚗|bike 🚲|train 🚆|plane ✈️|boat ⛵|truck 🚚|taxi 🚕|helicopter 🚁|rocket 🚀|ship 🚢|motorbike 🏍️|fire truck 🚒|ambulance 🚑|police car 🚓
sun 🌞|moon 🌙|tree 🌳|flower 🌸|leaf 🍃|mountain 🏔️|sea 🌊|rainbow 🌈|snow ⛄|cloud ☁️|rain 🌧️|wind 🌬️|sunny ☀️|hot 🥵|cold 🥶
brush 🪥|eat 😋@0,0,190 🍴@120,110,136|drink 🥤|study 📓@0,60,180 🤓@120,0,136|read 📖|write ✍️|draw 🧑‍🎨|sing 🎤@20,20,220 🎵@150,0,100|dance 💃|run 🏃|walk 🚶|swim 🏊|cook 🧑‍🍳|sleep 🛌|wake up 🥱@0,60,190 ⏰@136,0,120
octopus 🐙|queen 👸|violin 🎻|insect 🐞|fox 🦊|zebra 🦓
hello 👋|good morning 🌅|goodbye 🙋@0,30,200 👋@140,0,116|thank you 🙏|sorry 🙇|please 🤲|fine 😊@0,50,190 👍@130,0,126|friend 👫
country 🇻🇳|city 🏙️|live 🏡@0,0,200 🧑@130,120,126|student 🧑‍🎓|language 🗣️@0,60,180 🇬🇧@110,0,146|speak 🗣️@0,60,190 💬@120,0,136|from 🗺️@0,50,200 📍@110,0,130
brother 👦@0,40,170 👦@110,90,146|sister 👧@0,40,170 👧@110,90,146|children 👦@0,60,150 👧@106,60,150|husband 🤵|wife 👰
time ⏳|today 📅|tomorrow 📅@0,40,180 ➡️@140,120,116|week 🗓️|month 🗓️@0,60,180 🌕@136,0,120|late 🏃@0,30,200 ⏰@130,0,120
vegetable 🥦@0,60,170 🥕@100,20,156|breakfast 🍳@0,60,180 🥛@130,20,126|hungry 😩@0,0,170 🍽️@80,110,146|delicious 😋@0,0,180 🍰@110,110,146
work 🧑‍💻|always ✅@0,0,130 ✅@120,60,130 ✅@20,126,130|usually ✅@0,0,130 ✅@120,60,130 ❌@20,126,120|never ❌
kitchen 🍳@0,90,166 🫖@110,20,146|bedroom 🛏️@0,80,176 🪟@130,0,126|bathroom 🛁@0,60,196 🪥@150,0,106
weather 🌤️
good night 🌛@0,0,190 💤@130,110,120|cup 🍵|spoon 🥄|clap 👏|happy 😄|sad 😢|angry 😠|scared 😱|surprised 😮|sleepy 😴
buy 🛒|price 🏷️|cheap 🏷️@0,0,190 👍@120,110,136|expensive 💎@0,0,170 💰@100,100,156|size 👕@0,130,110 👕@90,30,166|money 💰|pay 💳|shop 🏪
left ⬅️|right ➡️|straight ⬆️|street 🛣️|near 🏠@40,40,190 🧍@0,110,146|far 🏠@180,60,70 🧍@0,40,200|station 🚉|map 🗺️
job 👮@0,50,160 🧑‍🚒@106,90,160|office 🏢|meeting 🧑‍💼@0,70,150 🧑‍💼@106,70,150 💬@70,0,116|email 📧|boss 🧑‍💼|busy 🧑‍💻@0,50,200 📚@140,0,116|finish 🏁|help 🤝
airport 🏢@0,90,166 ✈️@100,0,156|ticket 🎫|passport 🛂|hotel 🏨|beach 🏖️|trip 🗺️@0,80,176 🧳@116,20,140|visit 🏡@50,0,206 🙋@0,120,136|luggage 🧳
turtle 🐢|whale 🐋|owl 🦉|pear 🍐|cherry 🍒|cucumber 🥒|onion 🧅|mushroom 🍄|burger 🍔|sandwich 🥪|popcorn 🍿|donut 🍩|honey 🍯|farmer 🧑‍🌾|firefighter 🧑‍🚒|pilot 🧑‍✈️|astronaut 🧑‍🚀|police officer 👮
brain 🧠|bone 🦴|thumb 👍|ring 💍|crown 👑|tie 👔|swimsuit 🩱|sandals 👡|trumpet 🎺|slide 🛝|bubbles 🫧|frisbee 🥏|roller skates 🛼|paper 📄|flag 🚩|magnet 🧲|microscope 🔬|calendar 📆|basket 🧺|broom 🧹|toilet 🚽|soap 🧼|phone 📱
tractor 🚜|van 🚐|canoe 🛶|cable car 🚠|race car 🏎️|volcano 🌋|island 🏝️|fire 🔥|lightning ⚡|cactus 🌵|ride 🚴|climb 🧗|shower 🚿|cry 😭|laugh 😂
@cup 🏆|@medal 🏅|@gift 🎁|@party 🎉|@brain 🧠|@books 📚|@film 🎬|@fire 🔥|@search 🔍|@target 🎯|@bulb 💡|@note 🎵|@abc 🔤|@paw 🐾|@family 👨‍👩‍👧‍👦|@home 🏡|@game 🎮|@chat 💬|@star ⭐|@heart ❤️|@crown 👑|@ear 👂|@clock ⏰
'''


def find(assets, emoji):
    code = '-'.join(f'{ord(c):x}' for c in emoji)
    for name in (code, code.replace('-fe0f', '')):
        path = os.path.join(assets, name + '.webp')
        if os.path.exists(path):
            return Image.open(path).convert('RGBA')
    raise SystemExit(f'thiếu hình {emoji} {code}')


def main(assets, drawn):
    os.makedirs(OUT, exist_ok=True)
    for item in re.split(r'[|\n]', SPEC.strip()):
        match = re.match(r'(@?[A-Za-z -]+?) ([^A-Za-z ].*)', item)
        name, spec = match.groups()
        canvas = Image.new('RGBA', (256, 256))
        for layer in spec.split(' '):
            emoji, _, box = layer.partition('@')
            x, y, size = map(int, box.split(',')) if box else (0, 0, 256)
            art = find(assets, emoji).resize((size, size), Image.LANCZOS)
            canvas.alpha_composite(art.crop((0, 0, min(size, 256 - x), min(size, 256 - y))), (x, y))
        save(canvas, name.replace('@', 'ui-'))
    if drawn != '-':
        for file in os.listdir(drawn):
            if file.endswith('.png'):
                save(Image.open(os.path.join(drawn, file)).convert('RGBA').resize((256, 256), Image.LANCZOS), file[:-4])


def save(image, name):
    image.save(os.path.join(OUT, name.lower().replace(' ', '-') + '.webp'), quality=82, method=6)


main(*sys.argv[1:])
