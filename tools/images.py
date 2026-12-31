"""Tạo public/img/*.webp từ Microsoft Fluent Emoji 3D (giấy phép MIT) và hình SVG tự vẽ.

Cách dùng: npm pack @lobehub/fluent-emoji-3d, giải nén, rồi
  python3 tools/images.py <thư mục assets> <thư mục svg đã xuất png hoặc "-">
Mỗi dòng SPEC: tên từ = một hình, hoặc nhiều hình ghép "hình@x,y,cỡ" trên khung 256.
"""
import os
import re
import sys

from PIL import Image, ImageDraw, ImageFont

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
wolf 🐺|deer 🦌|kangaroo 🦘|panda 🐼|koala 🐨|crocodile 🐊|dolphin 🐬|shark 🦈|crab 🦀|snail 🐌|bee 🐝|ant 🐜|spider 🕷️|ladybug 🐞|mouse 🐁|squirrel 🐿️|hedgehog 🦔|camel 🐫
gorilla 🦍|parrot 🦜|eagle 🦅|peacock 🦚|swan 🦢|bat 🦇|goat 🐐|rooster 🐓|chick 🐥|dinosaur 🦕|dragon 🐉|hippo 🦛|rhino 🦏|seal 🦭|buffalo 🐃|feather 🪶|park 🏞️|hospital 🏥
bank 🏦|library 🏛️@0,0,190 📚@100,110,150|restaurant 🏠@0,0,190 🍽️@100,110,150|cinema 🏢@0,0,190 🎬@100,110,150|zoo 🦒@0,0,170 🐘@90,90,166|farm 🛖@0,0,190 🐄@90,110,160|bridge 🌉|stadium 🏟️|castle 🏰|factory 🏭|tent ⛺|village 🏘️|post office 🏤|playground 🎡|bus stop 🚏|traffic light 🚦|gas station ⛽|garden 🏡@0,0,180 🌷@110,110,146
chef 🧑‍🍳|scientist 🧑‍🔬|singer 🧑‍🎤|judge 🧑‍⚖️|mechanic 🧑‍🔧|builder 👷|worker 🧑‍🏭|detective 🕵️|guard 💂|king 🤴|wizard 🧙|superhero 🦸|fairy 🧚|soccer ⚽@0,60,170 🥅@90,0,166|basketball 🏀|baseball ⚾|tennis 🎾|volleyball 🏐
badminton 🏸|table tennis 🏓|bowling 🎳|boxing 🥊|karate 🥋|skiing ⛷️|surfing 🏄|ice skating ⛸️|fishing 🎣|camping 🏕️|chess ♟️|painting 🎨|yoga 🧘|magic 🪄|trophy 🏆|salad 🥗|fries 🍟|hot dog 🌭
spaghetti 🍝|pancake 🥞|waffle 🧇|pie 🥧|cupcake 🧁|lollipop 🍭|dumpling 🥟|sushi 🍣|meat 🥩|bacon 🥓|shrimp 🦐|butter 🧈|salt 🧂|garlic 🧄|pepper 🫑|eggplant 🍆|lettuce 🥬|avocado 🥑
kiwi 🥝|blueberry 🫐|melon 🍈|peanut 🥜|sweet potato 🍠|teapot 🫖|fork 🍴|knife 🔪|plate 🍽️|bowl 🥣|chopsticks 🥢|bottle 🍼|tired 😫|bored 🥱|shy ☺️|excited 🤩|worried 😟|proud 😊@0,40,190 🥇@120,0,136
sick 🤒|headache 🤕|sneeze 🤧|mask 😷|medicine 💊|bandage 🩹|thermometer 🌡️|earth 🌍|planet 🪐|sky 🌌|desert 🏜️|forest 🌲@0,0,170 🌳@90,70,180|river 🏞️@0,0,200 💧@140,130,116|wave 🌊@0,0,200 🏄@120,110,136|rock 🪨|wood 🪵|shell 🐚|grass 🌿
rose 🌹|sunflower 🌻|seed 🌱|palm tree 🌴|storm ⛈️|tornado 🌪️|fog 🌫️|snowflake ❄️|trash 🗑️|recycle ♻️|spring 🌷|summer ⛱️|autumn 🍂|winter ☃️|camera 📷|radio 📻|printer 🖨️|keyboard ⌨️
headphones 🎧|battery 🔋|candle 🕯️|flashlight 🔦|hammer 🔨|ladder 🪜|saw 🪚|rope 🪢|lock 🔒|box 📦|gift 🎁|letter ✉️|newspaper 📰|coin 🪙|purse 👛|compass 🧭|telescope 🔭|alarm clock ⏰
sponge 🧽|bucket 🪣|fan 🪭|needle 🪡|yarn 🧶|toothbrush 🪥@30,0,200 🦷@0,130,120|vase 🏺|think 🤔|look 👀|listen 👂@0,0,190 🎶@120,110,136|stand 🧍|throw 🤾|lift 🏋️|row 🚣|juggle 🤹|hug 🤗|kiss 😘|shout 📢
win 🏆@20,0,200 🎉@130,130,120|dream 😴@0,60,190 💭@120,0,136|call 📞|open 📖@0,40,210 👐@120,120,130|cut ✂️@0,0,180 📄@100,100,156|wash 🧼@0,0,160 🤲@80,90,176|play 🛝@0,0,190 🧒@130,120,130|watch TV 📺@0,0,200 🧒@130,120,130|big 🐘@0,0,256|small 🐁@90,150,76|tall 🦒|short ✏️@80,100,96|long 🐍|fast 🐇@30,30,220 💨@0,150,90|slow 🐢@0,30,200 🐌@140,140,110|new 👟@0,60,196 ✨@130,0,126|old 🏚️|clean 🛏️@0,60,190 ✨@130,0,126
dirty 👢@0,0,190 🪰@130,130,116|empty 🪹|full 🪺|loud 🔊|quiet 🤫|dark 🌑|bright 🔆|heavy 🏋️‍♂️|strong 💪@0,0,200 🦍@120,110,140|sweet 🍬@0,0,160 😋@90,90,166|sour 🍋@0,0,160 😖@90,90,166|wet 👕@0,0,190 💦@120,110,140|beautiful 💐|cute 🐶@20,30,216 💕@0,0,110|dangerous ⚠️
ribbon 🎀|top hat 🎩|graduation cap 🎓|sunglasses 🕶️|helmet ⛑️|plant 🪴|lantern 🏮|fountain ⛲|carousel 🎠|Ferris wheel 🎡|unicorn 🦄|pumpkin 🎃|Christmas tree 🎄|medal 🎖️
@cup 🏆|@medal 🏅|@gift 🎁|@party 🎉|@brain 🧠|@books 📚|@film 🎬|@fire 🔥|@search 🔍|@target 🎯|@bulb 💡|@note 🎵|@abc 🔤|@paw 🐾|@family 👨‍👩‍👧‍👦|@home 🏡|@game 🎮|@chat 💬|@star ⭐|@heart ❤️|@crown 👑|@ear 👂|@clock ⏰
man 🧔|woman 👩‍🦰|parents 👨@0,40,160 👩@100,44,156|uncle 👨‍🦰|aunt 👩‍🦱|cousin 🧒|nurse 👩‍⚕️|dentist 🧑‍⚕️@0,0,220 🦷@136,130,120|driver 🧑‍✈️@0,0,190 🚌@106,112,144|vet 🧑‍⚕️@0,0,220 🐕@116,120,136
fever 🤒|toothache 😣@0,0,210 🦷@136,130,120|stomachache 🤢|healthy 💪@80,0,176 🥦@0,110,146
stop 🛑@0,0,256 ✋@58,56,140|point 👉|fly 🕊️|love 🥰|smile 😊|share 🧒@0,0,150 🧒@106,0,150 🍪@70,130,116|give 🤲@20,96,160 🎁@58,0,130|ask 🙋@0,40,200 ❓@146,0,110|answer 🙋@0,40,200 💡@146,0,110|learn 🧒@40,0,176 📖@50,120,150|count 🔢|wait 🧍@0,30,210 ⏳@136,110,120|feed 🐈@80,90,166 🥣@0,120,120|fix 🔧@0,70,186 🚲@100,0,156|build 🏠@70,0,186 🔨@0,110,146
see 👀@0,0,170 🌳@110,110,146|hear 👂@0,0,190 🔔@130,120,126|smell 👃@0,0,176 🌸@120,120,136|taste 👅@0,0,176 🍰@116,116,140|touch 👆@0,60,196 🐱@130,0,126
comb 🪮|shampoo 🧴|pan 🥘|handbag 👜
lunch 🍱|dinner 🍽️|fruit 🍎@0,70,150 🍌@110,60,146 🍇@60,0,120|tea 🍵@0,80,170 🫖@100,0,156|ice 🧊|jam 🫙@40,0,216 🍓@0,140,116|cereal 🥣@0,40,210 🥛@150,0,106|beans 🫘|pumpkin 🎃
puppy 🐕|kitten 🐈|hen 🐔|goose 🪿|donkey 🫏|nest 🪺|lizard 🦎|worm 🪱|mosquito 🦟|jellyfish 🪼
clothes 👕@0,0,150 👖@106,20,150 👗@50,116,140|sunglasses 🕶️|helmet ⛑️|necklace 📿|slippers 🩴@0,0,190 🩴@76,50,190
classroom 🏫@0,0,190 🧑‍🏫@106,106,150|music 🎵|art 🎨|math 🧮|science 🧪|English 🔤|homework 📝@80,60,176 🏠@0,0,136|test 📝@0,40,200 💯@136,0,120|question ❓|story 📖@0,60,190 🐉@120,0,136
morning 🌄|afternoon ☀️@0,0,190 🕒@130,126,126|evening 🌇|night 🌃|hour 🕐|minute ⏱️|yesterday 📅@60,40,180 ⬅️@0,120,116|year 🗓️@0,50,190 🎆@136,0,120
birthday 🎂|party 🎉|card 💌|New Year 🥳@0,60,180 🎆@130,0,126|lucky money 🧧|fireworks 🎆|lantern 🏮|mooncake 🥮|Christmas tree 🎄|Santa 🎅
supermarket 🏪@0,0,190 🛒@110,106,146|market ⛱️@20,0,200 🥬@120,130,126 🐟@0,146,110|bakery 🏪@0,0,190 🥐@120,120,136|pharmacy 🏪@0,0,190 💊@120,120,136|museum 🏛️|circus 🎪|apartment 🏬|subway 🚇
Ferris wheel 🎡|roller coaster 🎢|movie 🎬|song 🎶|microphone 🎤
good 😇|bad 👎|young 👶@0,60,180 🍼@150,0,106|kind 🧒@0,0,176 ❤️@120,110,136|funny 🤣|smart 🤓|careful ⚠️|thirsty 😛@0,30,196 💧@150,0,106|soft 🧸@60,0,196 ☁️@0,120,136|broken 🏺@0,0,200 💔@130,130,126|same 🍎@0,60,140 🍎@116,60,140|different 🍎@0,60,140 🍌@116,60,140
first 🥇|second 🥈|third 🥉|Vietnam 🇻🇳|America 🇺🇸|Australia 🇦🇺|Japan 🇯🇵|Korea 🇰🇷
'''


# Tờ lịch cho thứ và tháng: chữ trên tờ lịch là thứ hoặc tháng ghi kiểu Việt Nam.
CALENDAR = 'Monday T2|Tuesday T3|Wednesday T4|Thursday T5|Friday T6|Saturday T7|Sunday CN|January 1|February 2|March 3|April 4|May 5|June 6|July 7|August 8|September 9|October 10|November 11|December 12'


def calendar(text):
    page = Image.new('RGBA', (512, 512))
    draw = ImageDraw.Draw(page)
    month = text.isdigit()
    draw.rounded_rectangle((40, 60, 472, 480), 60, fill='#ffffff', outline='#c9d8ea', width=8)
    draw.rounded_rectangle((40, 60, 472, 190), 60, fill='#2f7fe0' if month else '#e8384a')
    draw.rectangle((40, 130, 472, 190), fill='#2f7fe0' if month else '#e8384a')
    for x in (150, 362):
        draw.rounded_rectangle((x - 16, 24, x + 16, 104), 16, fill='#5b5480')
    font = lambda size: ImageFont.truetype('DejaVuSans-Bold.ttf', size)
    if month:
        draw.text((256, 146), 'THÁNG', font=font(56), fill='#ffffff', anchor='mm')
    draw.text((256, 335), text, font=font(190), fill='#231a4a', anchor='mm')
    return page.resize((256, 256), Image.LANCZOS)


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
    for item in CALENDAR.split('|'):
        save(calendar(item.split()[1]), item.split()[0])
    if drawn != '-':
        for file in os.listdir(drawn):
            if file.endswith('.png'):
                save(Image.open(os.path.join(drawn, file)).convert('RGBA').resize((256, 256), Image.LANCZOS), file[:-4])


def save(image, name):
    image.save(os.path.join(OUT, name.lower().replace(' ', '-') + '.webp'), quality=82, method=6)


main(*sys.argv[1:])
