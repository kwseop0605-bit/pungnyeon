# -*- coding: utf-8 -*-
"""꿈의마을따라하기 — 그림을 조각/03b_그림.js 에 넣는다.

쓰는 법 — 이 파일이 있는 폴더에서

    py 그림넣기.py 트럭오른아래 트럭-01.png
    py 그림넣기.py 논_3 논-3단계.png 384
    py 그림넣기.py 목록

  첫째 칸이 게임 안에서 부르는 이름(열쇠), 둘째 칸이 이미지생성 폴더의 png 이름이다.
  셋째 칸(크기)은 안 적어도 된다 — 아래 규칙대로 알아서 정한다.
  여러 장을 한 번에 넣으려면 둘씩 짝지어 계속 적는다.

    py 그림넣기.py 트럭오른아래 트럭-01.png 트럭오른위 트럭-02.png

하는 일
  1. 이미지생성 폴더에서 png 를 찾는다.
  2. 투명한 테두리를 잘라낸다. 그래야 게임에서 크기를 줘도 그림이 떠 보이지 않는다.
  3. 네모 판 가운데에 앉혀 정해진 크기로 줄인다.
  4. webp 로 바꿔 base64 로 03b_그림.js 에 적는다. 같은 이름이 있으면 갈아끼운다.
  5. 꺼내 둔 그림을 그림원본 폴더에도 남긴다 — 다음에 이미지메이커에 참고 그림으로 넣으시라고.

⚠ 03b_그림.js 를 손으로 고치지 않는다. 이 글이 만드는 파일이다.
⚠ 넣은 뒤에는 py 빌드.py 를 돌려야 트럭타이쿤.html 에 들어간다.
"""
import base64
import hashlib
import io
import os
import re
import sys

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

try:
    from PIL import Image
except ImportError:
    print("")
    print("[멈춤] Pillow 가 없습니다. 이 명령을 한 번만 돌리시면 깔립니다 —")
    print("")
    print("    py -m pip install pillow")
    print("")
    sys.exit(1)

여기 = os.path.dirname(os.path.abspath(__file__))
조각폴더 = os.path.join(여기, "조각")
그림파일 = os.path.join(조각폴더, "03b_그림.js")
그림폴더 = os.path.join(여기, "그림")      # ⭐ 그림은 여기 파일로 둔다 (2026-12-29)
원본폴더 = os.path.join(os.path.dirname(여기), "이미지생성")
꺼낸폴더 = os.path.join(여기, "그림원본")

# 안 적으면 이름을 보고 정하는 크기. 위에서부터 먼저 걸리는 것을 쓴다.
크기규칙 = [
    ("트럭", 192),
    ("바닥", 256),
    ("나무", 256),
    ("연못", 256),
]
기본크기 = 384      # 건물


def 멈춤(말):
    print("")
    print("[멈춤] " + 말)
    print("       03b_그림.js 는 건드리지 않았습니다.")
    sys.exit(1)


def 읽기(길):
    with io.open(길, encoding="utf-8") as f:
        return f.read()


def 열쇠들(글):
    return re.findall(r'^  "([^"]+)":', 글, re.M)


def 크기정하기(열쇠):
    for 앞말, 크기 in 크기규칙:
        if 열쇠.startswith(앞말):
            return 크기
    return 기본크기


def 한장(열쇠, png이름, 크기):
    길 = png이름 if os.path.isabs(png이름) else os.path.join(원본폴더, png이름)
    if not os.path.exists(길):
        멈춤("png 가 없습니다 — " + 길)

    im = Image.open(길).convert("RGBA")
    테 = im.getbbox()
    if 테 is None:
        멈춤("그림이 온통 투명합니다 — " + png이름)
    잘린 = im.crop(테)
    w, h = 잘린.size
    배 = min(float(크기) / w, float(크기) / h)
    잘린 = 잘린.resize((max(1, int(round(w * 배))), max(1, int(round(h * 배)))), Image.LANCZOS)

    # ⭐⭐⭐ **땅 위에 서는 것은 그림 맨 아래 한가운데가 닿는 점이다** (2026-12-25).
    # 대장님이 **「이미지는 다 평면인데 그 평면의 중심을 못 잡는다면 다른 작물들은 어떻게
    # 중심을 맞출거지.. 이미지를 생성할때 이 문제를 통일해서 한번에 잡도록 해라」** 하셨다.
    # ⭐ 그래서 **넣을 때 통일한다** — 작물·건물·도구는 **바닥에 붙여** 앉힌다.
    #    그러면 게임 쪽은 `translate(-50%, -100%)` 하나로 끝나고, 그림마다 재는 셈이 없다.
    # ⚠ 땅 그림(논칸·밭칸)만 다르다. 그것은 마름모라 **그림 한가운데**가 칸 중심이므로
    #    예전처럼 가운데에 앉힌다.
    판 = Image.new("RGBA", (크기, 크기), (0, 0, 0, 0))
    옆 = (크기 - 잘린.size[0]) // 2
    바닥붙임 = not 열쇠.endswith("칸")
    위 = (크기 - 잘린.size[1]) if 바닥붙임 else (크기 - 잘린.size[1]) // 2
    판.paste(잘린, (옆, 위), 잘린)

    if not os.path.isdir(꺼낸폴더):
        os.makedirs(꺼낸폴더)
    판.save(os.path.join(꺼낸폴더, 열쇠 + ".webp"), "WEBP", quality=90)

    버퍼 = io.BytesIO()
    판.save(버퍼, "WEBP", quality=90)
    자료 = 버퍼.getvalue()
    print("  " + 열쇠 + "  <-  " + png이름
          + "   원본 " + str(im.size[0]) + "x" + str(im.size[1])
          + " / 그림이 든 자리 " + str(테[2] - 테[0]) + "x" + str(테[3] - 테[1])
          + " -> " + str(크기) + "px 판(" + ("바닥에 붙임" if 바닥붙임 else "한가운데") + ") · "
          + format(len(자료), ",") + " 바이트")
    return 자료


def 넣기(글, 열쇠, 자료):
    """⭐⭐⭐ 그림을 「그림/」 폴더에 파일로 쓰고, 03b_그림.js 에는 주소만 적는다
       (2026-12-29). 대장님이 「로딩이 한참 걸렸었다」 하셔서 바꾸었다 —
       전에는 그림을 글자로 바꿔 html 안에 박았고, 그래서 html 이 2.6MB 였다.
       ⭐ 주소 끝의 ?h=… 는 그림 내용의 지문이다. 그림이 바뀌면 지문이 바뀌어
          브라우저가 새로 받고, 안 바뀌면 저장해 둔 것을 쓴다."""
    if not os.path.isdir(그림폴더):
        os.makedirs(그림폴더)
    with io.open(os.path.join(그림폴더, 열쇠 + ".webp"), "wb") as f:
        f.write(자료)
    지문 = hashlib.md5(자료).hexdigest()[:8]
    줄 = '  "%s": "그림/%s.webp?h=%s",\n' % (열쇠, 열쇠, 지문)
    있던 = re.search(r'^  "%s": "[^"]*",?\n' % re.escape(열쇠), 글, re.M)
    if 있던:
        return 글[:있던.start()] + 줄 + 글[있던.end():]
    # 새 것은 맨 끝에 붙인다 — 차례는 게임에 아무 상관이 없다
    끝 = 글.rindex("};")
    앞 = 글[:끝].rstrip()
    if 앞.endswith(","):
        앞 = 앞[:-1]
    return 앞 + ",\n" + 줄 + 글[끝:]


def 주된일():
    if not os.path.exists(그림파일):
        멈춤("03b_그림.js 가 없습니다 — " + 그림파일)
    글 = 읽기(그림파일)

    칸 = sys.argv[1:]
    if not 칸 or 칸[0] in ("목록", "--목록", "-l"):
        이름들 = 열쇠들(글)
        print("")
        print("지금 든 그림 " + str(len(이름들)) + "장")
        for 이름 in 이름들:
            print("  " + 이름)
        print("")
        print("넣는 법 —  py 그림넣기.py <열쇠> <png이름> [크기]")
        return

    짝 = []
    i = 0
    while i < len(칸):
        if i + 1 >= len(칸):
            멈춤("열쇠 「" + 칸[i] + "」 뒤에 png 이름이 없습니다.")
        열쇠, png이름 = 칸[i], 칸[i + 1]
        i += 2
        크기 = 크기정하기(열쇠)
        if i < len(칸) and 칸[i].isdigit():
            크기 = int(칸[i])
            i += 1
        짝.append((열쇠, png이름, 크기))

    print("")
    for 열쇠, png이름, 크기 in 짝:
        글 = 넣기(글, 열쇠, 한장(열쇠, png이름, 크기))

    # 모양이 깨지지 않았는지 보고 나서 쓴다
    if not 글.rstrip().endswith("};"):
        멈춤("03b_그림.js 의 끝이 「};」 가 아닙니다. 적지 않았습니다.")
    if 글.count('"그림/') != len(열쇠들(글)):
        멈춤("열쇠 수와 그림 수가 안 맞습니다. 적지 않았습니다.")

    with io.open(그림파일, "w", encoding="utf-8", newline="") as f:
        f.write(글)

    print("")
    print("넣었습니다 — " + 그림파일)
    print("  그림 " + str(len(열쇠들(글))) + "장 · " + format(os.path.getsize(그림파일), ",") + " 바이트")
    print("")
    print("이제 합치세요 —  py 빌드.py")


주된일()
