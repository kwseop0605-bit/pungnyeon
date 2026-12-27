# -*- coding: utf-8 -*-
"""
현황.py — 지금 무엇이 되어 있는지를 **코드에서 직접 세어** 찍는다.

⚠⚠⚠ 왜 만들었나 (2026-12-26)
  대장님이 **「왜 코드로 확인을 안하고 기획.md만 보는거지..」**,
  **「너 늘 틀리는 이유가 너의 기억, 기획.md라고 늘 말하면서 도대체 왜
  db로 확인을 안하지」** 하셨다.
  그날 나는 `기획.md` 의 「⏸ 벼이삭 그림 한 장」을 그대로 읽어
  **어제 이미 넣은 그림을 「아직 없다」고 말씀드렸다.**
  CLAUDE.md 0절 3번이 바로 그것을 막으라고 적혀 있는데 안 읽었다.

⭐ 다짐은 그 자리에서 떠올라야 쓸모가 있고, 못 떠올리면 안 적은 것과 같다.
   그래서 **세는 일을 기계에 맡긴다.** 돌리면 끝이다 —

       py 현황.py

⭐ `점검.js` 가 **화면**을 재고, 이것이 **코드**를 센다. 그물이 한 겹 더 늘었다.
⚠ 이 파일은 **아무것도 안 고친다.** 읽고 세기만 한다.
⚠ 세는 것이 틀리면 **먼저 이 파일을 고친다** — 그물이 거짓말하면 그물이 아니다.
"""
import io, os, re, sys

if sys.platform == "win32":
    try: sys.stdout.reconfigure(encoding="utf-8")
    except Exception: pass

여기 = os.path.dirname(os.path.abspath(__file__))
def 읽(이름): return io.open(os.path.join(여기, 이름), encoding="utf-8").read()

정의   = 읽("조각/03_정의.js")
그림글 = 읽("조각/03b_그림.js")
시작   = 읽("조각/07_시작.js")
점검   = 읽("점검.js")

def 주석빼기(글):
    """여러 줄 주석과 한 줄 주석을 지운다 — 줄 수는 그대로 둔다.

    ⚠ 2026-12-26: 처음에 **줄 머리의 `//` 만** 지웠더니, 줄 끝에 달린 주석
       (`자재: {...},   // 🧱 증축 자재`)이 남아 **이모지 열둘을 거짓으로** 올렸다.
       그물이 거짓말하면 그물이 아니다 (CLAUDE.md 7-5).
    ⚠ `"http://..."` 같은 글 속의 `//` 는 지우면 안 되므로, 따옴표 안을 먼저
       비워 두고 그 자리에서만 `//` 를 찾는다."""
    글 = re.sub(r"/\*.*?\*/", lambda m: "\n" * m.group(0).count("\n"), 글, flags=re.S)
    새줄 = []
    for ㄹ in 글.split("\n"):
        가린 = re.sub(r"'[^']*'|\"[^\"]*\"", lambda m: " " * len(m.group(0)), ㄹ)
        i = 가린.find("//")
        새줄.append(ㄹ[:i] if i >= 0 else ㄹ)
    return "\n".join(새줄)

def 표(글, 이름):
    """`var <이름> = [` 부터 다음 `var ...정의 = [` 앞까지를 잘라 준다."""
    m = re.search(r"var\s+" + 이름 + r"\s*=\s*\[", 글)
    if not m: return ""
    뒤 = 글[m.end():]
    n = re.search(r"\nvar\s+\S*정의\s*=\s*\[", 뒤)
    return 뒤[:n.start()] if n else 뒤

깐정의 = 주석빼기(정의)
있는그림 = set(re.findall(r'^\s*"([^"]+)":', 그림글, re.M))

def 줄(머리): print("\n" + 머리); print("-" * 54)

print("=" * 54)
print("  풍년마을 — 지금 무엇이 되어 있나 (코드에서 센 것)")
print("=" * 54)

# ── 그림 ──────────────────────────────────────────────
줄("그림")
print("  모두 %d장" % len(있는그림))

빌림 = []
for m in re.finditer(r'id:"([^"]+)"[^}]*?아이콘:"([^"]+)"', 표(깐정의, "품목정의")):
    if m.group(2) != m.group(1): 빌림.append((m.group(1), m.group(2), "품목"))
for m in re.finditer(r'id:"([^"]+)"[^}]*?그림:"([^"]+)"', 표(깐정의, "건물정의")):
    if m.group(2) != m.group(1): 빌림.append((m.group(1), m.group(2), "건물"))

print("  남의 그림을 빌려 쓰는 것 — %d개" % len(빌림))
for i, 그, 갈래 in 빌림:
    print("    %-8s <- %-10s (%s)" % (i, 그, 갈래))

없는것 = sorted(set(k for k in re.findall(r'(?:아이콘|그림):"([^"]+)"', 깐정의)
                    if k not in 있는그림))
print("  그림 열쇠가 아예 없는 것 — %s" % (" · ".join(없는것) if 없는것 else "없다"))

# ── 가짓수 ────────────────────────────────────────────
줄("가짓수")
def 셈(이름): return len(re.findall(r'\{\s*id:"', 표(깐정의, 이름)))
print("  퀘스트 걸음 %2d" % 셈("퀘스트정의"))
print("  작물        %2d" % 셈("작물정의"))
print("  품목        %2d" % 셈("품목정의"))
print("  건물        %2d" % 셈("건물정의"))
print("  연구        %2d" % 셈("연구정의"))
print("  자재        %2d" % 셈("자재정의"))
print("  조리법      %2d" % len(re.findall(r'드는:\[', 깐정의)))
print("  손님        %2d" % len(re.findall(r'이름:"[^"]+",\s*얼굴:', 깐정의)))
print("  도움말      %2d" % len(re.findall(r'\{\s*머리:', 주석빼기(시작))))
print("  점검        %2d" % len(re.findall(r'잰다비?\(\s*"', 점검)))

# ── 함수 ──────────────────────────────────────────────
줄("함수")
이름들 = []
for f in sorted(os.listdir(os.path.join(여기, "조각"))):
    if f == "03b_그림.js" or not (f.endswith(".js") or f.endswith(".html")): continue
    이름들 += re.findall(r'function\s+([^\s(]+)\s*\(', 읽("조각/" + f))
목록 = 읽("조각/함수목록.txt")
적힌 = set(x.strip() for x in 목록.split("\n\n")[-1].split("\n") if x.strip())
있는 = set(이름들)
print("  조각에 %d개 · 함수목록.txt 에 %d개" % (len(있는), len(적힌)))
빠진 = sorted(있는 - 적힌); 군 = sorted(적힌 - 있는)
if 빠진: print("  ⚠ 목록에 안 적힌 것 — " + " · ".join(빠진))
if 군:   print("  ⚠ 목록에만 있는 것 — " + " · ".join(군))
if not 빠진 and not 군: print("  둘이 맞는다")

# ── 이모지 ────────────────────────────────────────────
줄("화면 글의 이모지 (주석은 뺀다)")
# ⚠⚠⚠ 2026-12-27에 구간을 넓혔다 — 전에는 ⏸(U+23F8) 과 ✕(U+2715) 를 놓쳤다.
#    U+2300~27BF 와 U+2B00~2BFF 가 "갖가지 기호" 자리다. 이모지와 기구 표시가
#    한데 섞여 있으니, 나온 것을 보고 어느 쪽인지 사람이 가린다.
패 = re.compile(u"[\U0001F300-\U0001FAFF\u23E0-\u23FF\u2600-\u27BF\u2B00-\u2BFF\u26A0\u2705\u2728\uFE0F]")
난것 = []
for 파 in ("조각/03_정의.js", "조각/04_상태.js", "조각/05_틱.js",
           "조각/06_농지.js", "조각/07_시작.js", "조각/02_뼈대.html"):
    깐 = 주석빼기(읽(파))
    깐 = re.sub(r"<!--.*?-->", lambda m: "\n" * m.group(0).count("\n"), 깐, flags=re.S)
    for n, ㄹ in enumerate(깐.split("\n"), 1):
        """⚠⚠⚠ 이스케이프로 적힌 이모지도 찾는다 (2026-12-26).
           `알림("\\u26A0 한 번 더…")` 처럼 적으면 소스에는 글자가 아니라 `\\u26A0` 이
           여섯 글자로 들어 있어, 글자만 찾는 그물에 **안 걸린다.**
           실제로 설정 창의 ⚠ 하나를 그렇게 놓쳤다. 그물이 거짓말하면 그물이 아니다."""
        푼줄 = re.sub(r"\\u([0-9A-Fa-f]{4})",
                    lambda m: chr(int(m.group(1), 16)), ㄹ)
        for c in 패.findall(푼줄):
            난것.append("%s:%d  %s" % (파.replace("조각/", ""), n, c))
print("  남은 것 — %s" % ("%d개" % len(난것) if 난것 else "없다"))
for x in 난것[:20]: print("    " + x)

print()
print("⚠ 이 수가 `기획.md` 와 다르면 **코드가 맞고 문서가 낡은 것이다.**")
print("   문서를 고치고, 그 자리에서 ⏸ 를 닫는다.")
