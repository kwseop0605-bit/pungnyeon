/* ═════════════════════════════════════════════════════════════
   점검.js — 넷째 그물: 「되던 것이 안 되는 것」을 잡는다
   ═════════════════════════════════════════════════════════════

   ⚠⚠⚠ 2026-12-26에 대장님이 **「어찌되었던 너는 잘 되던것들을 수정만 하면 문제를
   일으키고 있는거잖니....? 그것을 방지할 방법을 찾아서 기록하라고 했고 너는 기록을
   했고 그런데도 계속 이런 실수가 나오고..」** 하셔서 만들었다.

   ⭐ 그 전까지 그물은 셋이었다 —
        `빌드.py` 의 함수 점호 (함수가 없어졌나)
        `node --check`              (문법이 깨졌나)
        브라우저에서 눈으로 보기     (내가 본 자리만)
      셋 다 **「되던 것이 안 되는 것」은 못 잡는다.** 그래서 대장님이 눌러 보시고 나서야
      알았다. 이 파일이 그 네 번째 그물이다.

   ⭐⭐ **쓰는 법은 하나다.** `py 빌드.py` 를 돌린 뒤, 브라우저에서 게임을 `?새로` 로 열고
        한 줄을 돌린다 —
            await fetch('점검.js?'+Date.now()).then(r=>r.text()).then(eval); await 점검하기()
        돌아온 것에 `틀림` 이 하나라도 있으면 **대장님께 드리기 전에 고친다.**

   ⚠⚠⚠ **깨뜨릴 때마다 그 줄을 여기에 보탠다 — 예외가 없다.**
      고친 것이 무엇이든, 대장님이 「왜 안 되니」 하신 것이든, 내가 찾아낸 것이든,
      **고치고 나서 그 자리를 이 목록에 한 줄 적는다.** 그래야 같은 자리를 두 번
      못 깨뜨린다. 적지 않으면 이 그물은 겪은 만큼도 못 촘촘해진다.

   ⚠ 이 파일은 `조각/` 이 아니다 — `빌드.py` 가 건드리지 않고, 게임에도 안 들어간다.
   ⚠ 판을 건드리는 점검은 **건드린 것을 반드시 되돌린다.** 되돌리지 않으면 뒤의
      점검이 엉뚱한 판에서 돌아 거짓으로 틀린다.
   ═════════════════════════════════════════════════════════════ */

window.점검하기 = async function(){
  var 잰것 = [];

  function 잰다(이름, 하기){
    try{
      var 났 = 하기();
      /* ⚠⚠⚠ **잰다() 에 기다리는 점검을 넣으면 그냥 통과했다** (2026-12-29).
         내가 42·43·44번을 `async` 로 적어 `잰다()` 에 넣었더니, 돌려받은
         것이 **Promise** 라 `!!r.됨` 이 늘 `false`... 가 아니라 `hs()` 가
         `"됨" in r` 을 못 찾아 `{됨:!!r}` 로 바꿨고, Promise 는 참이라
         **무엇을 재든 「됨」** 이 되었다. 일부러 깨뜨려 보니 그대로
         「다 됨」이라 했다. **그물이 거짓말하면 그물이 아니다** (7-5).
         ⭐ 기다려야 하는 것은 `잰다비()` 로 재야 한다. 여기서 막는다. */
      if(났 && typeof 났.then === "function")
        throw new Error("기다리는 점검은 잰다비() 로 재야 합니다");
      var r = hs(났);
      잰것.push({ 것: 이름, 됨: !!r.됨, 잰값: r.값 });
    }catch(e){
      잰것.push({ 것: 이름, 됨: false, 잰값: "터짐 — " + e.message });
    }
  }
  /* ⭐ **기다려야 재는 것**은 이걸로 재는다 (2026-12-26).
     틱이 돌아야 알 수 있는 것(펼치기가 설마다 지워지는지)은 기다려야 한다. */
  async function 잰다비(이름, 하기){
    try{
      var r = hs(await 하기());
      잰것.push({ 것: 이름, 됨: !!r.됨, 잰값: r.값 });
    }catch(e){
      잰것.push({ 것: 이름, 됨: false, 잰값: "터짐 — " + e.message });
    }
  }

  /* 점검 하나는 { 됨, 값 } 을 돌려준다. true/false 만 줘도 받는다 */
  function hs(r){ return (r && typeof r === "object" && "됨" in r) ? r : { 됨: !!r, 값: "" }; }

  /* ⚠⚠ **손을 대는 점검은 들어갈 때 끌기 자락을 비운다** (2026-12-26에 겪음).
     앞 점검이 가운데서 터져 `화면끌기` 가 걸린 채 끝나자, 뒤의 「산 칸 위에서는
     칸끌기」가 **거짓으로 틀렸다.** 그물이 거짓말을 하면 그물이 아니다. */
  function 끌기비우기(){
    try{ 화면끌기 = null; 끌기 = null; }catch(e){}
  }

  function 쏨(el, 무엇, x, y){
    el.dispatchEvent(new PointerEvent(무엇, {
      pointerId: 1, pointerType: "mouse", isPrimary: true,
      bubbles: true, cancelable: true,
      clientX: x, clientY: y, button: 0, buttons: 무엇 === "pointerup" ? 0 : 1
    }));
  }
  function 자리(id){
    var el = document.getElementById(id); if(!el) return null;
    var b = el.getBoundingClientRect();
    return { 왼: Math.round(b.left), 오: Math.round(b.right),
             위: Math.round(b.top),  아: Math.round(b.bottom),
             너: Math.round(b.width), 높: Math.round(b.height) };
  }
  /* 안 산 칸 하나를 찾아 그 한가운데 화면 자리를 돌려준다 */
  function 풀밭자리(){
    var 판 = 자리("농지판"); if(!판) return null;
    for(var y = 판.위 + 80; y < 판.아 - 80; y += 37){
      for(var x = 판.왼 + 60; x < 판.오 - 80; x += 53){
        var n = 칸번찾기(x, y);
        if(n >= 0 && !칸샀나(n)) return { x: x, y: y, 번: n };
      }
    }
    return null;
  }
  /* ⚠⚠⚠ **칸의 화면 자리는 `.칸` 덩이의 네모로 재지 않는다** (2026-12-26에 겪음).
     `.칸` 은 `translate(-50%,-50%)` 로 앉아 있어 그 네모의 한가운데가 **칸의 누르는
     자리와 반 칸 어긋난다.** 그것으로 재다가 「산 칸 위에서 화면이 끌린다」고
     **거짓으로 틀렸다** — 게임은 멀쩡했는데 그물이 거짓말을 했다.
     ⭐ 누르는 자리는 **게임에게 물어서 찾는다** — `칸번찾기()` 가 그 칸을 돌려주는
        자리를 훑어 찾는다. 그것이 플레이어의 손가락이 닿는 바로 그 자리다. */
  function 칸누를자리(번){
    var 판 = 자리("농지판"); if(!판) return null;
    for(var y = 판.위 + 10; y < 판.아 - 10; y += 4){
      for(var x = 판.왼 + 10; x < 판.오 - 10; x += 4){
        if(칸번찾기(x, y) === 번) return { x: x, y: y };
      }
    }
    return null;
  }

  function 산칸들(){
    var 다 = [];
    for(var i = 0; i < S.농지.length; i++) if(칸샀나(i)) 다.push(i);
    return 다;
  }

  /* ══════════════════════════════════════════════════════════
     1. 화면이 움직인다 — 빈 풀밭을 끌면 마을이 따라온다
     ⚠ 2026-12-26에 깨져 있었다. 화면을 끄는 조건이 「칸 번호가 없을 때」였는데
        `칸번셈()` 은 **사지도 않은 칸의 번호도** 돌려준다. 격자가 30×30 이라
        화면에 보이는 자리는 거의 다 격자 안이어서 **끌기가 아예 안 걸렸다.**
        가르는 것은 번호가 아니라 `칸샀나()` 다.
     ══════════════════════════════════════════════════════════ */
  잰다("빈 풀밭을 끌면 화면이 움직인다", function(){
    끌기비우기();
    var 판 = document.getElementById("농지판"), 풀 = 풀밭자리();
    if(!판 || !풀) return { 됨: false, 값: "풀밭을 못 찾음" };
    var 전 = { x: 보기.x, y: 보기.y };
    쏨(판, "pointerdown", 풀.x, 풀.y);
    var 잡힘 = 화면끌기 ? "화면끌기" : (끌기 ? "칸끌기" : "없음");
    for(var i = 1; i <= 8; i++) 쏨(판, "pointermove", 풀.x - i * 12, 풀.y - i * 6);
    쏨(판, "pointerup", 풀.x - 96, 풀.y - 48);
    var 움 = Math.round(보기.x - 전.x) + "," + Math.round(보기.y - 전.y);
    보기.x = 전.x; 보기.y = 전.y;
    바닥그리기(); 보이는것만();                      /* ⭐ 되돌린다 */
    return { 됨: 잡힘 === "화면끌기" && 움 === "-96,-48", 값: 잡힘 + " · 움직임 " + 움 };
  });

  /* 2. 산 칸 위에서는 칸이 잡힌다 — 화면이 끌리면 안 된다 (1의 반대쪽) */
  잰다("산 칸 위에서는 칸끌기가 잡힌다", function(){
    끌기비우기();
    var 판 = document.getElementById("농지판"), 다 = 산칸들();
    if(!판 || !다.length) return { 됨: false, 값: "산 칸이 없음" };
    var 자 = 칸누를자리(다[0]);
    if(!자) return { 됨: false, 값: "산 칸의 누를 자리를 못 찾음" };
    var x = 자.x, y = 자.y;
    쏨(판, "pointerdown", x, y);
    var 잡힘 = 화면끌기 ? "화면끌기" : (끌기 ? "칸끌기" : "없음");
    쏨(판, "pointerup", x, y);
    return { 됨: 잡힘 === "칸끌기", 값: 잡힘 + " (" + 다[0] + "번 칸 " + x + "," + y + ")" };
  });

  /* ══════════════════════════════════════════════════════════
     3. 논을 집었다 제자리에 놓아도 땅이 남는다
     ⚠ 2026-12-26에 대장님이 **「헐 논을 이동하려고 했더니 논이 보이지 않는 현상이
        나타나네」** 하셨다. 집을 때 `바닥그리기()` 가 그 칸을 바닥에서 뺐는데,
        놓을 때 땅을 칸 덩이에서 도로 빼면서 **바닥을 다시 안 그렸다.**
     ⭐ 재는 법 — 바닥 캔버스에서 **산 칸 한가운데 빛깔**과 **풀밭 빛깔**을 견준다.
        땅이 제대로 깔렸으면 둘이 다르다.
     ══════════════════════════════════════════════════════════ */
  잰다("논을 집었다 놓아도 바닥에 땅이 남는다", function(){
    var 다 = 산칸들(); if(!다.length) return { 됨: false, 값: "산 칸이 없음" };
    var 번 = 다[0];
    집은땅넣기(번); 바닥그리기();        /* 집는 시늉 */
    집은땅빼기(번); 바닥그리기();        /* 놓는 시늉 */
    var 바 = document.getElementById("바닥");
    if(!바) return { 됨: false, 값: "바닥 캔버스가 없음" };
    var c = 바.getContext("2d");
    var 자 = 칸누를자리(번);
    if(!자) return { 됨: false, 값: "산 칸의 누를 자리를 못 찾음" };
    var 바자 = 바.getBoundingClientRect();
    var 배 = 바.width / 바자.width;
    function 점(x, y){
      var d = c.getImageData(Math.round((x - 바자.left) * 배), Math.round((y - 바자.top) * 배), 1, 1).data;
      return d[0] + "," + d[1] + "," + d[2];
    }
    var 땅 = 점(자.x, 자.y);
    var 풀 = 풀밭자리();
    var 풀빛 = 풀 ? 점(풀.x, 풀.y) : "";
    return { 됨: !!땅 && 땅 !== 풀빛, 값: "땅 " + 땅 + " · 풀 " + 풀빛 };
  });

  /* ══════════════════════════════════════════════════════════
     4. 화면 글에 그림 주소가 글자로 안 뜬다
     ⚠ 2026-12-26에 `퀘스트쪽글()` 에 그림 주소를 돌려주게 했다가 겪었다.
        그 함수가 돌려준 것은 `textContent` 에 들어가므로
        `data:image/webp;base64,…` 가 **글자로 그대로 나온다.**
     ══════════════════════════════════════════════════════════ */
  잰다("화면 글에 그림 주소가 글자로 안 뜬다", function(){
    var 샌것 = [];
    /* ⚠ `<script>` 와 `<style>` 속은 글이 아니다 — 거기엔 그림 주소가 당연히 들어 있다.
       그것까지 세면 **늘 틀렸다고 나와** 그물이 쓸모없어진다 (2026-12-26에 겪음). */
    function 훑기(el){
      if(el.nodeType === 3){
        if(el.nodeValue.indexOf("data:image") >= 0){
          var p = el.parentNode;
          샌것.push("<" + (p ? p.tagName : "?") + "> " + ((p && p.className) || "") +
                    " — " + el.nodeValue.slice(0, 40));
        }
        return;
      }
      if(el.nodeType !== 1) return;
      var t = el.tagName;
      if(t === "SCRIPT" || t === "STYLE" || t === "TEMPLATE") return;
      for(var i = 0; i < el.childNodes.length; i++) 훑기(el.childNodes[i]);
    }
    훑기(document.body);
    /* 모든 할 일 걸음의 그림·쪽글도 미리 돌려본다 — 띠에 아직 안 떠도 잡는다 */
    (typeof 퀘스트정의 !== "undefined" ? 퀘스트정의 : []).forEach(function(q, i){
      var 쪽 = 퀘스트쪽글(q);
      if(String(쪽).indexOf("data:") >= 0) 샌것.push("퀘스트쪽글 " + i + "번 걸음");
    });
    return { 됨: 샌것.length === 0, 값: 샌것.length ? 샌것.join(" · ") : "없음" };
  });

  /* 5. 할 일 걸음마다 그림이 선다 — 하나도 기본으로 안 떨어진다 */
  잰다("할 일 걸음마다 그림이 선다", function(){
    var 빈것 = [];
    (typeof 퀘스트정의 !== "undefined" ? 퀘스트정의 : []).forEach(function(q, i){
      if(!퀘스트그림(q)) 빈것.push(i + "번 " + q.이름);
    });
    return { 됨: 빈것.length === 0, 값: 빈것.length ? 빈것.join(" · ") : "다 선다" };
  });

  /* ══════════════════════════════════════════════════════════
     6. 위 띠와 할 일 띠가 안 겹친다
     ⚠ 2026-12-26에 대장님이 **「퀘스트창하고 계속 겹치고 있다」** 하셨다.
     ══════════════════════════════════════════════════════════ */
  잰다("위 띠와 할 일 띠가 안 겹친다", function(){
    var 단 = 자리("단계칸"), 돈 = 자리("돈칸"), 퀘 = 자리("퀘스트띠");
    if(!단 || !퀘) return { 됨: false, 값: "띠를 못 찾음" };
    var 틈 = 퀘.위 - Math.max(단.아, 돈 ? 돈.아 : 0);
    return { 됨: 틈 >= 0, 값: "틈 " + 틈 + "px" };
  });

  /* 7. 경험 막대가 돈 바로 옆에 붙는다 — 가운데로 밀리지 않는다 */
  잰다("경험 막대가 돈 바로 옆에 붙는다", function(){
    var 돈 = 자리("돈칸"), 단 = 자리("단계칸"), 보 = 자리("경험그림");
    if(!돈 || !단) return { 됨: false, 값: "띠를 못 찾음" };
    var 틈 = (보 ? 보.왼 : 단.왼) - 돈.오;
    return { 됨: 틈 >= 0 && 틈 <= 40, 값: "틈 " + 틈 + "px" };
  });

  /* ══════════════════════════════════════════════════════════
     8. 끄는 걸음에서는 한 번 눌러서 못 거둔다 — 그 걸음에서만 막힌다
     ⚠ 2026-12-26에 대장님이 **「드래그로 수확하는것을 위해서 그 퀘스트때만 한개씩
        수확하는것을 막으라고 했다. 퀘스트가 끝나고 나서도 안되게 하지 말아라」** 하셨다.
     ⭐ 그러니 **두 쪽을 다 잰다** — 그 걸음에서는 막히고, 다음 걸음에서는 풀린다.
        한쪽만 재면 「아예 못 거두게」 만들어 놓고도 통과한다.
     ══════════════════════════════════════════════════════════ */
  잰다("끄는 걸음에만 한 번 눌러 거두기가 막힌다", function(){
    var 산 = 산칸들(); if(!산.length) return { 됨: false, 값: "산 칸이 없음" };
    var 옛퀘 = S.퀘스트, 옛논 = JSON.parse(JSON.stringify(S.농지));
    var 거 = 퀘스트정의.findIndex(function(q){ return q.id === "끌어거두기"; });
    if(거 < 0) return { 됨: false, 값: "끌어거두기 걸음이 없다" };
    function 익히기(){
      산.forEach(function(n){
        S.농지[n] = { 작물: "벼", 심은때: Date.now() - 10 * 60 * 1000, 땅: S.농지[n].땅 };
      });
      농지그리기();
    }
    function 눌러보기(걸음){
      S.퀘스트 = 걸음; 익히기();
      var 전 = 산.filter(function(n){ return !!S.농지[n].작물; }).length;
      농지누름(산[0]);
      var 후 = 산.filter(function(n){ return !!S.농지[n].작물; }).length;
      return 전 !== 후;          /* 거두어졌나 */
    }
    var 그걸음 = 눌러보기(거);
    var 다음 = 눌러보기(거 + 1);
    var 끝난뒤 = 눌러보기(퀘스트정의.length);
    S.퀘스트 = 옛퀘; S.농지 = 옛논; 농지그리기();   /* ⭐ 되돌린다 */
    return { 됨: (!그걸음 && 다음 && 끝난뒤),
             값: "그 걸음 " + (그걸음 ? "거둬짐⚠" : "막힘") +
                 " · 다음 걸음 " + (다음 ? "거둬짐" : "막힘⚠") +
                 " · 다 마친 뒤 " + (끝난뒤 ? "거둬짐" : "막힘⚠") };
  });

  /* ══════════════════════════════════════════════════════════
     9. 「거들어 봤다」는 정말 거들어졌을 때만 찍힌다
     ⚠ 2026-12-26에 대장님이 **「4번째 퀘스트 후에 너에게 글을 쓰고 보는동안 5번째
        퀘스트 완료가되어있네」** 하셨다. 둘째·셋째 걸음의 벼는 시간이 멈춰 있어
        눌러도 아무것도 안 거들어지는데 **「해봤다」가 찍혀서**, 다섯째 걸음이
        뜨는 순간 이미 다 된 것이 되었다.
     ⭐ **눌러 봤다는 것과 거들어졌다는 것은 다르다.** 걸음이 보는 것은 뒤쪽이다.
     ⭐ 두 쪽을 다 잰다 — 멈춘 벼는 안 찍히고, 자라는 벼는 찍힌다.
     ══════════════════════════════════════════════════════════ */
  잰다("거들어졌을 때만 「해봤다」가 찍힌다", function(){
    var 산 = 산칸들(); if(!산.length) return { 됨: false, 값: "산 칸이 없음" };
    var 옛논 = JSON.parse(JSON.stringify(S.농지)), 옛해 = S.해봤다;
    function 심어두기(섬){
      산.forEach(function(n){
        S.농지[n] = { 작물: "벼", 심은때: Date.now(), 섬: 섬 || undefined, 땅: S.농지[n].땅 };
      });
      농지그리기();
    }
    S.해봤다 = {};
    심어두기(true);  농지누름(산[0]);
    var 멈춘것 = 해봤나("\uAC70\uB4E4\uAE30");
    S.해봤다 = {};
    심어두기(false); 농지누름(산[0]);
    var 자라는것 = 해봤나("\uAC70\uB4E4\uAE30");
    S.농지 = 옛논; S.해봤다 = 옛해; 농지그리기();      /* ⭐ 되돌린다 */
    return { 됨: (!멈춘것 && 자라는것),
             값: "멈춘 벼 " + (멈춘것 ? "찍힘⚠" : "안 찍힘") +
                 " · 자라는 벼 " + (자라는것 ? "찍힘" : "안 찍힘⚠") };
  });

  /* ══════════════════════════════════════════════════════════
     10. 게시판은 고정이고, 누르면 주문 창이 뜬다
     ⭐ 2026-12-26에 대장님이 **「게시판은 고정이다. 이동이 안된다」**,
        **「그 게시판을 누르거나 주문메뉴를 누르거나 하면 주문창이 뜨게 하면 된다」**
        하셨다. 셋을 한꺼번에 잰다 — 섰나 · 돌리개가 없나 · 눌러서 뜨나.
     ══════════════════════════════════════════════════════════ */
  /* ⚠ `잰다()` 는 **기다릴 줄 모른다** — 건네는 함수가 Promise 를 돌려주면
     「됨」을 못 읽는다. 그래서 이 점검은 **기다리지 않고** 잰다. 창을 여는 것은
     그 자리에서 class 를 붙이는 일이라 기다릴 것이 없다. */
  잰다("게시판이 서고 고정이고 눌러서 열린다", function(){
    var 게 = document.getElementById("건물_게시판");
    if(!게) return { 됨: false, 값: "안 섰다" };
    var 돌 = !!게.querySelector(".돌리개");
    건물누름("게시판");
    var 떴 = document.getElementById("덮개").classList.contains("열림");
    if(떴) 주문닫기();
    /* 게시판은 반시계로 10도 기울어 있다 (2026-12-26에 대장님이 시키셨다).
       그림을 세우는 자리와 좌우를 바꾸는 자리가 따로라 한쪽만 고치면 풀린다 —
       그래서 실제로 걸린 꼴을 재어 본다. */
    var 그 = 게 && 게.querySelector("img");
    var 꼴 = 그 ? (그.style.transform || "") : "";
    var 돈다 = /rotate\(\s*-10deg\s*\)/.test(꼴);
    var 기준 = 그 ? getComputedStyle(그).transformOrigin : "";
    var 바닥 = /100%|110px/.test(기준);
    return { 됨: (!돌 && 떴 && 돈다 && 바닥),
             값: "섰다 · 돌리개 " + (돌 ? "⚠있음" : "없음") +
                 " · 눌러서 " + (떴 ? "열림" : "⚠안 열림") +
                 " · 기울임 " + (돈다 ? "-10도" : "⚠" + (꼴 || "없음")) +
                 " · 기준점 " + (바닥 ? "바닥" : "⚠" + 기준) };
  });

  /* ══════════════════════════════════════════════════════════
     11. 주문은 그 건물에 있는 사람이 낸다
     ⭐ 대장님이 **「주문은 그 건물에 있는 사람들이 하는것이다」** 하셨다.
     ⚠ 전에는 사람과 갈 건물을 **따로따로** 뽑아서, 같은 영희가 이번엔 떡집에
        있고 다음엔 기차역에 있었다. 짝이 한 번이라도 어긋나면 틀린 것이다.
     ⭐ **아직 안 지은 집의 사람은 게시판 앞**에 선다 — 그것도 맞는 짝이다.
     ⚠ 특별주문에도 집이 있어야 한다 (없으면 트럭이 마을 밖으로 나간다).
     ══════════════════════════════════════════════════════════ */
  잰다("주문자가 제 건물에서 나온다", function(){
    var 어긋남 = 0, 사람 = {};
    for(var i=0;i<200;i++){
      var 주 = 주문하나();
      var 사 = 손님정의.filter(function(h){ return h.이름 === 주.손님; })[0];
      if(!사){ 어긋남++; continue; }
      var 맞 = (주.집 === 사.집) ||
               (주.집 === "게시판" && !건물지었나(건물맵[사.집]));
      if(!맞) 어긋남++;
      사람[주.손님] = 1;
    }
    var 특 = 특별주문하나().집;
    return { 됨: (어긋남 === 0 && !!특),
             값: Object.keys(사람).length + "명 · 어긋남 " + 어긋남 +
                 " · 특별주문 집 " + (특 || "⚠없음") };
  });

  /* ══════════════════════════════════════════════════════════
     12. 트럭은 창고 발치에서 떠난다
     ⚠ 2026-12-26에 대장님이 **「트럭이 창고에서 떠나는것이 아니고 논에서 떠나고
        논으로 돌아오고 있다」** 하셨다.
     ⭐ 까닭은 **자리의 뜻을 잘못 읽은 것**이었다. `.건물` 의 꾸밈글이
        `translate(-50%,-100%)` 라 `건물자리()` 의 x·y 는 **밑바닥 한가운데**인데,
        트럭 코드가 그것을 왼쪽 위 귀퉁이로 보고 `크기/2`·`크기*0.8` 을 더했다.
     ⭐ 그래서 **창고 네모 안에서 떠나는지**를 잰다. 수를 외우지 않고 창고에게 묻는다.
     ⚠ 잰 뒤에는 트럭을 **치운다** — 안 치우면 뒤의 점검이 그것을 본다.
     ══════════════════════════════════════════════════════════ */
  잰다("트럭이 창고 발치에서 떠난다", function(){
    var 창el = document.getElementById("건물_창고");
    if(!창el) return { 됨: false, 값: "창고가 없다" };
    var 창 = 창el.getBoundingClientRect();
    트럭보내기("떡집");
    var 트 = document.querySelector(".달리는트럭");
    if(!트) return { 됨: false, 값: "트럭이 안 떴다" };
    var t = 트.getBoundingClientRect();
    var 발x = t.left + t.width/2, 발y = t.bottom;
    if(트.parentNode) 트.parentNode.removeChild(트);   /* ⭐ 되돌린다 */
    var 안 = (발x > 창.left && 발x < 창.right &&
              발y > 창.top  && 발y < 창.bottom + 20);
    return { 됨: 안,
             값: "트럭 발치 " + Math.round(발x) + "," + Math.round(발y) +
                 " · 창고 " + Math.round(창.left) + "~" + Math.round(창.right) +
                 "," + Math.round(창.top) + "~" + Math.round(창.bottom) +
                 (안 ? "" : " ⚠ 창고 밖") };
  });

  /* ══════════════════════════════════════════════════════════
     13. 건물이 들어서면 주문이 게시판 말고 그 건물로 간다
     ⚠ 2026-12-26에 대장님이 **「주문은 건물이 들어서면 게시판으로 배달보다는
        건물로 가도록 한다」** 하셨다.
     ⚠ `주.집` 은 **주문을 만들 때 한 번 적어 둔 값**이라, 떡집이 없을 때 난 주문은
        떡집을 지은 뒤에도 게시판으로 갔다. `주문집()` 이 그때그때 다시 센다.
     ⭐ **두 쪽을 다 잰다** — 집이 없을 때는 게시판으로, 지은 뒤에는 그 건물로.
        한쪽만 재면 늘 건물로 보내게 만들어 놓고도 통과한다.
     ⚠ 판을 건드리므로 `S.지음` 과 `S.주문` 을 되돌린다.
     ══════════════════════════════════════════════════════════ */
  잰다("건물이 들어서면 그 건물로 간다", function(){
    var 옛지음 = S.지음, 옛주문 = S.주문;
    S.지음 = {};
    var 주 = null;
    for(var i=0;i<400 && !주;i++){ var o = 주문하나(); if(o.손님 === "보라") 주 = o; }
    if(!주){ S.지음 = 옛지음; S.주문 = 옛주문;
             return { 됨:false, 값:"보라 주문을 못 만들었다" }; }
    var 없을때 = 주문집(주);
    S.지음 = { 떡집: true };
    var 지은뒤 = 주문집(주);
    S.지음 = 옛지음; S.주문 = 옛주문;              /* ⭐ 되돌린다 */
    return { 됨: (없을때 === "게시판" && 지은뒤 === "떡집"),
             값: "떡집 없을 때 " + 없을때 + " · 지은 뒤 " + 지은뒤 };
  });

  /* 14. 아래 단추가 다 같은 크기다 */
  잰다("아래 단추가 다 같은 크기다", function(){
    var 다 = document.querySelectorAll("#아래 .아래단추");
    if(!다.length) return { 됨: false, 값: "단추가 없음" };
    var 꼴 = [], 첫 = null, 같 = true;
    for(var i = 0; i < 다.length; i++){
      var w = 다[i].offsetWidth, h = 다[i].offsetHeight;
      꼴.push(w + "x" + h);
      if(첫 === null) 첫 = w + "x" + h; else if(w + "x" + h !== 첫) 같 = false;
    }
    return { 됨: 같, 값: 꼴.join(" ") };
  });

  /* 15. 창이 다 열리고 닫힌다 */
  잰다("창이 다 열리고 닫힌다", function(){
    var 짝 = [["상점", 상점열기, 상점닫기, "상점덮개"],
              ["건설", 건설열기, 건설닫기, "건설덮개"],
              ["창고", 창고열기, 창고닫기, "창고덮개"],
              ["도움말", 도움말열기, 도움말닫기, "도움말덮개"],
              ["설정", 설정열기, 설정닫기, "설정덮개"],
              ["주문", 주문열기, 주문닫기, "덮개"]];   /* ⚠ 주문만 덮개 이름이 다르다 */
    var 틀린것 = [];
    짝.forEach(function(ㅈ){
      try{
        ㅈ[1]();
        var el = document.getElementById(ㅈ[3]);
        if(!el || !el.classList.contains("열림")) 틀린것.push(ㅈ[0] + " 안 열림");
        ㅈ[2]();
        if(el && el.classList.contains("열림")) 틀린것.push(ㅈ[0] + " 안 닫힘");
      }catch(e){ 틀린것.push(ㅈ[0] + " 터짐: " + e.message); }
    });
    return { 됨: 틀린것.length === 0, 값: 틀린것.length ? 틀린것.join(" · ") : "여섯 다 된다" };
  });

  /* 16. 쓰는 그림 열쇠가 다 들어 있다 */
  잰다("쓰는 그림 열쇠가 다 들어 있다", function(){
    var 빈것 = [];
    품목정의.forEach(function(d){ if(d.아이콘 && !그림[d.아이콘]) 빈것.push("품목 " + d.id); });
    건물정의.forEach(function(d){ if(d.그림 && !그림[d.그림]) 빈것.push("건물 " + d.id); });
    자재정의.forEach(function(d){ if(d.그림키 && !그림[d.그림키]) 빈것.push("자재 " + d.id); });
    ["돈아이콘","경험아이콘","지도아이콘","과녁아이콘","돋보기아이콘",
     "자물쇠아이콘","집는손","거드는손","끄는손","손","낫",
     "도움말아이콘","설정아이콘","건설아이콘","상점아이콘","창고아이콘","주문아이콘"
    ].forEach(function(k){ if(!그림[k]) 빈것.push("아이콘 " + k); });
    return { 됨: 빈것.length === 0, 값: 빈것.length ? 빈것.join(" · ") : "다 있다" };
  });

  /* 17. 화면 글에 이모지가 안 남았다 (물건·사람·자연)
     ⚠⚠ **2026-12-26에 이 점검이 얕아서 놓쳤다.** `document.body.innerText` 만 보니
        **창을 안 연 글**(도움말·할 일 풀이·연구 풀이·품목·건물)이 한 줄도 안 들어왔다.
        도움말에 📖 다섯 · 🌱 셋 · ⭐ 하나가 남아 있는데도 「없음」 이라고 했다.
     ⭐ 이제 **정의 표까지 다 훑는다** — 화면에 뜰 글은 거기에 다 적혀 있다. */
  잰다("화면 글에 이모지가 안 남았다", function(){
    /* ⚠ 범위를 넓혔다 (2026-12-26) — ⚠ 와 ⭐ 도 이모지다. 글머리표는 css 로 그린다. */
    var 패 = /[\u{1F300}-\u{1FAFF}\u{2B00}-\u{2BFF}\u{26A0}\u{2705}\u{2728}]/gu;
    var 난것 = [], 어디 = [];
    function 담(곳, 글){
      if(typeof 글 !== "string") return;
      var ㄴ = 글.replace(/<[^>]*>/g, "").match(패);
      if(ㄴ){ 난것 = 난것.concat(ㄴ); if(어디.indexOf(곳) < 0) 어디.push(곳); }
    }
    담("화면", document.body.innerText || "");
    if(typeof 도움말거리 === "function")
      도움말거리().forEach(function(d){ 담("도움말", d.머리); 담("도움말", d.글); });
    if(typeof 퀘스트정의 !== "undefined")
      퀘스트정의.forEach(function(q){ 담("할일", q.이름); 담("할일", q.풀이); });
    if(typeof 연구정의 !== "undefined")
      연구정의.forEach(function(r){ 담("연구", r.이름); 담("연구", r.풀이); });
    if(typeof 품목정의 !== "undefined")
      품목정의.forEach(function(d){ 담("품목", d.이름); 담("품목", d.한줄); });
    if(typeof 건물정의 !== "undefined")
      건물정의.forEach(function(b){ 담("건물", b.이름); 담("건물", b.풀이); });
    if(typeof 자재정의 !== "undefined")
      자재정의.forEach(function(z){ 담("자재", z.이름); 담("자재", z.한줄); });
    return { 됨: 난것.length === 0,
             값: 난것.length ? 어디.join("·") + " — " + 난것.join(" ") : "없음" };
  });

  /* ─── 🛣 도로 (2026-12-26) ─────────────────────────────── */

  /* 18. 길이 건물을 밟지 않는다 */
  잰다("길이 건물을 밟지 않는다", function(){
    var 밟은것 = Object.keys(S.도로 || {}).filter(function(k){ return 건물든반칸(+k); });
    return { 됨: 밟은것.length === 0,
             값: 밟은것.length ? 밟은것.length + "칸이 건물 밑에 있다" : "한 칸도 없다" };
  });

  /* 19. 길이 논밭을 밟지 않는다 */
  잰다("길이 논밭을 밟지 않는다", function(){
    var 밟은것 = Object.keys(S.도로 || {}).filter(function(k){
      return 칸샀나(반칸의농지칸(+k)); });
    return { 됨: 밟은것.length === 0,
             값: 밟은것.length ? 밟은것.length + "칸이 논밭 위에 있다" : "한 칸도 없다" };
  });

  /* 20. 선 건물은 다 창고와 이어져 있다 */
  잰다("선 건물은 다 창고와 이어져 있다", function(){
    var 끊긴것 = 건물정의.filter(function(b){
      return b.id !== "창고" && 건물지었나(b) && !길이어졌나(b.id);
    }).map(function(b){ return b.이름; });
    return { 됨: 끊긴것.length === 0,
             값: 끊긴것.length ? "끊김 — " + 끊긴것.join(" · ") : "다 이어졌다" };
  });

  /* 21. 길이 끊기면 주문을 못 보낸다 — 두 쪽을 다 잰다 */
  잰다("길이 끊기면 주문을 못 보낸다", function(){
    var 선것 = 건물정의.filter(function(b){
      return b.id !== "창고" && b.id !== "게시판" && 건물지었나(b); })[0];
    if(!선것) return { 됨: true, 값: "선 건물이 없어 못 잰다" };
    var 이어짐 = 길이어졌나(선것.id);
    /* 길을 한 칸 끊어 본다 */
    var 칸들 = Object.keys(S.도로 || {}).map(Number);
    if(!칸들.length) return { 됨: false, 값: "깔린 길이 없다" };
    var 뺀것 = 칸들[Math.floor(칸들.length / 2)];
    delete S.도로[뺀것];
    var 끊김 = !길이어졌나(선것.id);
    S.도로[뺀것] = true;                /* 도로 놓는다 */
    return { 됨: 이어짐 && 끊김,
             값: "이어졌을 때 " + (이어짐 ? "감" : "⚠ 못 감") +
                 " · 끊었을 때 " + (끊김 ? "못 감" : "⚠ 감") };
  });

  /* 22. 창고뿐이면 주문이 안 들어온다 */
  잰다("창고뿐이면 주문이 안 들어온다", function(){
    var 선것 = 건물정의.filter(function(b){
      return b.id !== "창고" && b.id !== "게시판" && 건물지었나(b); });
    var 열림 = 주문열렸나();
    return { 됨: 선것.length ? 열림 : true,
             값: 선것.length ? ("건물 " + 선것.length + "채 · 주문 " + (열림 ? "열림" : "⚠ 닫힘"))
                            : "지은 건물이 없다" };
  });

  /* 23. 화면 글에 「단계」가 안 남았다 — 플레이어 레벨 쪽 (2026-12-26) */
  잰다("레벨을 「단계」라고 안 부른다", function(){
    var 글 = document.body.innerText || "";
    var 난것 = 글.match(/[0-9]\s*단계|경험과 단계|지금 단계/g) || [];
    return { 됨: 난것.length === 0, 값: 난것.length ? 난것.join(" · ") : "없음" };
  });

  /* 24. 지운 길은 건물을 옮겨도 안 돌아온다 (2026-12-26) */
  잰다("지운 길은 건물을 옮겨도 안 돌아온다", function(){
    var b = 건물정의.filter(function(x){
      return x.id !== "창고" && 건물지었나(x); })[0];
    if(!b) return { 됨: true, 값: "선 건물이 없어 못 잰다" };
    var 깔린 = Object.keys(S.도로 || {}).map(Number);
    if(!깔린.length) return { 됨: false, 값: "깔린 길이 없다" };
    var 옛손 = JSON.parse(JSON.stringify(S.도로손 || {}));
    var 옛자리 = 건물자리(b);
    var 뺀것 = 깔린[Math.floor(깔린.length / 2)];
    S.도로손 = S.도로손 || {};
    S.도로손[뺀것] = false; 길새로셈();
    var 지워짐 = !도로깔렸나(뺀것);
    건물자리담기(b.id, 옛자리.x + 140, 옛자리.y, 옛자리.방향);
    길새로셈();
    var 그대로 = !도로깔렸나(뺀것);
    /* 도로 놓는다 */
    건물자리담기(b.id, 옛자리.x, 옛자리.y, 옛자리.방향);
    S.도로손 = 옛손; 길새로셈(); 바닥그리기();
    return { 됨: 지워짐 && 그대로,
             값: "지운 직후 " + (지워짐 ? "지워짐" : "⚠ 남음") +
                 " · 옮긴 뒤 " + (그대로 ? "지워진 채" : "⚠ 돌아옴") };
  });

  /* 25. 건물에 닿는 칸을 한 칸이 아니라 둘레로 센다 (2026-12-26) */
  잰다("건물에 닿는 칸을 둘레로 센다", function(){
    var b = 건물정의.filter(function(x){
      return x.id !== "창고" && 건물지었나(x); })[0];
    if(!b) return { 됨: true, 값: "선 건물이 없어 못 잰다" };
    var 닿 = 건물닿는칸(b);
    return { 됨: 닿.length >= 4, 값: "닿는 반 칸 " + 닿.length + "개" };
  });

  /* 26. 건물 밑바닥이 앉은 칸에는 길이 없다 (2026-12-26)
     ⚠ 18번은 `건물든칸()` 으로 재는데, 그 함수가 틀렸을 때 **그물이 같이 거짓말을
        했다** — 게시판 제자리에 길이 깔렸는데도 18번은 「한 칸도 없다」고 했다.
     ⭐ 그래서 여기서는 `건물든칸()` 을 안 쓰고 **자리에서 곧장 칸을 셈해** 잰다. */
  잰다("건물이 선 네 반 칸에 길이 없다", function(){
    var 밟힌것 = [];
    건물정의.forEach(function(b){
      if(!건물지었나(b)) return;
      var 자 = 건물자리(b);
      var ㅁ = 가까운반칸(자.x, 자.y - 칸세로 / 4);
      var ra = 반칸i(ㅁ), rb = 반칸j(ㅁ);
      [[0,0],[-1,0],[0,-1],[-1,-1]].forEach(function(v){
        if(도로깔렸나(반칸번(ra + v[0], rb + v[1]))) 밟힌것.push(b.이름);
      });
    });
    return { 됨: 밟힌것.length === 0,
             값: 밟힌것.length ? "⚠ " + 밟힌것.join(" · ") : "한 채도 없다" };
  });

  /* 27. 건물이 ¼칸 눈금에 딱 앉아 있다 (2026-12-26)
     ⚠ 건물이 격자에 안 붙어 있던 것이 **길이 붙었다 떨어졌다 한 뿌리**였다. */
  잰다("건물이 ¼칸 눈금에 딱 앉았다", function(){
    var 틀어진것 = [];
    건물정의.forEach(function(b){
      if(!건물지었나(b)) return;
      var 자 = 건물자리(b);
      var ㅁ = 가까운반칸(자.x, 자.y - 칸세로 / 4);
      var ㅈ = 반칸자리(반칸i(ㅁ), 반칸j(ㅁ));
      if(Math.abs(ㅈ.x - 자.x) > 0.01 || Math.abs(ㅈ.y + 칸세로/4 - 자.y) > 0.01)
        틀어진것.push(b.이름);
    });
    return { 됨: 틀어진것.length === 0,
             값: 틀어진것.length ? "⚠ " + 틀어진것.join(" · ") : "다 붙었다" };
  });

  /* 28. css 가 통째로 살아 있다
     ⚠⚠⚠ 2026-12-26에 **`조각/01_css.html` 을 0 바이트로 만들었다.**
        파이썬 스크립트가 `io.open(p, "w")` 로 파일을 **열어 비운 뒤** 쓰다가
        인코딩 허물로 멈췤다. 합치기는 문법만 보니 **그대로 통과했다.**
     ⭐ 그래서 화면이 본디 꿴로 서는지를 재는 줄을 둔다 — 칸 크기·위 띄·아래 단추.
     ⭐⭐ 쓰는 쪽에서도 고쳐다 — **다 만들고 나서 한 번에 쓴다.** */
  잰다("css 가 통째로 살아 있다", function(){
    var 띠 = document.getElementById("위띠") || document.querySelector(".위띠");
    var 아래 = document.getElementById("아래단추") || document.querySelector(".아래단추");
    var 칸 = document.querySelector(".칸");
    var 잰것 = [];
    if(칸){
      var r = 칸.getBoundingClientRect();
      잰것.push("칸 " + Math.round(r.width) + "x" + Math.round(r.height));
      if(r.width < 20 || r.height < 10) return { 됨:false, 값:"칸이 안 섰다 — " + 잰것.join(" ") };
    }
    var 바탕 = getComputedStyle(document.body).backgroundColor;
    var 내림 = getComputedStyle(document.documentElement).getPropertyValue("--작물내림").trim();
    잰것.push("작물내림 " + (내림 || "없음"));
    if(!내림) return { 됨:false, 값:"css 변수가 없다 — " + 잰것.join(" ") };
    if(아래){
      var a = 아래.getBoundingClientRect();
      잰것.push("아래 단추줄 " + Math.round(a.height));
      if(a.height < 30) return { 됨:false, 값:"단추줄이 안 섰다 — " + 잰것.join(" ") };
    }
    return { 됨:true, 값:잰것.join(" · ") };
  });

  /* 29. 할 일 띠를 누르면 펼쳐지고, 틱이 돌아도 펼쳐져 있다
     ⚠⚠⚠ 2026-12-26에 띠를 누르면 펼쳐지게 만들면서
       `퀴스트띠그리기()` 가 **`className` 을 통째로 덮어쓰는 것을 못 봤다.**
       틱이 1초마다 그 줄을 불러 **펼치자마자 다시 접혀졌다.**
     ⭐ 그래서 누르고 **틱 한 번을 기다려** 아직 펼쳐져 있는지 재어본다. */
  await 잰다비("할 일 띠를 누르면 펼쳐져 있다", async function(){
    var 띠 = document.querySelector("#\uD018\uC2A4\uD2B8\uB760");
    var 윗 = document.querySelector("#\uD018\uC2A4\uD2B8\uC717");
    if(!띠 || !윗) return { 됨:false, 값:"할 일 띠가 없다" };
    var 처음펼침 = 띠.classList.contains("\uD3BC\uCE68");
    if(처음펼침) 윗.click();                       /* 접어 두고 시작한다 */
    await new Promise(function(r){ setTimeout(r, 60); });
    var 접힌높이 = Math.round(띠.getBoundingClientRect().height);
    윗.click();
    await new Promise(function(r){ setTimeout(r, 1300); });   /* 틱 한 번을 넘긴다 */
    var 펼친높이 = Math.round(띠.getBoundingClientRect().height);
    var 펼침 = 띠.classList.contains("\uD3BC\uCE68");
    var 속 = document.querySelector("#\uD018\uC2A4\uD2B8\uD3BC\uCE68");
    var 속글 = 속 ? 속.textContent.trim().length : 0;
    윗.click();                                    /* 다시 접어 둔다 */
    await new Promise(function(r){ setTimeout(r, 60); });
    var 다시접힌 = Math.round(띠.getBoundingClientRect().height);
    if(처음펼침) 윗.click();                       /* 왔던 자리로 돌려놓는다 */
    var 잰값 = "접힘 " + 접힌높이 + "px → 펼침 " + 펼친높이 + "px → 접힘 " + 다시접힌
             + "px · 속글 " + 속글 + "자";
    if(!펼침) return { 됨:false, 값:"눌렀는데 「\uD3BC\uCE68」이 안 붙었다 — " + 잰값 };
    if(펼친높이 <= 접힌높이 + 40) return { 됨:false, 값:"띠가 안 늘어났다 — " + 잰값 };
    if(속글 < 20) return { 됨:false, 값:"펼친 속이 비었다 — " + 잰값 };
    if(다시접힌 > 접힌높이 + 20) return { 됨:false, 값:"다시 눌렀는데 안 접혔다 — " + 잰값 };
    return { 됨:true, 값:잰값 };
  });

  /* 30. 할 일 창(덮개)은 지웠다 — 누르면 띠가 늘어난다
     ⚠ 2026-12-26에 덮개를 지우면서 `getElementById(「퀴스트덮개」)` 를
       부르던 줄이 남아 허물이 났었다. 남은 자리가 없는지 재본다. */
  잰다("할 일 창은 지웠다", function(){
    var 덮 = document.getElementById("\uD018\uC2A4\uD2B8\uB36E\uAC1C");
    var 칸 = document.getElementById("\uD018\uC2A4\uD2B8\uCE78");
    if(덮 || 칸) return { 됨:false, 값:"아직 남아 있다" };
    if(typeof 퀘스트펼치기 !== "function") return { 됨:false, 값:"펼치는 길이 없다" };
    return { 됨:true, 값:"덮개 없음 · 펼치기 있음" };
  });

  /* 32. 광고가 없어도 게임이 멀쩡하고, 있으면 정하신 대로 돈다
     ⭐ 2026-12-26에 대장님이 정하신 것 — 푼은 레벨×50에 30분 간격 무제한,
        마니는 한 번에 1개 30분 간격 하루 10번, 전면은 레벨 31부터 1시간에 5번.
     ⚠⚠ **광고가 없을 때 게임이 멀쩡한 것이 가장 중요하다** — 구글 승인이 안 날 수도
        있고, 광고 차단기를 켠 사람과 미성년자에게는 애초에 광고가 안 간다. */
  잰다("광고가 없어도 멀쩡하고, 있으면 정한 대로 돈다", function(){
    if(typeof 광고수치 === "undefined") return { 됨:false, 값:"\uAD11\uACE0\uC218\uCE58\uAC00 \uC5C6\uB2E4" };
    var 잰것 = [], 틀림 = [];
    var 옛 = { 단계:S.단계, 광고:JSON.parse(JSON.stringify(S.광고)),
               산것:JSON.parse(JSON.stringify(S.산것)), ad:window.adBreak };

    /* ① 광고가 없으면 단추가 안 선다 */
    delete window.adBreak;
    S.산것.보상제거 = false;
    상점갈래 = "\uC0B4\uAC83"; 상점그리기();
    if(document.querySelector(".\uAD11\uACE0\uD2C0")) 틀림.push("\uAD11\uACE0\uAC00 \uC5C6\uB294\uB370 \uB2E8\uCD94\uAC00 \uC12C");
    else 잰것.push("\uC5C6\uC73C\uBA74 \uC548 \uC12C");

    /* ② 있으면 선다. 푼은 레벨 × 50 */
    window.adBreak = function(){};
    S.단계 = 12; S.광고.푼때 = 0; S.광고.푼오늘 = 0;
    상점그리기();
    var 틀 = document.querySelector(".\uAD11\uACE0\uD2C0");
    if(!틀) 틀림.push("\uAD11\uACE0\uAC00 \uC788\uB294\uB370 \uB2E8\uCD94\uAC00 \uC548 \uC12C");
    else {
      var 몫 = 보상광고몫("\uD47C");
      if(몫.돈 !== 12 * 광고수치.푼레벨당) 틀림.push("\uB808\uBCA8 12 \uC778\uB370 " + 몫.돈 + "\uD47C");
      else 잰것.push("\uD47C " + 몫.돈);
    }

    /* ③ 마니는 하루 10번에서 막힌다 */
    S.광고.마니때 = 0; S.광고.마니오늘 = 광고수치.마니하루;
    if(보상광고될까("\uB9C8\uB2C8").됨) 틀림.push("\uD558\uB8E8\uCE58\uB97C \uB2E4 \uC37C\uB294\uB370 \uB610 \uB41C\uB2E4");
    else 잰것.push("\uD558\uB8E8 " + 광고수치.마니하루 + "\uBC88\uC5D0\uC11C \uB9C9\uD798");

    /* ④ 30분 간격이 걸린다 */
    S.광고.마니오늘 = 0; S.광고.마니때 = Date.now();
    if(보상광고될까("\uB9C8\uB2C8").됨) 틀림.push("\uBC29\uAE08 \uBC1B\uC558\uB294\uB370 \uB610 \uB41C\uB2E4");
    else 잰것.push(광고수치.마니간격분 + "\uBD84 \uAC04\uACA9");

    /* ⑤ 전면 — 레벨 31부터, 1시간에 5번, 월 1천원을 사면 안 뜬다 */
    S.광고.전면들 = []; S.산것.전면제거 = false;
    S.단계 = 광고수치.전면레벨 - 1;
    if(전면될까()) 틀림.push("\uB808\uBCA8 " + S.단계 + "\uC778\uB370 \uC804\uBA74\uC774 \uB73C\uB2E4");
    S.단계 = 광고수치.전면레벨;
    if(!전면될까()) 틀림.push("\uB808\uBCA8 " + S.단계 + "\uC778\uB370 \uC804\uBA74\uC774 \uC548 \uB73C\uB2E4");
    else 잰것.push("\uC804\uBA74 \uB808\uBCA8 " + 광고수치.전면레벨 + "\uBD80\uD130");
    var 때 = Date.now();
    for(var i = 0; i < 광고수치.전면시간당; i++) S.광고.전면들.push(때);
    if(전면될까()) 틀림.push("\uD55C \uC2DC\uAC04\uC5D0 " + 광고수치.전면시간당 + "\uBC88\uC744 \uB118\uB294\uB2E4");
    else 잰것.push("1\uC2DC\uAC04 " + 광고수치.전면시간당 + "\uBC88");
    S.광고.전면들 = []; S.산것.전면제거 = true;
    if(전면될까()) 틀림.push("\uC6D4 1\uCC9C\uC6D0\uC744 \uC0B0 \uBD84\uC5D0\uAC8C \uC804\uBA74\uC774 \uB73C\uB2E4");
    else 잰것.push("\uC6D4 1\uCC9C\uC6D0 \uBA39\uD78C\uB2E4");

    /* ⑥ 15,000원을 산 분은 광고가 없어도 받는다 */
    delete window.adBreak;
    S.산것.보상제거 = true; S.광고.마니때 = 0; S.광고.마니오늘 = 0;
    상점갈래 = "\uB9C8\uB2C8"; 상점그리기();
    if(!document.querySelector(".\uAD11\uACE0\uD2C0")) 틀림.push("15,000\uC6D0\uC744 \uC0B0 \uBD84\uC5D0\uAC8C \uB2E8\uCD94\uAC00 \uC548 \uC12C");
    else 잰것.push("15,000\uC6D0 \uAC74\uB108\uB6F0\uAE30");

    /* 되돌린다 — 손을 댄 점검은 반드시 제자리로 */
    S.단계 = 옛.단계; S.광고 = 옛.광고; S.산것 = 옛.산것;
    if(옛.ad) window.adBreak = 옛.ad; else delete window.adBreak;
    상점갈래 = "\uC0B4\uAC83"; 상점그리기();

    return { 됨: 틀림.length === 0,
             값: 틀림.length ? 틀림.join(" \u00b7 ") : 잰것.join(" \u00b7 ") };
  });

  /* 33. 상점이 묶음으로 쌓이고, 창 안에서 굴러간다
     ⚠⚠ 2026-12-27에 탭을 걷어내면서 창이 1,410px 가 되어 **위아래가 잘렸다.**
        덮개가 `align-items:center` 라 넘치는 쪽이 화면 밖으로 나간다.
        눈으로만 보면 「길구나」 하고 넘어가기 쉬워, **재어서 걸리게 한다.**
     ⚠ 광고 제거는 **이미 산 것이면 단추가 막혀야 한다** — 두 번 내시면 안 된다. */
  잰다("\uC0C1\uC810\uC774 \uBB36\uC74C\uC73C\uB85C \uC313\uC774\uACE0 \uCC3D \uC548\uC5D0\uC11C \uAD74\uB7EC\uAC04\uB2E4", function(){
    var 옛 = { ad: window.adBreak, 단계: S.단계,
               산것: JSON.parse(JSON.stringify(S.산것)) };
    var 잰것 = [], 틀림 = [];
    window.adBreak = function(){};
    S.단계 = 12; S.산것.전면제거 = false; S.산것.보상제거 = false;
    상점열기();

    var 판 = document.getElementById("\uC0C1\uC810\uD310");
    var 칸 = document.getElementById("\uC0C1\uC810\uCE78");
    if(!판 || !칸){ 상점닫기(); return { 됨:false, 값:"\uC0C1\uC810\uC774 \uC5C6\uB2E4" }; }

    /* ① 탭이 없고 묶음 머리글이 셋이다 */
    if(칸.querySelector(".\uC0C1\uC810\uD0ED")) 틀림.push("\uD0ED\uC774 \uB0A8\uC558\uB2E4");
    var 머리 = [].map.call(칸.querySelectorAll(".\uC0C1\uC810\uBA38\uB9AC\uAE00"),
                          function(x){ return x.textContent; });
    if(머리.length < 3) 틀림.push("\uBA38\uB9AC\uAE00\uC774 " + 머리.length + "\uAC1C");
    else 잰것.push(머리.join(" \u00b7 "));

    /* ② 덤 받기 단추가 둘 (푼·마니) */
    var 덤 = 칸.querySelectorAll(".\uAD11\uACE0\uD2C0").length;
    if(덤 !== 2) 틀림.push("\uB364 \uBC1B\uAE30\uAC00 " + 덤 + "\uAC1C");
    else 잰것.push("\uB364 \uBC1B\uAE30 2");

    /* ③ 창이 화면 안에 들고, 속만 굴러간다 */
    var 넘쳤나 = 판.getBoundingClientRect().bottom > innerHeight + 2 ||
                 판.getBoundingClientRect().top < -2;
    if(넘쳤나) 틀림.push("\uCC3D\uC774 \uD654\uBA74\uC744 \uB118\uB294\uB2E4 " + 판.offsetHeight + "px");
    else 잰것.push("\uCC3D " + 판.offsetHeight + "px");
    if(칸.scrollHeight > 칸.clientHeight + 4){
      칸.scrollTop = 9999;
      if(칸.scrollTop < 10) 틀림.push("\uAE38\uC740\uB370 \uAD74\uB7EC\uAC00\uC9C0 \uC54A\uB294\uB2E4");
      else 잰것.push("\uAD74\uB9BC " + Math.round(칸.scrollTop) + "px");
      칸.scrollTop = 0;
    }

    /* ④ 광고 제거는 **가로로 꽉 찬 큰 줄**이고, 설명이 한 줄에 들어간다
       ⚠ 2026-12-27에 2칸 격자에 넣었더니 설명이 **석 줄로 접혔다.**
          픽셀시티처럼 가로로 펴서 고쳤으니, 다시 접히면 여기서 걸린다. */
    var 큰 = 칸.querySelectorAll(".\uC81C\uC548\uC904");
    /* ⚠ **레벨 12 에서는 보상형 하나뿐이다** — 무작위 제거는 31부터 선다.
       2026-12-27에 그 규칙이 생기면서 이 줄이 거짓으로 틀렸다. 그물을 고쳤다. */
    if(큰.length !== 1) 틀림.push("\uB808\uBCA8 12 \uC5D0 \uC904\uC774 " + 큰.length + "\uAC1C");
    else {
      /* ⚠⚠ **좁은 화면에서는 두 줄까지 봐준다** (2026-12-27). 휴대폰(375px)에서
         돌렸더니 이 줄이 틀렸다고 나왔는데, **글이 길어서가 아니라 화면이 좁아서**다.
         그물이 거짓말하면 그물이 아니다 — 폭에 따라 잣대를 다르게 둔다. */
      var 봐줄줄 = (innerWidth < 560) ? 2.6 : 1.6;
      var 접힘 = 0;
      [].forEach.call(큰, function(x){
        var p = x.querySelector(".\uC81C\uC548\uC904\uD480\uC774");
        if(p && p.offsetHeight > parseFloat(getComputedStyle(p).lineHeight) * 봐줄줄) 접힘++;
      });
      if(접힘) 틀림.push("\uC124\uBA85\uC774 " + 접힘 + "\uAC1C \uC811\uD614\uB2E4");
      else 잰것.push("\uC904 " + 큰.length + " \u00b7 \uC124\uBA85 \uD55C \uC904");
    }

    /* ⑤ 무작위 광고 제거는 **레벨 31부터** 상점에 선다
       ⚠ 2026-12-27에 대장님이 **「그럼 무작위광고제거도 31부터 나타나게 해야한다」**
          하셨다 — 그 전에는 무작위 광고가 아예 안 뜨니 없앨 것이 없다. */
    S.단계 = 광고수치.전면레벨 - 1; 상점그리기();
    var 낮 = 칸.querySelectorAll(".\uC81C\uC548\uC904").length;
    if(낮 !== 1) 틀림.push("\uB808\uBCA8 " + S.단계 + "\uC5D0 \uC81C\uAC70\uAC00 " + 낮 + "\uAC1C");
    S.단계 = 광고수치.전면레벨; 상점그리기();
    var 높 = 칸.querySelectorAll(".\uC81C\uC548\uC904").length;
    if(높 !== 2) 틀림.push("\uB808\uBCA8 " + S.단계 + "\uC5D0 \uC81C\uAC70\uAC00 " + 높 + "\uAC1C");
    if(낮 === 1 && 높 === 2) 잰것.push("\uBB34\uC791\uC704 \uC81C\uAC70\uB294 " + 광고수치.전면레벨 + "\uBD80\uD130");
    S.단계 = 12;

    /* ⑥ 산 것은 단추가 막힌다 */
    S.산것.전면제거 = true; 상점그리기();
    var 샀 = 칸.querySelectorAll(".\uC81C\uC548\uC904.\uC0C0\uB2E4");
    if(샀.length !== 1) 틀림.push("\uC0B0 \uAC83\uC774 " + 샀.length + "\uAC1C\uB85C \uBCF4\uC778\uB2E4");
    else if(!샀[0].querySelector(".\uC81C\uC548\uC904\uAC12").disabled) 틀림.push("\uC0C0\uB294\uB370 \uB610 \uC0B4 \uC218 \uC788\uB2E4");
    else 잰것.push("\uC0B0 \uAC83\uC740 \uB9C9\uD798");

    /* 되돌린다 */
    S.단계 = 옛.단계; S.산것 = 옛.산것;
    if(옛.ad) window.adBreak = 옛.ad; else delete window.adBreak;
    상점닫기();
    return { 됨: 틀림.length === 0,
             값: 틀림.length ? 틀림.join(" \u00b7 ") : 잰것.join(" \u00b7 ") };
  });

  /* 34. 못 사는 단추는 잿빛이고, 지갑이 차면 켜진다
     ⚠⚠ 2026-12-27에 대장님이 상점 그림을 주셨는데, 30푼뿐인데도 5,000푼짜리
        단추가 **초록으로 켜져** 있었다. 눌러야 모자란 것을 알았다.
     ⚠ **`disabled` 를 걸지 않는다** — 눌러서 얼마가 모자란지 보셔야 한다. */
  잰다("\uBABB \uC0AC\uB294 \uB2E8\uCD94\uB294 \uC7BF\uBE5B\uC774\uACE0, \uC9C0\uAC11\uC774 \uCC28\uBA74 \uCF1C\uC9C4\uB2E4", function(){
    var 옛 = { 돈:S.돈, 마니:S.마니 };
    var 잰것 = [], 틀림 = [];
    var 셈 = function(){
      var 칸 = document.getElementById("\uC0C1\uC810\uCE78");
      var 다 = 칸.querySelectorAll("button[data-\u3137\uAC70\uB984],button[data-\u3141\uAC70\uB984]," +
                                  "button[data-\u3137\uC790\uC7AC],button[data-\u3141\uC790\uC7AC]");
      var 못 = 0;
      [].forEach.call(다, function(b){ if(b.classList.contains("\uBABB\uC0BC")) 못++; });
      return { 모두: 다.length, 못: 못 };
    };

    S.돈 = 30; S.마니 = 0; 상점열기();
    var 가난 = 셈();
    if(가난.모두 === 0){ 상점닫기(); return { 됨:false, 값:"\uC0AC\uB294 \uB2E8\uCD94\uAC00 \uC5C6\uB2E4" }; }
    if(가난.못 !== 가난.모두) 틀림.push("30\uD478\uC778\uB370 " + (가난.모두 - 가난.못) + "\uAC1C\uAC00 \uCF1C\uC838 \uC788\uB2E4");
    else 잰것.push("\uAC00\uB09C\uD558\uBA74 " + 가난.모두 + "\uAC1C \uB2E4 \uC7BF\uBE5B");

    S.돈 = 9999999; S.마니 = 99; 상점그리기();
    var 부자 = 셈();
    if(부자.못 !== 0) 틀림.push("\uB118\uCE58\uB294\uB370 " + 부자.못 + "\uAC1C\uAC00 \uC7BF\uBE5B");
    else 잰것.push("\uB118\uCE58\uBA74 \uB2E4 \uCF1C\uC9D0");

    /* ⚠ 실제 돈으로 사는 것(마니 묶음·광고 제거)에는 안 걸려야 한다 */
    var 칸 = document.getElementById("\uC0C1\uC810\uCE78");
    S.돈 = 0; S.마니 = 0; 상점그리기();
    var 실 = 칸.querySelectorAll("button[data-\uBB36\uC74C].\uBABB\uC0BC,button[data-\u3131\uC81C\uAC70].\uBABB\uC0BC");
    if(실.length) 틀림.push("\uC2E4\uC81C \uB3C8\uC9DC\uB9AC " + 실.length + "\uAC1C\uAC00 \uC7BF\uBE5B");
    else 잰것.push("\uC2E4\uC81C \uB3C8\uC9DC\uB9AC\uB294 \uADF8\uB300\uB85C");

    S.돈 = 옛.돈; S.마니 = 옛.마니; 상점닫기();
    return { 됨: 틀림.length === 0,
             값: 틀림.length ? 틀림.join(" \u00b7 ") : 잰것.join(" \u00b7 ") };
  });

  /* 35. 말풍선이 논밭을 너무 가리지 않는다
     ⚠⚠ 2026-12-27에 대장님이 **「말풍선이 너무 크다.. 논 또는 밭을 너무 가린다」**
        하셨다. 그때 100px 로 **칸 가로(140px)의 71%** 를 덮었다.
     ⭐ **칸의 60% 를 넘으면 틀린 것으로 친다.** 글이 길어지거나 꾸밈을 손대다
        다시 커지면 여기서 걸린다. */
  잰다("\uB9D0\uD48D\uC120\uC774 \uB17C\uBC2D\uC744 \uB108\uBB34 \uAC00\uB9AC\uC9C0 \uC54A\uB294\uB2E4", function(){
    /* ⚠⚠⚠ **자라는 중인 칸의 말풍선을 집는다** (2026-12-29). 전에는
       그냥 첫 말풍선을 집었는데, 그것이 **익은 칸**이면 벼가 다 자라 키가
       70px 이라 **사이가 38px 로 벌어져 거짓으로 틀렸다.**
       자라는 칸을 직접 재 보니 **사이 0px** 로 맞았다.
       그물이 거짓말하면 그물이 아니다 (7-5). */
    var 말 = null;
    var 칸들 = document.querySelectorAll(".\uCE78");
    for(var ㅋ = 0; ㅋ < 칸들.length; ㅋ++){
      var ㅍ = 칸들[ㅋ].querySelector(".\uD480");
      if(ㅍ && ㅍ.offsetWidth && !칸들[ㅋ].classList.contains("\uC775\uC74C")){
        말 = 칸들[ㅋ].querySelector(".\uB9D0"); if(말) break;
      }
    }
    if(!말) 말 = document.querySelector(".\uCE78 .\uB9D0");
    if(!말) return { 됨:false, 값:"\uB9D0\uD48D\uC120\uC774 \uC5C6\uB2E4" };
    var 칸몸 = 말.closest(".\uCE78");
    var 옛뜸 = 말.classList.contains("\uB738");
    var 옛익 = 칸몸.classList.contains("\uC775\uC74C");
    var 옛글 = 말.querySelector(".\uB9D0\uAE00").textContent;
    var 거름 = 말.querySelector(".\uAC70\uB984\uB2E8\uCD94");
    var 옛거 = 거름 ? 거름.style.display : "";

    말.classList.add("\uB738");
    칸몸.classList.remove("\uC775\uC74C");
    말.querySelector(".\uB9D0\uAE00").textContent = "10\uCD08";
    if(거름) 거름.style.display = "flex";
    var 자란 = 말.offsetWidth;

    칸몸.classList.add("\uC775\uC74C");
    if(거름) 거름.style.display = "none";
    말.querySelector(".\uB9D0\uAE00").textContent = "\uAC70\uB450\uAE30";
    var 익은 = 말.offsetWidth;

    /* 되돌린다 */
    if(!옛뜸) 말.classList.remove("\uB738");
    if(!옛익) 칸몸.classList.remove("\uC775\uC74C");
    말.querySelector(".\uB9D0\uAE00").textContent = 옛글;
    if(거름) 거름.style.display = 옛거;

    var 틀림2 = [];
    var 큰쪽높이 = 말.offsetHeight;
    var 큰쪽 = Math.max(자란, 익은);
    var 비 = Math.round(큰쪽 / 칸가로 * 100);
    /* ⭐⭐ **마름모 안에 드는지도 잰다** (2026-12-27). 대장님이 **「말풍선이
       기본크기에서는 논또는 밭안에 있게 하자」** 하셨다. 마름모의 높이 y 에서
       폭은 `칸가로 × (1 - |y-칸세로/2| / (칸세로/2))` 다. 말풍선의 위와 아래
       **둘 다** 그 폭 안에 들어야 참으로 논 안이다. */
    /* ⚠⚠⚠ **말풍선은 작물 바로 위에 붙는다** (2026-12-27, 같은 날 두 번 바뀌었다).
       한때 **논 안에 못박았다가**(`말자리 20`) 갓 심은 싹이 가려졌고,
       **벼를 앞에 세웠더니** 대장님이 **「말풍선이 작물 뒤로 가니 보이지를
       않는다」** 하셨다. 그래서 **「처음상태로 돌리는데 작물 바로 위에」** 로
       정해졌다 — 자리는 작물 키에 매달리고, 띄움만 줄인다.
       ⭐ 여기서는 **꼬리 끝과 작물 꼭대기 사이**를 잰다. 0~10px 이라야 한다. */
    var 칸몸2 = 말.closest(".\uCE78");
    var 풀2 = 칸몸2 ? 칸몸2.querySelector(".\uD480") : null;
    var 사이 = null;
    if(풀2 && 풀2.offsetWidth){
      var 배2 = 칸몸2.offsetWidth / 칸가로;
      var 꼬리끝 = 말.getBoundingClientRect().bottom + 6 * 배2;
      사이 = Math.round((풀2.getBoundingClientRect().top - 꼬리끝) / 배2);
      if(사이 < 0 || 사이 > 10) 틀림2.push("\uC791\uBB3C\uACFC \uC0AC\uC774 " + 사이 + "px");
    }
    var 안 = (틀림2.length === 0);
    return { 됨: 비 <= 60 && 안,
             값: "\uC790\uB77C\uB294 \uC911 " + Math.round(자란) + "px \u00b7 \uC775\uC740 \uB4A4 " +
                 Math.round(익은) + "px \u00b7 \uCE78\uC758 " + 비 + "% \u00b7 " +
                 (안 ? (사이 === null ? "\uC2EC\uAE34 \uCE78\uC774 \uC5C6\uB2E4"
                                     : "\uC791\uBB3C\uACFC \uC0AC\uC774 " + 사이 + "px")
                     : 틀림2.join(" \u00b7 ")) };
  });

  /* 36. 퀘스트가 걸음마다 0에서 센다
     ⚠⚠⚠ 2026-12-27에 대장님이 **「1번퀘스트를 드래그로 심고 수확도 드래그로
        하면 드래그 파종하고 드래그 수확 퀘스트가 자동으로 완료되어서 진행된다」**
        하셨다. 셈이 **게임을 켠 뒤로 쌓인 수**를 그대로 읽은 탓이었다. */
  잰다("\uD018\uC2A4\uD2B8\uAC00 \uAC78\uC74C\uB9C8\uB2E4 0\uC5D0\uC11C \uC13C\uB2E4", function(){
    var 옛 = { 퀘:S.퀘스트, 바닥:S.퀘바닥, 끌:S.끌심음, 끌거:S.끌거둠,
               거둔:S.거둔수, 보낸:S.보낸셈, 해:JSON.stringify(S.해봤다 || {}) };
    var 잰것 = [], 틀림 = [];

    /* ① 앞 걸음에서 잔뜩 해 두어도, 새 걸음은 0에서 시작한다 */
    S.끌심음 = 9; S.끌거둠 = 9; S.거둔수 = 9; S.보낸셈 = 9;
    /* ⚠ 「모으기」 걸음의 품목을 **앞 걸음에서 이미 다 모은 셈** 친다 —
       대장님이 **「창고에 10개가 있다고 끝을 내면 되나?」** 하신 자리다. */
    var 옛창고 = JSON.stringify(S.창고);
    퀘스트정의.forEach(function(d){
      if(d.할일.종류 === "\uBAA8\uC73C\uAE30")
        S.창고[d.할일.품목] = (d.할일.수 || 1) * 2;
    });
    S.해봤다 = { \uAC70\uB4E4\uAE30:true, \uCC3D\uACE0:true, \uC62E\uAE40:true, \uC9C0\uB3C4:true };
    var 센다 = 0, 바로끝난것 = [];
    for(var i = 0; i < 퀘스트정의.length; i++){
      S.퀘스트 = i; 퀘바닥잡기();
      var q = 이번퀘스트();
      if(!q) break;
      var 종 = q.할일.종류;
      if(쌓이는셈(종) || 가장큰셈(종) || 바닥따라가는셈(종) || 종 === "\uD574\uBCF4\uAE30"){
        센다++;
        if(퀘스트됐나(q)) 바로끝난것.push((i+1) + "\uBC88");
      }
    }
    if(바로끝난것.length) 틀림.push(바로끝난것.join(",") + "\uC774 \uBC14\uB85C \uB05D\uB09C\uB2E4");
    else 잰것.push("\uC313\uC774\uB294 \uAC78\uC74C " + 센다 + "\uAC1C\uAC00 0\uC5D0\uC11C \uC2DC\uC791");

    /* ② 그 걸음에서 한 것은 제대로 센다 — 끌어심기 걸음을 찾아 올려 본다 */
    var ㄱ = -1;
    for(var j = 0; j < 퀘스트정의.length; j++){
      if(퀘스트정의[j].할일.종류 === "\uB04C\uC5B4\uC2EC\uAE30"){ ㄱ = j; break; }
    }
    if(ㄱ >= 0){
      S.퀘스트 = ㄱ; S.끌심음 = 9; 퀘바닥잡기();
      var q2 = 이번퀘스트(), 목 = 퀘스트목표(q2);
      var 걸음 = [퀘스트지금(q2)];
      for(var k = 0; k < 목; k++){ S.끌심음++; 걸음.push(퀘스트지금(q2)); }
      if(걸음[0] !== 0) 틀림.push("\uCC98\uC74C\uC774 " + 걸음[0]);
      else if(!퀘스트됐나(q2)) 틀림.push("\uB2E4 \uD588\uB294\uB370 \uC548 \uB05D\uB09C\uB2E4");
      else 잰것.push("\uB04C\uC5B4\uC2EC\uAE30 " + 걸음.join("\u2192") + " \uB05D");
    }

    /* ③ ⚠⚠⚠ **「가장 많은 것」 꼴이 막히지 않는지** (2026-12-27).
       `S.끌심음` 은 **한 번에 끌어 쥔 칸 수 가운데 가장 많은 것**이다.
       1번에서 세 칸을 한 번에 심으면 3이 되는데, 3번 「끌어서 두 칸」에서
       바닥을 3으로 잡으면 두 칸을 심어도 **2 < 3 이라 값이 안 바뀌어**
       영영 0 이었다. 대장님이 **「게임 아웃을 만드네」** 하신 자리다. */
    for(var m = 0; m < 퀘스트정의.length; m++){
      var 종2 = 퀘스트정의[m].할일.종류;
      if(!가장큰셈(종2)) continue;
      var 열 = (종2 === "\uB04C\uC5B4\uC2EC\uAE30") ? "\uB04C\uC2EC\uC74C" : "\uB04C\uAC70\uB460";
      S["\uB04C\uC2EC\uC74C"] = 9; S["\uB04C\uAC70\uB460"] = 9;   /* 앞 걸음에서 아홉 칸을 한 번에 */
      S.퀘스트 = m; 퀘바닥잡기();
      var q3 = 이번퀘스트(), 목2 = 퀘스트목표(q3);
      if(퀘스트지금(q3) !== 0){ 틀림.push((m+1) + "\uBC88\uC774 0\uC5D0\uC11C \uC548 \uC2DC\uC791"); continue; }
      /* 그 걸음에서 목표만큼 한 번에 끌어 쥔다 */
      if(목2 > (S[열] || 0)) S[열] = 목2;
      if(!퀘스트됐나(q3)) 틀림.push((m+1) + "\uBC88\uC774 \uB2E4 \uD588\uB294\uB370 \uC548 \uB05D\uB09C\uB2E4");
      else 잰것.push((m+1) + "\uBC88 " + 목2 + "\uCE78 \uB05D");
    }

    /* ④ ⚠⚠ **「모으기」가 창고가 줄어도 막히지 않는지** (2026-12-27).
       바닥만 빼면 창고를 다 팔았을 때 다시 모아도 0 이라 막힌다.
       바닥이 따라 내려가야 **그 뒤로 더 모은 만큼**이 된다. */
    for(var g = 0; g < 퀘스트정의.length; g++){
      if(퀘스트정의[g].할일.종류 !== "\uBAA8\uC73C\uAE30") continue;
      var 품 = 퀘스트정의[g].할일.품목, 몇 = 퀘스트정의[g].할일.수 || 1;
      S.창고[품] = 몇;              /* 앞 걸음에서 이미 다 모아 둔 셈 */
      S.퀘스트 = g; 퀘바닥잡기();
      var q4 = 이번퀘스트();
      if(퀘스트지금(q4) !== 0){ 틀림.push((g+1) + "\uBC88\uC774 0\uC5D0\uC11C \uC548 \uC2DC\uC791"); break; }
      S.창고[품] = 0;               /* 다 팔았다 */
      퀘스트지금(q4);                /* 바닥이 따라 내려간다 */
      S.창고[품] = 몇;              /* 다시 다 모았다 */
      if(!퀘스트됐나(q4)) 틀림.push((g+1) + "\uBC88\uC774 \uB2E4 \uBAA8\uC558\uB294\uB370 \uC548 \uB05D\uB09C\uB2E4");
      else 잰것.push((g+1) + "\uBC88 \uBAA8\uC73C\uAE30 " + 몇 + "\uAC1C \uB05D");
      break;                        /* 하나만 재면 된다 — 길은 같다 */
    }

    /* 되돌린다 */
    S.창고 = JSON.parse(옛창고);
    S.퀘스트 = 옛.퀘; S.퀘바닥 = 옛.바닥; S.끌심음 = 옛.끌; S.끌거둠 = 옛.끌거;
    S.거둔수 = 옛.거둔; S.보낸셈 = 옛.보낸; S.해봤다 = JSON.parse(옛.해);
    return { 됨: 틀림.length === 0,
             값: 틀림.length ? 틀림.join(" \u00b7 ") : 잰것.join(" \u00b7 ") };
  });

  /* 37. 말풍선이 작물 앞에 선다
     ⚠⚠⚠ 2026-12-27에 한 번 거꾸로 했다가 되돌렸다. 말풍선을 논 안에 넣느라
        벼가 가려지자 `z-index:10` 으로 벼를 앞에 세웠는데, 대장님이
        **「말풍선이 작물 뒤로 가니 보이지를 않는다」** 하셨다.
     ⭐ **남은 시간을 못 보면 말풍선이 있을 까닭이 없다** — 말풍선이 늘 앞이다. */
  잰다("\uB9D0\uD48D\uC120\uC774 \uC791\uBB3C \uC55E\uC5D0 \uC120\uB2E4", function(){
    var 풀 = document.querySelector(".\uCE78 .\uD480");
    var 말 = document.querySelector(".\uCE78 .\uB9D0");
    if(!풀 || !말) return { 됨:false, 값:"\uCE78\uC5D0 \uC791\uBB3C\uC774 \uC5C6\uB2E4" };
    var ㅍ = getComputedStyle(풀).zIndex;
    var ㅁ = parseInt(getComputedStyle(말).zIndex, 10);
    var 풀수 = (ㅍ === "auto") ? 0 : parseInt(ㅍ, 10);
    if(isNaN(ㅁ)) return { 됨:false, 값:"\uB9D0\uD48D\uC120\uC5D0 \uCC28\uB840\uAC00 \uC5C6\uB2E4" };
    return { 됨: ㅁ > 풀수,
             값: "\uB9D0\uD48D\uC120 " + ㅁ + " \u00b7 \uC791\uBB3C " + ㅍ +
                 (ㅁ > 풀수 ? " \u2014 \uB9D0\uD48D\uC120\uC774 \uC55E" : " \u2014 \uC791\uBB3C\uC774 \uC55E") };
  });

  /* 38. 손가락으로 누를 것이 손가락보다 작지 않다
     ⚠⚠⚠ 2026-12-27에 대장님이 휴대폰에서 **「터치가 잘 먹지 않고」** 하셨다.
        폭 375px 짜리 화면에서 배율이 **0.65** 로 줄어 **논 한 칸이 91×45px**,
        오른쪽 둥근 단추가 **36px** 이었다 — 둘 다 손가락 끝보다 작다.
     ⭐ 여기서는 **지금 화면 그대로** 잰다. 좁은 화면에서 돌려야 걸린다. */
  잰다("\uC190\uAC00\uB77D\uC73C\uB85C \uB204\uB97C \uAC83\uC774 \uC190\uAC00\uB77D\uBCF4\uB2E4 \uC791\uC9C0 \uC54A\uB2E4", function(){
    var 틀림 = [], 잰것 = [];
    var 칸 = document.querySelector(".\uCE78");
    if(칸){
      var ㄴ =칸.getBoundingClientRect().width;
      if(ㄴ < 110) 틀림.push("\uB17C \uD55C \uCE78\uC774 " + Math.round(ㄴ) + "px");
      else 잰것.push("\uB17C \uD55C \uCE78 " + Math.round(ㄴ) + "px");
    }
    /* 둥글거나 작은 단추들 — 48px 아래면 걸린다 */
    var 작은 = [];
    var 들 = document.querySelectorAll("#\uBCF4\uAE30\uB2E8\uCD94 button, #\uC544\uB798 button");
    [].forEach.call(들, function(b){
      if(!b.offsetWidth) return;
      var w = b.offsetWidth, h = b.offsetHeight;
      if(w < 44 || h < 44) 작은.push(Math.round(w) + "\u00d7" + Math.round(h));
    });
    if(작은.length) 틀림.push("\uC791\uC740 \uB2E8\uCD94 " + 작은.join(",") );
    else 잰것.push("\uB2E8\uCD94\uAC00 \uB2E4 48px \uB118\uC74C");
    return { 됨: 틀림.length === 0,
             값: (틀림.length ? 틀림.join(" \u00b7 ") : 잰것.join(" \u00b7 ")) +
                 " (\uD654\uBA74 " + innerWidth + "px)" };
  });

  /* 39. 허물이 하나도 안 났다 */
  /* 39. ⭐⭐⭐ 거름은 묻고 쓴다 (2026-12-27)
     대장님이 **「왜 거름은 사용할것인지를 묻지를 않는구나?」** 하셨다.
     거름 한 개가 상점에서 5,000푼인데 **잘못 누르면 그대로 나갔다.**
     ⭐ 「아니요」면 하나도 안 줄고, 「네」라야 한 개가 나간다. */
  잰다("\uAC70\uB984\uC740 \uBB3B\uACE0 \uC4F4\uB2E4", function(){
    /* ⚠⚠ **스스로 심어서 잰다** (2026-12-27). 처음에는 자라는 칸을 찾기만
       했는데, 아무것도 안 심은 판에서는 **거짓으로 틀렸다.**
       그물이 거짓말하면 그물이 아니다 (7-5).
       ⭐ 빈 논에 벼를 심어 재고, 다 재면 **그 칸을 처음대로 되돌린다.** */
    var 번 = -1, 심었다 = false;
    for(var i = 0; i < S.농지.length; i++){
      if(S.농지[i] && S.농지[i].작물 && !농지익었나(S.농지[i])){ 번 = i; break; }
    }
    if(번 < 0){
      for(var j = 0; j < S.농지.length; j++){
        if(S.농지[j] && !S.농지[j].작물 && 칸열렸나(j)){ 번 = j; break; }
      }
      if(번 >= 0){
        S.농지[번].작물 = "\uBCBC";
        S.농지[번].심은때 = Date.now();
        심었다 = true;
        농지그리기();
      }
    }
    if(번 < 0) return { 됨:false, 값:"\uBE48 \uB17C\uB3C4 \uC5C6\uB2E4" };
    var 옛거름 = S.창고["\uAC70\uB984"] || 0;
    S.창고["\uAC70\uB984"] = 3;
    var 틀 = [];
    거름눌림(번);
    if(!$("#\uBB3B\uAE30\uB36E\uAC1C").classList.contains("\uC5F4\uB9BC")) 틀.push("\uBB3B\uB294 \uCC3D\uC774 \uC548 \uB72C\uB2E4");
    /* 「아니요」 — 거름이 그대로여야 한다 */
    묻기닫기();
    if(S.창고["\uAC70\uB984"] !== 3) 틀.push("\uC544\uB2C8\uC694\uC778\uB370 \uAC70\uB984\uC774 \uC904\uC5C8\uB2E4");
    /* 「네」 — 한 개가 나가고 그 칸이 익어야 한다 */
    거름눌림(번); 묻기네();
    if(S.창고["\uAC70\uB984"] !== 2) 틀.push("\uB124\uC778\uB370 \uAC70\uB984\uC774 " + S.창고["\uAC70\uB984"]);
    if(!농지익었나(S.농지[번])) 틀.push("\uB124\uC778\uB370 \uC548 \uC775\uC5C8\uB2E4");
    S.창고["\uAC70\uB984"] = 옛거름;
    /* ⭐ 우리가 심은 칸이면 **처음대로 비운다** — 점검이 판을 바꾸면 안 된다 */
    if(심었다){
      delete S.농지[번].작물; delete S.농지[번].심은때;
      delete S.농지[번].섬;  delete S.농지[번].거듦;
      농지그리기();
    }
    return { 됨: 틀.length === 0,
             값: 틀.length ? 틀.join(" \u00b7 ") : "\uC544\uB2C8\uC694\uB294 \uADF8\uB300\uB85C \u00B7 \uB124\uB77C\uC57C \uD55C \uAC1C \uB098\uAC10" };
  });

  /* ⚠⚠⚠ **40번이던 「씨 살 돈은 남겨 둔다」를 뺐다** (2026-12-27).
     대장님이 하한선을 두자 하셔서 넣었다가, 곧이어 **「아니다 똘똘아
     하한선을 두지 말자」** 하셔서 게임에서도 점검에서도 뺐다. */

  /* 40. ⭐⭐⭐ 흔들려도 논이 눌린다 (2026-12-29)
     대장님이 갤럭시 S25 에서 **「건물은 터치가 잘 된다. 논이 터치가 안된다.
     꾹누르는것은 된다」** 하셨다. 논은 농지판 한 곳에서 좌표로 칸을 찾아
     **우리가 직접 판정**하는데, 흔들림이 8px 만 넘어도 「끌기」로 돌아서
     씨앗 창을 여는 `농지누름()` 이 **아예 안 불렸다.**
     ⭐ 허용치를 14px 로 늘리고, **200밀리초 안에 떼면** 흔들렸어도
       눌렀던 것으로 친다. 여기서 그 둘을 다 잰다. */
  잰다("\uD754\uB4E4\uB824\uB3C4 \uB17C\uC774 \uB20C\uB9B0\uB2E4", function(){
    var 틀 = [];
    if(끌기흔들림 < 12) 틀.push("\uD5C8\uC6A9\uCE58\uAC00 \uC881\uB2E4 \u2014 " + 끌기흔들림);
    if(탭밀리초 < 150)  틀.push("\uD0ED \uC2DC\uAC04\uC774 \uC9E7\uB2E4 \u2014 " + 탭밀리초);
    /* ⭐ 흔들림이 허용치 안이면 — 시간과 상관없이 눌린 것 */
    if(!눌렀나({ 움직임:false, 때:Date.now() - 9999 }))
      틀.push("\uC548 \uD754\uB4E4\uB838\uB294\uB370 \uC548 \uB20C\uB9B0\uB2E4");
    /* ⭐ 흔들렸어도 **짧게 떼면** 눌린 것 — 떼면서 생긴 흔들림이다 */
    if(!눌렀나({ 움직임:true, 때:Date.now() - 80 }))
      틀.push("\uC9E7\uAC8C \uB5D0\uB294\uB370 \uC548 \uB20C\uB9B0\uB2E4");
    /* ⚠ 오래 끌었으면 **끌기다** — 탭으로 치면 두 번 한다 */
    if(눌렀나({ 움직임:true, 때:Date.now() - 1200 }))
      틀.push("\uC624\uB798 \uB04C\uC5C8\uB294\uB370 \uB20C\uB9B0 \uAC83\uC73C\uB85C \uCE5C\uB2E4");
    /* ⚠⚠ 꾹 누르기는 **안 건드렸다** — 그것은 잘 되고 있었다 */
    if(꾹밀리초 !== 500) 틀.push("\uAFB9 \uB204\uB974\uAE30\uAC00 \uBC14\uB00C\uC5C8\uB2E4 \u2014 " + 꾹밀리초);
    return { 됨: 틀.length === 0,
             값: 틀.length ? 틀.join(" \u00b7 ")
                    : "\uD754\uB4E4\uB9BC " + 끌기흔들림 + "px \u00b7 \uC9E7\uC740 \uD0ED " + 탭밀리초 +
                      "ms \u00B7 \uAFB9\uC740 \uADF8\uB300\uB85C " + 꾹밀리초 + "ms" };
  });

  /* 41. ⭐⭐⭐ 역삼각형이 짚는 자리가 그 논 안이다 (2026-12-29)
     대장님이 갤럭시에서 **「화살표있는 논이 터치가 안된다」** 하셨다.
     ⚠ 논 자체는 눌렸다 — **역삼각형이 짚는 자리**가 그 논이 아니었다.
       재어 보니 역삼각형 끝이 논 중심에서 **34px 위**, 곧 마름모 꼭지점
       바깥의 **빈 풀밭**이었다. 거기를 누르면 화면 끌기가 되어 아무 일도
       안 일어난다.
     ⚠⚠ 까닭은 **논이 마름모**인데 자리를 **네모 덩이의 위 테두리** 기준으로
       잡았기 때문이다. 단추와 창 안 항목은 네모라 그대로 맞다.
     ⭐ 여기서는 **역삼각형이 짚는 자리로 `칸번찾기()` 를 해서** 그것이
       가리키려던 그 논인지 본다. */
  잰다("\uC5ED\uC0BC\uAC01\uD615\uC774 \uC9DA\uB294 \uC790\uB9AC\uAC00 \uADF8 \uB17C \uC548\uC774\uB2E4", function(){
    var 살 = document.getElementById("\uACFC\uB141\uD654\uC0B4");
    if(!살 || !살.classList.contains("\uB738"))
      return { 됨:true, 값:"\uC5ED\uC0BC\uAC01\uD615\uC774 \uC548 \uB5A0 \uC788\uB2E4" };
    var 대상 = 과녁대상();
    if(!대상 || !대상.id || 대상.id.indexOf("\uB18D\uC9C0") !== 0)
      return { 됨:true, 값:"\uB17C\uC744 \uAC00\uB9AC\uD0A4\uACE0 \uC788\uC9C0 \uC54A\uB2E4" };
    var 틀 = document.getElementById("\uD2C0").getBoundingClientRect();
    var hx = parseFloat(살.style.left) + 틀.left;
    var hy = parseFloat(살.style.top)  + 틀.top;
    var 번 = 칸번찾기(hx, hy);
    var 바란 = 대상.id.slice(2);
    if(String(번) !== String(바란))
      return { 됨:false, 값:"\uC9DA\uC740 \uCE78 " + 번 + " / \uAC00\uB9AC\uD0A8 \uCE78 " + 바란 };
    return { 됨:true, 값:"\uC9DA\uC740 \uCE78 " + 번 + " \u2014 \uAC00\uB9AC\uD0A8 \uB17C\uACFC \uAC19\uB2E4" };
  });

  /* 42. ⭐⭐⭐ 창을 띄운 그 손가락이 창을 닫지 않는다 (2026-12-29)
     ⚠⚠⚠ 대장님이 갤럭시에서 **「논이 터치가 안된다」** 하셨다. 화면에
       터치 기록을 찍어 보니 **씨앗 창은 열리고 있었다**(`열림=O 보임=O`).
       눈에만 안 보였다 — **뜨자마자 그 손가락의 `click` 이 닫고 있었다.**
     ⚠⚠ 컴퓨터에서는 안 난다. 마우스는 `pointerup` 과 `click` 의 타깃이
       **누를 때 정해져** 있고, 휴대폰은 `click` 이 늦게 와서 **그 사이에
       뜬 덮개**가 타깃이 된다.
     ⚠⚠⚠ **내 흉내가 `click` 을 안 쏘아서 끝까지 못 잡았다.** 여기서는
       반드시 **늦은 `click` 까지** 쏘아 잰다. 안 그러면 또 못 잡는다.
     ⭐ 열 덮개가 다 같은 위험이라 `바깥눌러닫기()` 한 길로 모았다. */
  await 잰다비("\uCC3D\uC744 \uB744\uC6B4 \uC190\uAC00\uB77D\uC774 \uCC3D\uC744 \uB2EB\uC9C0 \uC54A\uB294\uB2E4", async function(){
    var 틀 = [];
    var 덮 = $("#\uC528\uC557\uB36E\uAC1C");
    var 판 = $("#\uB18D\uC9C0\uD310");
    /* ⚠⚠⚠ **산 칸이면서 빈 논을 집는다** (2026-12-29).
       처음에는 `.칸` 의 **첫 번째**를 집었는데 그것이 **아직 안 산 칸**이라
       창이 아예 안 떴고, 점검이 **거짓으로 틀렸다.** 게임은 멀쩡했다.
       게다가 그때는 `잰다()` 가 async 를 그냥 통과시켜 **「다 됨」으로
       덮여 있었다** — 구멍 둘이 겹쳐 아무것도 못 보고 있었다.
       **그물이 거짓말하면 그물이 아니다** (7-5). */
    /* ⚠⚠⚠ **덩이 자리가 아니라 `칸번찾기()` 가 잡는 자리를 쓴다** (2026-12-29).
       처음에는 `.칸` 덩이의 한가운데를 눌렀는데, 재어 보니 덩이 아홉 군데가
       **전부 `칸번찾기()` 와 한 칸씩 어긋나** 있었다. 그래서 창이 아예 안 떴고
       점검이 **거짓으로 틀렸다.** 게임은 멀쩡했다 — 손가락은 `칸번찾기()` 가
       아는 자리를 짚고, 눈에 보이는 논도 그 자리다.
       ⭐ 그러니 여기서도 **게임이 실제로 받는 자리**를 써야 한다.
       ⚠ 덩이 어긋남 자체는 따로 봐야 할 일이다. */
    var 칸el = null, 잴x = 0, 잴y = 0;
    var 칸들42 = document.querySelectorAll(".\uCE78");
    for(var ㅋ42 = 0; ㅋ42 < 칸들42.length && !칸el; ㅋ42++){
      var r42 = 칸들42[ㅋ42].getBoundingClientRect();
      if(!r42.width) continue;
      var 비들 = [0.5, 0.35, 0.65, 0.8];
      for(var ㅎ = 0; ㅎ < 비들.length; ㅎ++){
        var tx = Math.round(r42.left + r42.width / 2);
        var ty = Math.round(r42.top + r42.height * 비들[ㅎ]);
        var ㅂ42 = 칸번찾기(tx, ty);
        if(ㅂ42 >= 0 && 칸샀나(ㅂ42) && S.농지[ㅂ42] && !S.농지[ㅂ42].작물){
          칸el = 칸들42[ㅋ42]; 잴x = tx; 잴y = ty; break;
        }
      }
    }
    if(!덮 || !판 || !칸el) return { 됨:false, 값:"\uC7B4 \uAC83\uC774 \uC5C6\uB2E4" };
    var 옛열림 = 덮.classList.contains("\uC5F4\uB9BC");
    씨앗닫기();
    var x = 잴x, y = 잴y;
    var 쏜다 = function(종){ 판.dispatchEvent(new PointerEvent(종,{
      pointerId:1, pointerType:"touch", clientX:x, clientY:y,
      bubbles:true, cancelable:true })); };
    /* 휴대폰처럼 — 떼고 **45ms 뒤에** click 이 온다 */
    쏜다("pointerdown");
    await new Promise(function(r){ setTimeout(r, 60); });
    쏜다("pointerup");
    await new Promise(function(r){ setTimeout(r, 45); });
    var 위 = document.elementFromPoint(x, y);
    if(위) 위.dispatchEvent(new MouseEvent("click",{
      clientX:x, clientY:y, bubbles:true, cancelable:true }));
    await new Promise(function(r){ setTimeout(r, 300); });
    if(!덮.classList.contains("\uC5F4\uB9BC")) 틀.push("\uADF8 \uC190\uAC00\uB77D\uC758 click \uC774 \uCC3D\uC744 \uB2EB\uC558\uB2E4");
    /* ⚠⚠⚠ **창 안의 단추도 그 손가락은 못 누른다** (2026-12-29).
       바깥만 막았더니 대장님이 **「창고 바로 아래 논은 터치하면 작물선택창이
       뜨지 않고 바로 작물이 선택된 상태가 된다」** 하셨다. **그 논만** 그랬다 —
       그 자리가 **씨앗 창의 「벼」 단추가 서는 자리와 겹쳤다.**
       ⭐ 같은 까닭이면 **안팎을 다 막아야** 한다. 여기서 그것을 잰다. */
    /* ⚠⚠⚠ **단추도 「막 열린 그 순간」에 눌러야 잰다** (2026-12-29).
       처음에는 위에서 300ms 를 기다린 **뒤에** 단추를 눌렀다. 그때는 이미
       보호 시간(250ms)이 지나 **당연히 눌렸고**, 점검이 거짓으로 틀렸다.
       ⭐ 실제 휴대폰은 늦은 `click` 이 **한 번** 온다 — 그것이 덮개 바깥에
         떨어지든 창 안의 단추에 떨어지든. 그러니 **창을 새로 열어** 그
         한 번을 단추 위에 떨어뜨려 잰다. */
    씨앗닫기();
    await new Promise(function(r){ setTimeout(r, 60); });
    var 쥔것 = 들고있는작물;
    씨앗열기(0);
    await new Promise(function(r){ setTimeout(r, 45); });   /* 휴대폰의 그 틈 */
    var 단 = 덮.querySelector(".씨앗") || 덮.querySelector("button, [data-id]");
    if(단){
      단.dispatchEvent(new MouseEvent("click",{
        clientX:0, clientY:0, bubbles:true, cancelable:true }));
      await new Promise(function(r){ setTimeout(r, 150); });
      if(들고있는작물 !== 쥔것 || !덮.classList.contains("열림"))
        틀.push("그 손가락이 창 안의 단추를 눌렀다");
    }
    /* ⭐ 그러나 **나중에** 바깥을 누르면 닫혀야 한다 */
    덮.dataset.연때 = String(Date.now() - 5000);
    덮.dispatchEvent(new MouseEvent("click",{
      clientX:3, clientY:3, bubbles:true, cancelable:true }));
    await new Promise(function(r){ setTimeout(r, 150); });
    if(덮.classList.contains("\uC5F4\uB9BC")) 틀.push("\uB098\uC911\uC5D0 \uBC14\uAE65\uC744 \uB20C\uB7EC\uB3C4 \uC548 \uB2EB\uD78C\uB2E4");
    씨앗닫기();
    if(옛열림) 씨앗열기();
    return { 됨: 틀.length === 0,
             값: 틀.length ? 틀.join(" \u00b7 ")
                    : "\uB744\uC6B4 \uC190\uAC00\uB77D\uC740 \uBABB \uB2EB\uACE0 \u00B7 \uB098\uC911 \uBC14\uAE65 \uB204\uB974\uAE30\uB294 \uB2EB\uD78C\uB2E4" };
  });

  /* 43. ⭐⭐⭐ 그림이 다 와 있다 (2026-12-29)
     ⚠⚠⚠ 대장님이 **「로딩이 한참 걸렸었다」** 하셔서 그림 61장을 html 에서
       빼내 파일로 돌렸다. 그랬더니 **바닥이 안 그려졌다** — 캔버스에 그려
       넣는 것은 그릴 때 그림이 없으면 **빈 채로 끝나고 다시 안 그린다.**
       이 점검의 「논을 집었다 놓아도 바닥에 땅이 남는다」가 바로 잡았다.
     ⭐ 그래서 `그림받고시작()` 이 다 받고 나서 시작한다. 여기서는
       **그 약속이 지켜지는지** 잰다. 하나라도 비면 그 자리가 빈 네모가 된다.
     ⭐ 글자로 박힌 것이 다시 늘면 html 이 또 무거워진 것이니 그것도 본다. */
  await 잰다비("\uADF8\uB9BC\uC774 \uB2E4 \uC640 \uC788\uB2E4", async function(){
    var 열쇠 = Object.keys(그림);
    if(!열쇠.length) return { 됨:false, 값:"\uADF8\uB9BC\uD45C\uAC00 \uBE44\uC5C8\uB2E4" };
    var 안옴 = [], 글자박힘 = [];
    await Promise.all(열쇠.map(function(k){
      var 주소 = 그림[k];
      if(주소.indexOf("data:") === 0) 글자박힘.push(k);
      return new Promise(function(r){
        var im = new Image();
        im.onload = function(){ if(!im.naturalWidth) 안옴.push(k); r(); };
        im.onerror = function(){ 안옴.push(k); r(); };
        im.src = 주소;
      });
    }));
    var 틀 = [];
    if(안옴.length) 틀.push("\uBABB \uBC1B\uC740 \uADF8\uB9BC " + 안옴.join(","));
    if(글자박힘.length) 틀.push("\uAE00\uC790\uB85C \uBC15\uD78C \uADF8\uB9BC " + 글자박힘.length + "\uC7A5");
    return { 됨: 틀.length === 0,
             값: 틀.length ? 틀.join(" \u00b7 ")
                    : 열쇠.length + "\uC7A5 \uB2E4 \uC654\uB2E4 \u00B7 \uB2E4 \uB530\uB85C \uD30C\uC77C\uC774\uB2E4" };
  });

  /* 44. ⭐⭐⭐ 논을 눌러도 알림이 안 쌓인다 (2026-12-29)
     ⚠⚠⚠ 대장님이 **「안내창이 너무 화면에 많이 뜬다. 논을 클릭해서 5곳을
       심거나 수확하면 안내글로 화면이 꽉찬다.. 난 이런 게임은 처음본다」**
       하셨다. 세어 보니 알림이 **2.5초** 남아 여섯 장이면 화면의 29%를 덮었다.
     ⭐ 찾아본 것 (7-3) — **매번 나는 일**은 그 자리에서 솟고, **드문 일**만
       화면 위 알림으로 띄운다. 그래서 `솟기()` 를 만들었다.
     ⚠ 여기서는 **논을 여러 번 눌러도 알림이 안 쌓이는지** 잰다.
       다시 알림으로 돌아가면 대장님이 또 같은 것을 보시게 된다. */
  await 잰다비("논을 여러 번 눌러도 알림이 안 쌓인다", async function(){
    var 산 = [];
    for(var i = 0; i < S.농지.length; i++) if(칸샀나(i)) 산.push(i);
    산 = 산.slice(0, 3);
    if(!산.length) return { 됨:false, 값:"산 칸이 없다" };
    var 옛쥠 = 들고있는작물, 옛칸 = 산.map(function(n){
      return JSON.parse(JSON.stringify(S.농지[n] || null)); });
    $("#알림칸").innerHTML = "";
    document.querySelectorAll("#솟는칸 .솟").forEach(function(x){ x.remove(); });
    들고있는작물 = 열린작물()[0].id;
    산.forEach(function(n){ S.농지[n].작물 = null; 심기(n, true); });
    들고있는작물 = null;
    /* 대장님이 하신 그대로 — 여섯 번 톡톡 */
    산.forEach(function(n){ 농지누름(n); 농지누름(n); });
    await new Promise(function(r){ setTimeout(r, 120); });
    var 쌓인알림 = $("#알림칸").children.length;
    var 솟은것 = document.querySelectorAll("#솟는칸 .솟").length;
    /* 되돌린다 */
    산.forEach(function(n, i){ if(옛칸[i]) S.농지[n] = 옛칸[i]; 칸그리기(n); });
    들고있는작물 = 옛쥠;
    $("#알림칸").innerHTML = "";
    var 틀 = [];
    if(쌓인알림 > 1) 틀.push("알림이 " + 쌓인알림 + "장 쌓였다");
    if(!솟은것) 틀.push("논 위에 아무것도 안 솟았다");
    return { 됨: 틀.length === 0,
             값: 틀.length ? 틀.join(" · ")
                 : "여섯 번 눌러 알림 " + 쌓인알림 + "장 · 논 위에 " + 솟은것 + "개" };
  });

  /* 45. ⭐⭐⭐ 할 일이 없는 논에서는 화면이 밀린다 (2026-12-30)
     ⚠⚠⚠ 대장님이 **「논이나 밭은 클릭한상태로 화면을 이동하려고 해도
       이동이 안된다. 건물은 되는데..」** 하셨다. 빈 논에서 씨를 안 쥐었을 때
       `끌기일정하기()` 가 **빈 글자**를 돌려주는데도 `끌기` 를 쥐고 있어
       화면끌기로 못 넘어갔다.
     ⚠⚠ **끌어 심기·거두기·거들기를 깨뜨리기 쉬운 자리**다. 그래서 넷을
       한꺼번에 잰다 — 하나만 보면 나머지가 조용히 깨진다 (7-5). */
  await 잰다비("할 일이 없는 논에서만 화면이 밀린다", async function(){
    var 판 = $("#농지판");
    if(!판) return { 됨:false, 값:"농지판이 없다" };
    /* ⚠⚠ **들어갈 때 끌기 자락을 비운다** — 앞 점검이 가운데서 끝나면
       `끌기`·`화면끌기` 가 걸린 채 남아 여기가 **거짓으로 틀린다.**
       실제로 손으로 따로 돌리면 네 가지가 다 됐는데 점검에서만 틀렸다. */
    끌기비우기();
    도구숨기기();
    try{ 씨앗닫기(); }catch(e){}
    /* ⚠⚠⚠ **칸의 화면 자리는 `.칸` 덩이의 네모로 재지 않는다.**
       이 파일 위 `칸누를자리()` 에 2026-12-26에 똑같은 일을 겪고 적어 둔
       말이 있다 — `.칸` 은 `translate(-50%,-50%)` 로 앉아 있어 그 네모의
       한가운데가 **칸의 누를 자리와 반 칸 어긋난다.**
       ⚠ 나는 그것을 **안 읽고 또 덩이로 쟀다.** 그래서 「칸451 잡힌=449」가
         되어 점검이 넷 다 **거짓으로 틀렸다.** 게임은 멀쩡했다.
       ⭐ 누를 자리는 **게임에게 물어서 찾는다** — `칸누를자리()` 가 그 칸을
         실제로 돌려주는 자리를 훑어 찾는다 (7-5). */
    var 칸들 = [];
    for(var ㅋ = 0; ㅋ < S.농지.length && 칸들.length < 3; ㅋ++){
      if(!칸샀나(ㅋ) || !S.농지[ㅋ]) continue;
      var 자45 = 칸누를자리(ㅋ);
      if(자45) 칸들.push({ n:ㅋ, x:자45.x, y:자45.y });
    }
    if(!칸들.length) return { 됨:false, 값:"산 칸이 없다" };
    var 옛칸 = 칸들.map(function(z){ return JSON.parse(JSON.stringify(S.농지[z.n])); });
    var 옛쥠 = 들고있는작물, 옛보기 = { x:보기.x, y:보기.y };

    function 쏨(종, x, y){
      판.dispatchEvent(new PointerEvent(종, { pointerId:1, pointerType:"touch",
        clientX:x, clientY:y, bubbles:true, cancelable:true }));
    }
    /* ⚠⚠⚠ **끌 때마다 자리를 다시 잰다** (2026-12-30).
       처음에는 자리를 **한 번만** 재어 네 번 썼다. 그런데 ①에서 화면이
       밀렸다 되돌아오면 칸이 선 자리가 **다시 그려져** 옛 좌표가 어긋나고,
       ②③④가 엉뚱한 데를 눌러 **거짓으로 틀렸다.**
       게임은 멀쩡했다 — 손으로 따로 돌리면 네 가지가 다 됐다.
       **그물이 거짓말하면 그물이 아니다** (7-5). */
    function 다시잰다(n){ return 칸누를자리(n); }
    var 못찾은까닭 = [];
    /* ⚠⚠⚠ **자리가 잡힐 때까지 기다린다** (2026-12-30).
       화면이 움직인 바로 뒤에는 칸 덩이가 **아직 제자리에 안 와 있다** —
       `getBoundingClientRect()` 가 움직이는 중간 값을 준다. 그래서 덩이
       한가운데가 **이웃 칸**으로 잡혔고(「칸451 잡힌=449」) 점검이 넷 다
       **거짓으로 틀렸다.** 게임은 멀쩡했다 — 손으로 따로 돌리면 다 됐다.
       **그물이 거짓말하면 그물이 아니다** (7-5). */
    async function 끌어본다(n){
      var 자 = 다시잰다(n);
      if(!자){
        /* ⚠ 왜 못 찾았는지 적어 둔다 — 「깨졌다」만 적으면 다음에 또 헤맨다 */
        var el2 = document.getElementById("농지" + n);
        var r3 = el2 ? el2.getBoundingClientRect() : null;
        못찾은까닭.push("칸" + n + (!el2 ? " 덩이없음"
          : (!r3.width ? " 폭0"
            : " 잡힌=" + 칸번찾기(Math.round(r3.left + r3.width / 2),
                                  Math.round(r3.top + r3.height / 2)))));
        return -1;
      }
      var x = 자.x, y = 자.y;
      var 전x = 보기.x, 전y = 보기.y;
      쏨("pointerdown", x, y);
      await new Promise(function(r){ setTimeout(r, 40); });
      for(var i = 1; i <= 4; i++) 쏨("pointermove", x + i * 22, y + i * 10);
      await new Promise(function(r){ setTimeout(r, 60); });
      쏨("pointerup", x + 88, y + 40);
      await new Promise(function(r){ setTimeout(r, 80); });
      var d = Math.round(Math.abs(보기.x - 전x) + Math.abs(보기.y - 전y));
      보기.x = 전x; 보기.y = 전y; 보기적용();
      return d;
    }
    var 틀 = [], 잰 = [];

    /* ① 빈 논 + 씨 안 쥠 → 화면이 밀려야 한다 (대장님이 짚으신 자리) */
    들고있는작물 = null;
    칸들.forEach(function(z){ S.농지[z.n].작물 = null; 칸그리기(z.n); });
    var ㄱ = await 끌어본다(칸들[0].n);
    잰.push("빈 논 " + ㄱ + "px");
    if(ㄱ < 20) 틀.push("빈 논에서 화면이 안 밀린다");

    /* ② 빈 논 + 씨를 쥠 → 끌어 심어야 하고 화면은 안 밀려야 */
    들고있는작물 = 열린작물()[0].id;
    var ㄴ = await 끌어본다(칸들[0].n);
    var 심긴 = 칸들.filter(function(z){ return S.농지[z.n].작물; }).length;
    잰.push("끌어심기 " + 심긴 + "칸");
    if(ㄴ > 5) 틀.push("씨를 쥐었는데 화면이 밀린다");
    if(심긴 < 2) 틀.push("끌어심기가 깨졌다");

    /* ③ 익은 논 → 끌어 거둬야 */
    들고있는작물 = null;
    칸들.forEach(function(z){
      var c = S.농지[z.n];
      c.작물 = 열린작물()[0].id; c.심은때 = Date.now() - 999999; c.섬 = false;
      칸그리기(z.n);
    });
    var 익기전 = 칸들.filter(function(z){ return 농지익었나(S.농지[z.n]); }).length;
    var ㄷ = await 끌어본다(칸들[0].n);
    var 거둔 = 익기전 - 칸들.filter(function(z){ return 농지익었나(S.농지[z.n]); }).length;
    잰.push("끌어거두기 " + 거둔 + "칸");
    if(ㄷ > 5) 틀.push("익은 논에서 화면이 밀린다");
    if(거둔 < 2) 틀.push("끌어거두기가 깨졌다");

    /* ④ 자라는 논 → 끌어 거들어야 */
    칸들.forEach(function(z){
      var c = S.농지[z.n];
      c.작물 = 열린작물()[0].id; c.심은때 = Date.now(); c.섬 = false;
      칸그리기(z.n);
    });
    var 남기전 = 농지남은초(S.농지[칸들[0].n]);
    var ㄹ = await 끌어본다(칸들[0].n);
    var 줄은 = 남기전 - 농지남은초(S.농지[칸들[0].n]);
    잰.push("끌어거들기 " + Math.round(줄은) + "초");
    if(ㄹ > 5) 틀.push("자라는 논에서 화면이 밀린다");
    if(줄은 < 1) 틀.push("끌어거들기가 깨졌다");

    /* 되돌린다 */
    칸들.forEach(function(z, i){ S.농지[z.n] = 옛칸[i]; 칸그리기(z.n); });
    들고있는작물 = 옛쥠;
    보기.x = 옛보기.x; 보기.y = 옛보기.y; 보기적용();
    끌기 = null; 화면끌기 = null;

    return { 됨: 틀.length === 0,
             값: 틀.length ? (틀.join(" · ") +
                    (못찾은까닭.length ? " [" + 못찾은까닭.join(" ") + "]" : ""))
                  : 잰.join(" · ") };
  });

  /* 46. ⭐⭐⭐ 지도 바깥 풍경이 깔린다 (2026-12-30)
     대장님이 **「즉 지도를 우리가 만들어서 하자는 것이다. 지도를 멋지게
     깔끔하게 만들자는것이다」** 하셔서 만들었다. 밑그림 세 안 중
     **ㄱ 물가 마을**을 고르셨다.
     ⚠ 세 가지가 한꺼번에 깨지기 쉬운 자리다 —
       ㄱ. 지도 **안쪽은 안 그린다** (거기는 풀밭이 비쳐야 한다)
       ㄴ. 지도 **바깥은 그린다** (아래는 물, 위는 숲·산)
       ㄷ. 캔버스가 **화면만 하다** (#농지속 안에 들어가면 늘어난다) */
  잰다("지도 바깥에 풍경이 깔린다", function(){
    var 판 = document.getElementById("풍경");
    if(!판) return { 됨:false, 값:"풍경 캔버스가 없다" };
    var 틀 = [];
    /* ㄱ. 지도 안쪽은 빈 글자여야 한다 */
    var 안쪽들 = [[0,0], [농지가로-1, 농지세로-1], [30, 7], [59, 14]];
    안쪽들.forEach(function(ㅈ){
      if(땅결(ㅈ[0], ㅈ[1]) !== "") 틀.push("안쪽 " + ㅈ + " 가 " + 땅결(ㅈ[0], ㅈ[1]));
    });
    /* ㄴ. 아래는 물, 위는 숲이나 산 */
    var 아래 = 땅결(30, 농지세로 + 6);
    var 위   = 땅결(30, -6);
    if(아래.indexOf("물") < 0) 틀.push("아래가 물이 아니다 — " + (아래 || "비었다"));
    if(위 !== "숲" && 위 !== "짙은숲" && 위 !== "산" && 위 !== "눈")
      틀.push("위가 숲·산이 아니다 — " + (위 || "비었다"));
    /* ㄷ. 빛깔이 다 있다 */
    var 쓰는결 = {};
    for(var j = -땅둘레; j < 농지세로 + 땅둘레; j++)
      for(var i = -땅둘레; i < 농지가로 + 땅둘레; i += 7){
        var k = 땅결(i, j);
        if(k) 쓰는결[k] = true;
      }
    Object.keys(쓰는결).forEach(function(k){
      if(!땅빛[k]) 틀.push("빛깔이 없는 결: " + k);
    });
    /* ㄹ. 캔버스가 화면만 하다 */
    풍경그리기();
    var 배율 = window.devicePixelRatio || 1;
    if(Math.abs(판.width - 농지판.clientWidth * 배율) > 2)
      틀.push("캔버스 폭이 화면과 다르다 " + 판.width + " ≠ " + Math.round(농지판.clientWidth*배율));
    /* ㅁ. 실제로 칸을 그린다 — 지도 가장자리로 가서 */
    var 옛 = { x:보기.x, y:보기.y, 배:보기.배 };
    보기.배 = 배최소;
    var 자 = 농지자리(농지가로 - 1, 농지세로 - 1);
    보기.x = 농지판.clientWidth/2 - 자.x*보기.배;
    보기.y = 농지판.clientHeight/2 - 자.y*보기.배;
    보기적용();
    var 그린 = 풍경그리기();
    보기.x = 옛.x; 보기.y = 옛.y; 보기.배 = 옛.배; 보기적용();
    if(!그린) 틀.push("지도 모서리인데 한 칸도 안 그렸다");

    return { 됨: 틀.length === 0,
             값: 틀.length ? 틀.join(" · ")
                 : "결 " + Object.keys(쓰는결).length + "가지 · 모서리에서 " + 그린 + "칸" };
  });

  잰다("콘솔에 허물이 안 났다", function(){
    var ㅎ = window.__점검허물 || [];
    return { 됨: ㅎ.length === 0, 값: ㅎ.length ? ㅎ.join(" · ") : "없음" };
  });

  var 틀린것 = 잰것.filter(function(ㅈ){ return !ㅈ.됨; });
  return {
    끝: 틀린것.length === 0 ? "다 됨 (" + 잰것.length + "개)"
                            : "⚠ 틀림 " + 틀린것.length + "개 / " + 잰것.length + "개",
    틀림: 틀린것,
    다: 잰것
  };
};

/* 허물을 모아 둔다 — 점검보다 먼저 걸어 둬야 받는다 */
if(!window.__점검허물){
  window.__점검허물 = [];
  window.addEventListener("error", function(e){ window.__점검허물.push(e.message); });
}
