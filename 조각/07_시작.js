
/* ═════════════ 알림 ═════════════ */
function 알림(글, 긴){
  var 칸 = $("#알림칸");
  var el = document.createElement("div");
  el.className = "알림" + (긴 ? " 긴글" : "");
  /* ⚠⚠ **`textContent` 가 아니라 `innerHTML` 이다** (2026-12-25). 보상 글에 퇴비
     그림을 넣고 보니, 알림만 `<img …>` 가 **글자 그대로** 나왔다. 대장님이
     **「거름의 이미지가 교체가 안되었다」** 하신 그 자리다.
     ⚠ 여기 들어오는 글은 **모두 코드가 만든 것**이라 그대로 두어도 된다 —
        플레이어가 적은 글은 한 자도 들어오지 않는다. */
  el.innerHTML = 글;
  칸.appendChild(el);
  setTimeout(function(){ if(el.parentNode) el.parentNode.removeChild(el); },
             긴 ? 5500 : 2500);
}

/* ═════════════ 위 띠 ═════════════ */

/* ⭐⭐ **돈 글자가 스스로 한 치수 줄어든다** (2026-12-25). 대장님이 **「돈을 표현하는
   단위가 4가지인데 그 4가지가 다 들어갈수 있게 해야한다. 물론 처음부터 그렇게 넓게
   하지말고 줄었다가 늘었다가 탄력적으로」** 하셨다.
   ⭐ 자리는 CSS 가 나눈다 — 돈 칸이 먼저 제 글만큼 가져가고, 경험 막대가 남는 만큼
      쓴다(64~132px). 그런데 좁은 화면에서 네 단위가 다 나오면
      (「9,999관 9,999냥 9,999전 9,999푼」) 그것만으로는 **넘친다** — 320px 폭에서 겪었다.
   ⭐ 그래서 넘칠 때만 글자를 **16.5px 에서 11px 까지** 반 픽셀씩 줄인다.
      평소 「30푼」일 때는 손대지 않으므로 **크게 보이는 것은 그대로다.**
   ⚠ `fontSize` 를 먼저 비워야 **짧아졌을 때 도로 커진다** — 안 그러면 한 번 줄어든
      채로 영영 작게 남는다. */
function 돈글자맞추기(){
  var 글 = $("#돈"), 칸 = $("#돈칸"), 위 = $("#위");
  글.style.fontSize = "";
  var 남 = 위.clientWidth - 24 - 74;      /* 양 옆 여백과 사이 틈 · 경험 칸이 가장 좁을 때 */
  for(var 크 = 16.0; 크 >= 11 && 칸.offsetWidth > 남; 크 -= 0.5)
    글.style.fontSize = 크.toFixed(1) + "px";
}

function 위그리기(){
  $("#돈").textContent = 돈글(S.돈);
  돈글자맞추기();
  var 들 = 임시.단계경험(S.단계);
  $("#단계뱃지").textContent = S.단계;
  $("#단계글").textContent = S.경험 + " / " + 들;
  $("#경험막대").style.width = Math.min(100, S.경험/들*100).toFixed(1) + "%";
  퀘스트띠그리기();
}

/* ═════════════ 창고 ═════════════
   ⭐ 거둔 것은 다 창고로 들어간다. 창고는 **마을에 선 건물**이고,
      그것을 눌러도 아래 「창고」 단추를 눌러도 안에 든 것이 뜬다 (2026-12-22).
   ⭐ 창고에서 바로 팔면 **값이 싸고 경험이 안 붙는다.**
      주문으로 보내면 돈도 더 받고 경험도 받는다.
   ⭐ 몇 개 팔지는 **＋·－ 와 슬라이더**로 고른다 (2026-12-22). 처음에는 다 팔게 잡혀 있다. */
var 팔개수 = {};

function 팔개수맞추기(id, 몇){
  /* ⚠ 창고가 비었을 때 1 로 박아두면, 나중에 채워져도 1 에 머문다.
     비었을 때는 **아무것도 기억하지 않는다.** */
  if(몇 <= 0){ 팔개수[id] = undefined; return 0; }
  var 값 = 팔개수[id];
  if(값 === undefined || 값 > 몇) 값 = 몇;
  if(값 < 1) 값 = 1;
  팔개수[id] = 값;
  return 값;
}

function 창고그리기(){
  var 칸 = $("#창고칸");
  if(!칸) return;
  칸.innerHTML = "";
  열린품목().forEach(function(d){
    var 몇 = S.창고[d.id] || 0;
    var 값 = d.값;
    var 고름 = 팔개수맞추기(d.id, 몇);
    var el = document.createElement("div");
    el.className = "창고줄";
    el.innerHTML =
      '<div class="창고윗줄">' +
        '<img src="' + 그림[d.아이콘] + '" alt="">' +
        '<div class="창고속">' +
          '<div class="창고이름">' + d.이름 + '</div>' +
          '<div class="창고셈">' + 몇 + ' / ' + 창고한도() + ' · 한 개 ' + 돈글(값) + '</div>' +
          '<div class="창고막대"><i style="width:' +
            Math.min(100, 몇 / 창고한도() * 100).toFixed(1) + '%"></i></div>' +
        '</div>' +
      '</div>' +
      /* ⚠⚠ **모든 품목은 팔 수 있다** (2026-12-26). 대장님이 **「거름도 판매가능하게
         해라. 모든 품목은 판매가 다 가능하다」** 하셨다. 그날 아침에 거름을 창고로
         옮기면서 내가 **팔기 줄을 막아 두었던 것**을 그대로 되돌렸다.
         ⭐ `쓰는것` 은 이제 **주문·기차가 찾지 않는다**는 뜻만 남는다 (`팔품목()`). */
      (몇
        ? '<div class="창고아랫줄">' +
            '<button class="셈단추" type="button" data-d="-1">－</button>' +
            '<input class="창고슬라이더" type="range" min="1" max="' + 몇 +
              '" value="' + 고름 + '">' +
            '<button class="셈단추" type="button" data-d="1">＋</button>' +
            '<button class="btn 팔기단추" type="button">' +
              고름 + '개 · ' + 돈글(고름 * 값) + ' 팔기</button>' +
          '</div>'
        : '<div class="창고아랫줄 빔">팔 것이 없습니다</div>');

    if(몇){
      var 슬 = el.querySelector(".창고슬라이더");
      function 고치기(새값){
        팔개수[d.id] = Math.max(1, Math.min(몇, 새값));
        슬.value = 팔개수[d.id];
        el.querySelector(".팔기단추").textContent =
          팔개수[d.id] + "개 · " + 돈글(팔개수[d.id] * 값) + " 팔기";
      }
      슬.addEventListener("input", function(){ 고치기(parseInt(슬.value, 10)); });
      el.querySelectorAll(".셈단추").forEach(function(b){
        b.addEventListener("click", function(){
          고치기(팔개수[d.id] + parseInt(b.getAttribute("data-d"), 10));
        });
      });
      el.querySelector(".팔기단추").addEventListener("click", function(){
        팔기(d.id, 팔개수[d.id]);
      });
    }
    칸.appendChild(el);
  });
  /* ⭐ 창고를 올리는 줄은 창고 창 맨 아래에 선다 (창고는 시설 창을 안 쓴다) */
  칸.appendChild(올림줄그리기(건물맵["창고"]));
}


/* ═════════════ ⬆ 시설 올리기 ═════════════
   ⭐ 2026-12-22에 트럭타이쿤의 짜임을 가져왔다.
   ⚠ **올리는 것은 창고와 정미소 둘뿐이다.** 농지는 대장님이 빼라고 하셨다.
   ⚠ 창고는 건물을 눌러도 **창고 창**이 뜨므로, 올리기 줄이 창고 창 안에 선다.
      정미소는 시설 창 안에 선다. 둘 다 그리는 함수는 하나다. */
function 올림지금글(b){
  if(b.id === "창고")
    return "지금 품목마다 " + 창고한도() + "개씩 담습니다. 올리면 " +
           (창고한도() * 올림수치.배수) + "개가 됩니다.";
  var 법 = 공장조리법(b.id)[0];
  if(!법) return "";
  var 배 = 올림배(b.id);
  function 한줄(배){
    return 법.드는.map(function(g){ return 품목맵[g.품목].이름 + " " + (g.양*배); }).join(" · ") +
           " → " + 품목맵[법.주는.품목].이름 + " " + (법.주는.양*배);
  }
  return "지금 한 번에 " + 한줄(배) + " 입니다. 올리면 " +
         한줄(배 * 올림수치.배수) + " 가 됩니다.";
}
function 올림드는글(id){
  var m = 올림재료(id), 조각 = [돈글(올림값(id))];
  if(m.양 > 0) 조각.push(품목맵[m.품목].이름 + " " + m.양 + "개");
  자재정의.forEach(function(z){
    if(m.자재[z.id] > 0) 조각.push(z.아이 + " " + z.이름 + " " + m.자재[z.id] + "개");
  });
  return 조각.join(" · ");
}
/* 가진 것 / 드는 것 — 모자란 것은 빨갛게 */
function 올림가진글(id){
  var m = 올림재료(id), 조각 = [];
  function 칸(글, 가짐, 든다){
    return '<b' + (가짐 < 든다 ? ' class="모자람"' : '') + '>' + 글 + " " + 가짐 + "/" + 든다 + '</b>';
  }
  조각.push(칸(돈알(), S.돈, 올림값(id)));
  if(m.양 > 0) 조각.push(칸(품목맵[m.품목].이름, S.창고[m.품목] || 0, m.양));
  자재정의.forEach(function(z){
    if(m.자재[z.id] > 0) 조각.push(칸(z.아이, S.자재[z.id] || 0, m.자재[z.id]));
  });
  return 조각.join(" · ");
}
function 올림줄그리기(b){
  var el = document.createElement("div");
  el.className = "연구줄 올림줄";
  var 단 = 올림단(b.id), 연 = 올림연구(b.id);
  var 머리 = '<div class="연구이름"><span class="올림표"></span>' + b.올림이름 + ' 올리기' +
             /* ⚠ 창고는 끝이 없으므로 「3 / 5」가 아니라 「3단계」로만 적는다 */
             (단 ? ' <span class="올림단">' + 단 +
                   (b.id === "창고" ? '단계' : ' / ' + 올림수치.최대) + '</span>' : '') +
             '</div>';

  if(!올림열렸나(b.id)){
    el.innerHTML = 머리 +
      '<div class="연구풀이">연구소에서 <b>' + (연 ? 연.이름 : "") +
      '</b> 연구를 마쳐야 올릴 수 있습니다.</div>';
    return el;
  }
  if(올림끝났나(b.id)){
    el.innerHTML = 머리 +
      '<div class="연구풀이">끝까지 올렸습니다. ' + 올림지금글(b) + '</div>';
    return el;
  }
  var 되나 = 올림되나(b.id);
  el.innerHTML = 머리 +
    '<div class="연구풀이">' + 올림지금글(b) + '</div>' +
    '<div class="연구풀이">드는 것 — ' + 올림드는글(b.id) + '</div>' +
    '<div class="연구아래">' +
      '<div class="연구값">' + 올림가진글(b.id) + '</div>' +
      '<button class="btn" type="button"' + (되나 ? "" : " disabled") + '>올리기</button>' +
    '</div>';
  if(되나) el.querySelector("button").addEventListener("click", function(){ 올리기(b.id); });
  return el;
}
function 올리기(id){
  var b = 건물맵[id];
  if(!b || !올림되나(id)) return;
  var m = 올림재료(id);
  S.돈 -= 올림값(id);
  if(m.양 > 0) S.창고[m.품목] -= m.양;
  자재정의.forEach(function(z){
    if(m.자재[z.id] > 0) S.자재[z.id] -= m.자재[z.id];
  });
  S.올림[id] = 올림단(id) + 1;
  저장(); 위그리기(); 창고그리기(); 시설그리기(); 주문그리기();
  알림('<span class="올림표"></span>' + b.이름 + "의 " + b.올림이름 + 를을(b.올림이름) + " 올렸습니다 — " +
       올림단(id) + "단계", true);
}

function 창고열기(){ 해봤다("\uCC3D\uACE0"); 창고그리기(); $("#창고덮개").classList.add("열림"); }
function 창고닫기(){ $("#창고덮개").classList.remove("열림"); }

/* ⚠ 경험은 **안 준다.** 경험은 주문으로 보냈을 때만 붙는다 */
function 팔기(id, 몇){
  var 든 = S.창고[id] || 0;
  몇 = Math.max(1, Math.min(든, 몇 || 0));
  if(!든) return;
  var d = 품목맵[id];
  var 돈 = 몇 * d.값;
  S.창고[id] = 든 - 몇;
  S.돈 += 돈;
  팔개수[id] = undefined;      /* 남은 만큼으로 다시 잡힌다 */
  알림(돈알() + " " + d.이름 + " " + 몇 + "개를 팔아 " + 돈글(돈) + "을 받았습니다");
  저장(); 위그리기(); 창고그리기(); 주문그리기();
}

/* ═════════════ 연구소 ═════════════
   ⭐ 2026-12-22에 **ㄷ + 짓는 데도 돈** 으로 정하셨다.
      1) 단계가 올라야 자리가 보이고, 2) 돈을 내야 지어지고,
      3) 지은 뒤에도 연구마다 돈과 시간이 또 든다. */
var 연시설 = "연구소";

function 시설열기(id){
  연시설 = id || "연구소";
  시설그리기();
  $("#연구덮개").classList.add("열림");
}
function 시설닫기(){ $("#연구덮개").classList.remove("열림"); }

function 시설그리기(){
  var b = 건물맵[연시설];
  var 칸 = $("#연구칸");
  if(!b || !칸) return;
  $("#연구머리").textContent = b.이름;
  칸.innerHTML = "";
  /* ⚠ 안 지은 시설은 지도에 없으므로 이 창이 열릴 일이 없다. 짓기는 건설 창에서 한다 */
  if(!건물지었나(b)){ 시설닫기(); return; }
  if(b.id === "연구소"){
    /* ⚠⚠ **앞 연구를 마쳐야 뜬다** (2026-12-25). 대장님이 **「새로운 작물이 나타나면
       거기에 맞는 떡이 연구소에서 연구가 가능하게 해야한다」** 하셨다.
       ⭐ 옥수수떡 연구는 **옥수수 씨앗**을 마쳐야 보이고, 감자떡 연구는 **감자 씨앗**을
          마쳐야 보인다. 그러니 목록이 한꺼번에 길어지지 않고 **하나씩 나타난다.** */
    연구정의.forEach(function(r){
      if(!연구보이나(r)) return;
      칸.appendChild(연구줄그리기(r));
    });
    return;
  }
  var 법들 = 공장조리법(b.id);
  if(!법들.length){
    칸.innerHTML = '<div class="연구줄"><div class="연구풀이">아직 할 일이 없습니다.</div></div>';
    return;
  }
  /* ⭐ 칸판 → 만들 것 그림 단추 → 칸 늘리기 → 올리기 (2026-12-25) */
  var 판 = 공장칸판그리기(b.id);
  판.appendChild(공장만들것그리기(b.id, 법들));
  판.appendChild(공장칸사기줄(b.id));
  칸.appendChild(판);
  /* ⭐ 올릴 수 있는 공장이면 맨 아래에 올리기 줄이 선다 */
  if(b.올림값) 칸.appendChild(올림줄그리기(b));
}

/* ═════════════ ⚙ 공장 ═════════════
   ⭐ 꿈의마을의 알맹이 — **넣고 기다렸다 받는다** (2026-12-22).
   ⚠⚠ 2026-12-25에 **칸 여럿**이 되었다. 한 칸에 한 가지가 돌아간다.
      · 위에 **만들 것 목록** — 누르면 빈 칸 하나에 들어간다.
      · 아래에 **돌아가는 칸들** — 칸마다 막대와 「받기」.
      · 맨 아래에 **칸 사기** 줄. */
/* ⭐ 칸판 — 칸 열둘을 네모로 나란히 놓는다. 안 산 칸도 흐리게 보여
      **얼마를 더 내면 몇 칸이 되는지** 눈으로 알게 한다. */
function 공장칸판그리기(공장){
  var el = document.createElement("div");
  el.id = "칸판";
  var 수 = 공장칸수(공장), 모두 = 공장칸수치.모두;
  var 글 = '<div class="칸판머리"><span>\u2699 칸</span>' +
           '<span class="셈">' + 공장도는수(공장) + " / " + 수 + " 쓰는 중</span></div>" +
           '<div class="칸들">';
  for(var k = 0; k < 모두; k++){
    if(k >= 수){
      /* 아직 안 산 칸 — 바로 다음 칸이면 값까지 적고 눌러서 살 수 있다 */
      var 다음 = (k === 수);
      var 산다 = 다음 && 공장칸살수있나(공장);
      글 += '<div class="일칸 잠김' + (산다 ? " 살수있다" : "") + '"' +
              (산다 ? ' data-살="1"' : "") + '>' +
              '<div class="잠글">' + 글속그림("자물쇠아이콘") + '</div>' +
              (다음 ? '<div class="잠값">' + 돈글(공장칸값(공장)) + '</div>' : "") +
            '</div>';
      continue;
    }
    var 일 = 공장일(공장, k);
    if(!일){
      글 += '<div class="일칸 빔"><div class="빈글">＋</div></div>';
      continue;
    }
    var r = 조리법맵[일.조리법];
    var 다 = 공장다됐나(공장, k);
    var 남 = 공장남은초(공장, k);
    var 몫 = Math.min(100, (1 - 남 / 일초(일, r)) * 100);
    var 그 = 그림[품목맵[r.주는.품목].아이콘];
    글 += '<div class="일칸 ' + (다 ? "다" : "참") + '" data-칸="' + k + '">' +
            '<img src="' + 그 + '" alt="">' +
            (다
              ? '<div class="다글">받기</div>'
              : '<div class="남은">' + 때글(남) + '</div>' +
                '<div class="칸막대"><i style="width:' + 몫.toFixed(1) + '%"></i></div>') +
          '</div>';
  }
  글 += '</div>';
  el.innerHTML = 글;
  /* 누르면 — 다 된 칸은 받고, 도는 칸은 거든다 */
  el.querySelectorAll(".일칸[data-칸]").forEach(function(d){
    var k = Number(d.getAttribute("data-칸"));
    d.addEventListener("click", function(){
      if(공장다됐나(공장, k)) 공장받기(공장, k);
      else { 공장거들기(공장, k); 저장(); 시설그리기(); }
    });
  });
  var 살 = el.querySelector('.일칸[data-살]');
  if(살) 살.addEventListener("click", function(){ 공장칸사기(공장); });
  return el;
}

/* ⭐ 만들 것 — 그림 단추를 눌러 빈 칸에 건다 */
function 공장만들것그리기(공장, 법들){
  var el = document.createElement("div");
  var 빈 = 공장빈칸(공장);
  var 글 = '<div class="만들것머리">무엇을 만들까요</div><div class="만들것들">';
  법들.forEach(function(r){
    var 된다 = 조리법되나(r) && 빈 >= 0;
    var 그 = 그림[품목맵[r.주는.품목].아이콘];
    var 드 = 조리법드는(r).map(function(g){
      var 가 = S.창고[g.품목] || 0;
      var 글자 = 품목맵[g.품목].이름 + " " + 가 + "/" + g.양;
      return 가 >= g.양 ? 글자 : "<b>" + 글자 + "</b>";
    }).join("<br>");
    글 += '<div class="만들것' + (된다 ? "" : " 못함") + '"' +
            (된다 ? ' data-r="' + r.id + '"' : "") + '>' +
            '<img src="' + 그 + '" alt="">' +
            '<div class="이름">' + r.이름 + " " + 조리법주는(r).양 + '개</div>' +
            '<div class="드는">' + 드 + '</div>' +
            '<div class="때">' + 때글(조리법초(r)) + ' \u00B7 ' + 경험알() + ' ' + 조리법경험(r) + '</div>' +
          '</div>';
  });
  글 += '</div>';
  if(빈 < 0) 글 += '<div class="칸사기"><div class="글">' +
    '<b class="모자람">칸이 다 찼습니다</b> — 다 된 것을 받거나 칸을 늘리십시오.</div></div>';
  el.innerHTML = 글;
  el.querySelectorAll(".만들것[data-r]").forEach(function(d){
    var id = d.getAttribute("data-r");
    d.addEventListener("click", function(){ 공장시작(공장, id); });
  });
  return el;
}

/* 칸 늘리기 — 한 줄로 짧게 */
function 공장칸사기줄(공장){
  var el = document.createElement("div");
  el.className = "칸사기";
  if(공장칸다샀나(공장)){
    el.innerHTML = '<div class="글">칸을 끝까지 늘렸습니다 — <b>' +
      공장칸수치.모두 + '칸</b>입니다.</div>';
    return el;
  }
  /* ⭐ **시설을 더 올려야 열리는 때**는 값을 적어 봐야 소용이 없다 — 올리라고 적는다 */
  if(공장칸단계막혔나(공장)){
    el.innerHTML = '<div class="글">\u2699 지금 레벨에서는 <b>' + 공장칸상한(공장) +
      '칸</b>까지입니다. 시설을 한 단계 더 올리면 <b>' +
      공장칸수치.단계칸[Math.min(올림단(공장) + 1, 공장칸수치.단계칸.length - 1)] +
      '칸</b>까지 늘릴 수 있습니다.</div>';
    return el;
  }
  var 된다 = 공장칸살수있나(공장);
  el.innerHTML =
    '<div class="글">\u2699 <b>' + (공장칸수(공장) + 1) + '번째 칸</b> — ' +
      공장칸드는글(공장) +
      (된다 ? "" : '<br><b class="모자람">' + 공장칸모자란글(공장) + ' 모자랍니다</b>') +
      /* ⭐ 지금 단계에서 몇 칸까지인지 함께 적는다 */
      '<br>지금 레벨에서는 <b>' + 공장칸상한(공장) + '칸</b>까지입니다.' +
      (공장칸수(공장) >= 공장칸수치.돈까지
        ? '<br>' + 공장칸수치.돈까지 + '칸을 넘어서는 칸부터는 자재도 듭니다.' : "") +
    '</div>' +
    '<button class="btn" type="button"' + (된다 ? '' : ' disabled') + '>늘리기</button>';
  if(된다) el.querySelector("button").addEventListener("click", function(){ 공장칸사기(공장); });
  return el;
}

function 공장칸사기(공장){
  if(!공장칸살수있나(공장)) return;
  var 값 = 공장칸값(공장), z = 공장칸자재(공장);
  S.돈 -= 값;
  자재정의.forEach(function(d){ if(z[d.id] > 0) S.자재[d.id] -= z[d.id]; });
  S.공장칸[공장] = 공장칸수(공장) + 1;
  저장(); 위그리기(); 시설그리기();
  알림("\u2699 " + 건물맵[공장].이름 + " 칸을 늘렸습니다 — 모두 " + 공장칸수(공장) + "칸입니다", true);
}

/* ⚠ 아래 셋은 **올린 단계를 적용한 양**(조리법드는)으로 본다 — r.드는 을 바로 쓰지 않는다 */
function 드는글(r){
  return "드는 것 — " + 조리법드는(r).map(function(g){
    return 품목맵[g.품목].이름 + " " + g.양 + "개";
  }).join(" · ");
}
function 가진글(r){
  return 조리법드는(r).map(function(g){
    return 품목맵[g.품목].이름 + " " + (S.창고[g.품목] || 0) + "/" + g.양;
  }).join(" · ");
}
function 조리법되나(r){
  return 조리법드는(r).every(function(g){ return (S.창고[g.품목] || 0) >= g.양; });
}
/* 돌아가는 일이 시작될 때의 배수 — 옛 판에는 없으므로 1로 본다 */
function 일배(일){ return (일 && 일.배) || 1; }

function 공장시작(공장, 조리법){
  var r = 조리법맵[조리법];
  if(!r) return;
  var 칸 = 공장빈칸(공장);
  if(칸 < 0){ 알림("\u2699 빈 칸이 없습니다 — 받거나 칸을 늘리십시오"); return; }
  if(!조리법되나(r)){ 알림(글속그림("창고아이콘") + " " + 드는글(r) + " 가 모자랍니다"); return; }
  조리법드는(r).forEach(function(g){ S.창고[g.품목] -= g.양; });
  if(!Array.isArray(S.공장[공장])) S.공장[공장] = [];
  /* ⭐ **그때의 초를 함께 담는다** — 연구로 줄어든 시간이 적용된 값이다 */
  S.공장[공장][칸] = { 조리법: r.id, 시작: Date.now(), 배: 올림배(공장), 초: 조리법초(r) };
  저장(); 시설그리기(); 창고그리기();
  알림("⚙ " + (칸 + 1) + "번 칸에 " + r.이름 + 를을(r.이름) + " 걸었습니다 — " + 때글(조리법초(r)) + " 걸립니다");
}

function 공장받기(공장, 칸){
  var 일 = 공장일(공장, 칸);
  if(!일 || !공장다됐나(공장, 칸)) return;
  var r = 조리법맵[일.조리법];
  var 줄양 = r.주는.양 * 일배(일);
  var 든 = 창고넣기(r.주는.품목, 줄양);
  if(든 === 0){ 알림(글속그림("창고아이콘") + " 창고가 가득 찼습니다 — 주문을 채우세요"); return; }
  /* ⚠⚠ **만들면 경험을 준다** (2026-12-25에 대장님이 **「경험치를 벼는 1점으로
     현미밥은 2점으로 이런식으로 나중에 나올수록 경험치를 더주고」** 하셨다).
     ⭐ 창고에 다 못 담았으면 **담은 만큼만** 준다. */
  var 경 = Math.max(1, Math.round(조리법경험(r) * 든 / 줄양));
  if(든 < 줄양) 알림(글속그림("창고아이콘") + " 창고가 모자라 " + 든 + "개만 담았습니다");
  else 알림(글속그림("창고아이콘") + " " + 품목맵[r.주는.품목].이름 + " " + 든 + "개를 받았습니다 \u00B7 " + 경험알() + " " + 경);
  S.공장[공장][칸] = null;
  경험넣기(경);
  저장(); 위그리기(); 시설그리기(); 창고그리기(); 주문그리기();
}

/* 아직 안 지은 시설 — 그림과 값, 「짓기」 단추 */
function 짓기(id){
  var b = 건물맵[id];
  if(!b || 건물지었나(b) || !건물열렸나(b)) return;
  /* ⚠⚠ **돈과 자재가 둘 다 있어야 선다** (2026-12-25) */
  if(!지을수있나(id)){ 알림("\uD83E\uDDF1 " + 지음모자란글(id) + " 모자랍니다"); return; }
  S.돈 -= b.값;
  var z = 지음자재(id);
  자재정의.forEach(function(d){ if(z[d.id] > 0) S.자재[d.id] -= z[d.id]; });
  S.지음[id] = true;
  /* ⭐⭐ **지으면 창고까지 길이 저절로 난다** (2026-12-26). 대장님이 **「건물을 지으면
     자동으로 연결을 해주고」**, **「도로비용은 무료다」** 하셨다. */
  var 전길 = Object.keys(S.도로 || {}).length;
  var 깐수 = Math.max(0, 길새로셈() - 전길);
  저장(); 위그리기(); 건물다시보기(); 시설그리기(); 건설그리기();
  바닥그리기();                /* ⭐ 새로 난 길을 바닥에 깐다 */
  농지맞추기();   /* ⭐ 지으면 마을이 넓어지므로 화면을 다시 맞춘다 */
  /* ⭐ 지으면 마을에 바로 서고, 끌어서 옮길 수 있다고 알려준다 */
  알림("\uD83D\uDD28 " + b.이름 + 를을(b.이름) + " 지었습니다" +
       (깐수 > 0 ? " — 창고까지 길도 함께 냈습니다" : "") +
       " — 꾹 눌러 선택하면 끌어서 이동할 수 있습니다", true);
}

/* ═════════════ 🎯 퀘스트 ═════════════
   ⚠⚠ **한 번에 하나씩 차례대로** (2026-12-25에 대장님이 고르셨다).
   ⭐ 띠는 늘 떠 있고, 다 하면 노랗게 바뀐다. 눌러야 받는다 —
      저절로 받아 가면 무엇을 해서 받았는지 모르고 지나간다. */
/* ⭐ 「하는 법」은 글일 수도 **함수**일 수도 있다 — 걸음에 따라 글이 바뀌어야 하는
   할 일(첫 걸음처럼)은 함수로 적는다 */
function 하는법글(q){
  if(!q || !q.하는법) return "";
  return (typeof q.하는법 === "function") ? q.하는법() : q.하는법;
}
/* ⚠ 풀이도 함수일 수 있다 — 수치를 코드에서 끌어오려면 그래야 한다 (`03_정의.js` 참고) */
function 풀이글(q){
  if(!q || !q.풀이) return "";
  return (typeof q.풀이 === "function") ? q.풀이() : q.풀이;
}

/* ═════════════ 👇 할 일이 가리키는 화살표 (2026-12-25) ═════════════
   대장님이 **「논을 클릭하라고 하고 논에 화살표를 보여주면 되는거야」** 하셨다.
   ⭐ **창이 떠 있으면 그 안을 먼저 가리킨다** — 논을 눌러 창이 뜨면 화살표가
      「벼」 항목으로 옮겨가, 두 걸음을 차례로 이끈다.
   ⚠ 가리킬 것이 없으면 **숨긴다.** 엉뚱한 데를 가리키면 없느니만 못하다. */
function 과녁대상(){
  var q = 이번퀘스트();
  if(!q) return null;
  var 띠 = document.getElementById("\uD018\uC2A4\uD2B8\uB760");
  var h = q.할일;
  var 떴 = function(id){
    var d = document.getElementById(id);
    return !!(d && d.classList.contains("\uC5F4\uB9BC"));
  };
  var 몸 = function(골){ return document.querySelector(골); };
  var 단추 = function(id){ return document.getElementById(id); };

  if(퀘스트됐나(q)) return 띠;              /* 다 했으면 받으라고 띠를 가리킨다 */

  /* ── 창이 떠 있으면 그 안 ── */
  if(떴("\uC528\uC557\uB36E\uAC1C")){                     /* 무엇을 심을까요 */
    /* ⚠⚠ **고를 것이 하나뿐이면 화살표를 숨긴다** (2026-12-26). 대장님이
       **「논을 누르면 작물의 종류가 나오는데 노란 삼각형이 왜 자리를 자꾸 이동하는거지」**
       하셨다. 재어보니 한 칸을 심는 사이에 **논 → 창 → 그 논 → 다음 논**으로 세 번 옮겼고,
       그 가운데 **논↔창 왕복은 알려주는 것이 없다** — 창에 벼 하나뿐이라 고를 것이 없다.
       ⭐ 작물이 **둘 이상** 열리면 어느 것인지 알려야 하니 그때는 창 안을 가리킨다. */
    if(h.종류 === "심기")
      return (열린작물().length > 1) ? 몸('#\uC528\uC557\uCE78 .\uC528\uC557[data-id="' + h.작물 + '"]') : null;
    return null;
  }
  if(떴("\uAC74\uC124\uB36E\uAC1C")){                      /* 건설 */
    if(h.종류 === "짓기") return 몸('#\uAC74\uC124\uCE78 .\uAC74\uC124\uC904[data-b="' + h.시설 + '"] button');
    if(h.종류 === "토지") return 몸('#\uAC74\uC124\uCE78 .\uB545\uC904');
    if(h.종류 === "농지칸") return 몸('#\uAC74\uC124\uCE78 .\uB545\uC904:last-of-type');
    return null;
  }
  if(떴("\uC5F0\uAD6C\uB36E\uAC1C"))                      /* 연구소 */
    return (h.종류 === "연구") ? 몸('#\uC5F0\uAD6C\uCE78 .\uC5F0\uAD6C\uC904[data-q="' + h.연구 + '"] button') : null;
  if(떴("\uB36E\uAC1C")){                                   /* 시설 창 */
    if(h.종류 === "시설칸") return 몸('#\uCE78\uD310 .\uC77C\uCE78[data-\uC0B4="1"]');
    return null;
  }
  if(떴("\uCC3D\uACE0\uB36E\uAC1C") || 떴("\uB3C4\uC6C0\uB9D0\uB36E\uAC1C") ||
     떴("\uC124\uC815\uB36E\uAC1C") || 떴("\uD018\uC2A4\uD2B8\uB36E\uAC1C") ||
     떴("\uAD6C\uC5ED\uB36E\uAC1C")) return null;

  /* ── 창이 없으면 마을이나 아래 단추 ── */
  var 단 = function(id){ return document.getElementById(id); };
  var 건 = function(시설){ return S.지음[시설] ? 단("\uAC74\uBB3C_" + 시설) : 단("\uAC74\uC124\uB2E8\uCD94"); };
  if(h.종류 === "심기"){
    if(들고있는작물) return 빈논하나();
    return 빈논하나();
  }
  if(h.종류 === "거두기" || h.종류 === "끌어거두기") return 익은논하나();
  if(h.종류 === "끌어심기") return 빈논하나();
  if(h.종류 === "거들기" || (h.종류 === "해보기" && h.무엇 === "\uAC70\uB4E4\uAE30")) return 자라는논하나();
  if(h.종류 === "모으기"){
    var 법 = 품목만드는법(h.품목);
    if(법) return 건(법.공장);
    return 빈논하나() || 익은논하나();
  }
  if(h.종류 === "짓기") return 단("\uAC74\uC124\uB2E8\uCD94");
  if(h.종류 === "연구") return 건("\uC5F0\uAD6C\uC18C");
  if(h.종류 === "시설칸") return 건(h.시설);
  if(h.종류 === "주문") return 단("\uC8FC\uBB38\uB2E8\uCD94");
  if(h.종류 === "올리기") return 단("\uCC3D\uACE0\uB2E8\uCD94");
  if(h.종류 === "토지" || h.종류 === "농지칸") return 단("\uAC74\uC124\uB2E8\uCD94");
  if(h.종류 === "해보기"){
    if(h.무엇 === "\uCC3D\uACE0") return 단("\uCC3D\uACE0\uB2E8\uCD94");
    if(h.무엇 === "\uC9C0\uB3C4") return 단("\uC9C0\uB3C4\uB2E8\uCD94");
    if(h.무엇 === "\uC62E\uAE40") return 단("\uAC74\uBB3C_\uCC3D\uACE0");
  }
  return null;
}
/* 마을에서 칸 하나를 집어 온다 — 화면에 그려진 것 가운데서 */
function 논하나(걸러){
  for(var n = 0; n < 농지정의.length; n++){
    if(!칸샀나(n)) continue;
    var 칸 = S.농지[n];
    if(!칸 || !걸러(칸)) continue;
    var el = document.getElementById("\uB18D\uC9C0" + n);
    if(el) return el;
  }
  return null;
}
function 빈논하나(){ return 논하나(function(c){ return !c.작물; }); }
function 익은논하나(){ return 논하나(function(c){ return 농지익었나(c); }); }
function 자라는논하나(){ return 논하나(function(c){ return c.작물 && !농지익었나(c); }); }

/* ⭐ **세는** 것이 따로 필요하다 (2026-12-25). 「끌어서 거두기」는 익은 칸이 **둘 이상**
   있어야 몸짓이 성립한다 — 하나만 익으면 끌 것이 없어 낱개로 거두게 된다.
   ⚠ `익은논하나()` 는 덩이 하나를 돌려줄 뿐이라 몇 칸인지 모른다. */
function 논센다(걸러){
  var 셈 = 0;
  for(var n = 0; n < S.농지.length; n++){
    if(!칸샀나(n)) continue;
    var 칸 = S.농지[n];
    if(칸 && 걸러(칸)) 셈++;
  }
  return 셈;
}
function 심긴논수(){ return 논센다(function(c){ return !!c.작물; }); }
function 익은논수(){ return 논센다(function(c){ return 농지익었나(c); }); }
/* 그 품목을 만드는 조리법 — 없으면 밭에서 나는 것이다 */
function 품목만드는법(품){
  for(var i = 0; i < 조리법정의.length; i++)
    if(조리법정의[i].주는.품목 === 품) return 조리법정의[i];
  return null;
}

/* ⚠⚠ **화면 자리를 재는 함수다** — 빌드.py 의 「재도되는함수」에 적혀 있다.
   여기 말고 다른 데서 `getBoundingClientRect` 를 쓰면 빌드가 멈춘다. */
function 과녁화살놓기(){
  var 살 = document.getElementById("\uACFC\uB141\uD654\uC0B4");
  if(!살) return;
  var el = 과녁대상();
  if(!el){ 살.classList.remove("\uB738"); return; }
  /* ⚠⚠ **창이 떠 있으면 그 창 안을 가리킬 때만 세운다** (2026-12-26).
     상점을 열었더니 뒤쪽 논을 가리키던 화살이 **창 위에 떠서 타일을 가렸다.**
     씨앗 창 하나만 고치고 **같은 까닭의 다른 창들을 안 봤다** — 여기서 한꺼번에 막는다. */
  var 열린창 = document.querySelector('[id$="\uB36E\uAC1C"].\uC5F4\uB9BC');
  if(열린창 && !열린창.contains(el)){ 살.classList.remove("\uB738"); return; }
  var r = el.getBoundingClientRect();
  var 틀 = document.getElementById("\uD2C0").getBoundingClientRect();
  if(!r.width || r.bottom < 0 || r.top > 틀.height){ 살.classList.remove("\uB738"); return; }
  살.style.left = (r.left - 틀.left + r.width / 2).toFixed(1) + "px";
  살.style.top  = (r.top  - 틀.top  - 4).toFixed(1) + "px";
  살.classList.add("\uB738");
}

/* ⭐ 그 할 일이 무엇에 대한 것인가 — 띠 왼쪽에 세울 그림 (2026-12-25).
   ⚠ 글보다 그림이 먼저 눈에 들어온다. 찾아보니 다른 농장게임도 할 일마다 그 그림을 세운다.
   ⚠ 그림이 없는 할 일(끌기·지도·창고 보기)은 **이모지**로 둔다 — 억지로 끼우지 않는다. */
function 퀘스트그림(q){
  var h = q.할일;
  /* ⚠ **걸음에 적어 둔 그림이 먼저다.** 거두기·끌기처럼 작물도 품목도 없는 걸음은
     여기서만 그림을 정할 수 있다 — 없으면 죄다 기본 과녁으로 떨어진다 (겪음). */
  if(q.그림 && 그림[q.그림]) return 그림[q.그림];
  var 품 = function(id){ var d = 품목맵[id]; return d ? 그림[d.아이콘] : null; };
  if(h.작물){ var c = 작물맵[h.작물]; if(c) return 품(c.거둠품목); }
  if(h.품목) return 품(h.품목);
  if(h.시설){ var b = 건물맵[h.시설]; if(b && 그림[b.그림]) return 그림[b.그림]; }
  if(h.종류 === "연구"){ var r = 건물맵["\uC5F0\uAD6C\uC18C"]; if(r && 그림[r.그림]) return 그림[r.그림]; }
  /* ⭐⭐ 2026-12-26: **이미 있는 단추 그림을 돌려 쓴다** — 7-4.
     ⚠ 그림을 고르는 자리는 **여기 하나뿐이다.** `퀘스트쪽글()` 은 `textContent` 에
        들어가니 거기에 그림 주소를 돌려주면 **글자로 그대로 나온다** (겪음). */
  if(h.종류 === "\uC8FC\uBB38" && 그림["주문아이콘"]) return 그림["주문아이콘"];
  if(h.무엇 === "\uCC3D\uACE0" && 그림["창고아이콘"]) return 그림["창고아이콘"];
  if((h.종류 === "\uC2DC\uC124\uCE78" || h.종류 === "\uC62C\uB9AC\uAE30") && 그림["건설아이콘"]) return 그림["건설아이콘"];
  if(h.무엇 === "\uC9C0\uB3C4" && 그림["지도아이콘"]) return 그림["지도아이콘"];
  if((h.종류 === "\uB04C\uC5B4\uC2EC\uAE30" || h.종류 === "\uB04C\uC5B4\uAC70\uB450\uAE30") && 그림["끄는손"]) return 그림["끄는손"];
  if(h.무엇 === "\uC62E\uAE40" && 그림["집는손"]) return 그림["집는손"];
  if(h.무엇 === "\uAC70\uB4E4\uAE30" && 그림["거드는손"]) return 그림["거드는손"];
  if(그림["과녁아이콘"]) return 그림["과녁아이콘"];   /* 그 밖은 다 과녁 */
  return null;
}
function 퀘스트쪽글(q){
  var h = q.할일;
  if(h.종류 === "\uD1A0\uC9C0" || h.종류 === "\uB18D\uC9C0\uCE78") return "\u2795";
  if(h.종류 === "\uC2DC\uC124\uCE78" || h.종류 === "\uC62C\uB9AC\uAE30") return "\u2699";
  if(h.무엇 === "\uCC3D\uACE0") return "\uD83C\uDFE0";
  return "\uD83C\uDFAF";
}

function 퀘스트띠그리기(){
  var 띠 = $("#퀘스트띠"); if(!띠) return;
  var 그 = $("#퀘스트그림"), 쪽 = $("#퀘스트쪽"), 참 = $("#퀘스트참"), 참틀 = $("#퀘스트참틀");
  var q = 이번퀘스트();
  if(!q){
  /* ⚠⚠⚠ **`className` 을 통째로 덮지 않는다** (2026-12-26). 전에는
     `띠.className = 「됐다」` 로 적었는데, 그러면 틱이 1초마다 이 줄을 불러
     **펼쳐 둔 「펼침」이 바로 지워졌다** — 누르자마자 다시 접혔다.
     ⭐ 바꾸려는 것만 `classList` 로 건드린다. */
    띠.classList.add("끝"); 띠.classList.remove("됐다");
    /* ⚠ 깃발 그림도 아직 없다 — 과념 그림을 두고 띠를 흐리게 해 끝났음을 알린다 */
    쪽.style.display = "none";
    if(그림["과녁아이콘"]){ 그.src = 그림["과녁아이콘"]; 그.style.display = ""; }
    else { 그.style.display = "none"; 쪽.style.display = ""; 쪽.textContent = ""; }
    $("#퀘스트글").textContent = "할 일을 다 마쳤습니다";
    $("#퀘스트법").innerHTML = "";
    $("#퀘스트몫").textContent = "";
    참틀.style.display = ""; 참.style.width = "100%";
    return;
  }
  var 됐 = 퀘스트됐나(q);
  띠.classList.remove("끝");
  띠.classList.toggle("됐다", 됐);
  /* ⭐⭐ **다 했을 때도 그 걸음의 그림을 그대로 둔다** (2026-12-26).
     ⚠ 전에는 선물 이모지로 바꾸었는데, 7-4가 이모지를 금하고
        **선물 그림이 아직 없어** 그 네모가 통째로 빈다.
     ⭐ 띠가 금빛으로 바뀐 것과 「다 했습니다」는 글이 이미 말해 준다.
     ⏸ 선물 그림을 받으면 여기서 그것을 집으면 된다. */
  var 그림주소 = 퀘스트그림(q);
  if(!그림주소){
    그.style.display = "none"; 쪽.style.display = "";
    쪽.textContent = 퀘스트쪽글(q);
  } else {
    그.src = 그림주소; 그.style.display = ""; 쪽.style.display = "none";
  }
  $("#퀘스트글").textContent = 됐 ? "다 했습니다 — 눌러서 받으세요" : q.이름;
  /* ⭐ **하는 법을 바로 보여준다** — 띠를 눌러야 보이면 알 길이 없다 (2026-12-25) */
  $("#퀘스트법").innerHTML = 됐 ? "" : 하는법글(q);
  과녁화살놓기();
  var 지 = Math.min(퀘스트지금(q), 퀘스트목표(q)), 목 = 퀘스트목표(q);
  /* ⚠ **셈이 숫자로 보여야 한다** — 찾아보니 길잡이들이 입을 모으는 것이다.
     목표가 하나뿐인 할 일(짓기·연구)은 「1/1」이 군더더기라 숫자를 안 적고 막대만 둔다. */
  /* ⚠ 목표가 **하나뿐인 걸음**(짓기·연구·해보기)은 숫자도 막대도 군더더기다 —
     「1/1」은 알려주는 것이 없고, 막대는 끝날 때까지 **늘 비어 있어** 띠만 밋밋해진다.
     그런 걸음은 둘 다 숨기고 **제목과 하는 법 두 줄**로 둔다. */
  var 셀만 = 목 > 1;
  $("#퀘스트몫").textContent = (됐 || !셀만) ? "" : 지 + " / " + 목;
  참틀.style.display = (됐 || 셀만) ? "" : "none";
  참.style.width = (목 > 0 ? Math.round(지 / 목 * 100) : 0) + "%";
}


/* 상으로 무엇을 주는지 한 줄 */
/* ⚠ **「상」이 아니라 「보상」이다** — 2026-12-25에 대장님이
   **「상이라고 하지말고 보상이라고 하자」** 하셨다. 함수 이름도 그렇게 맞췄다. */
/* ⚠⚠ **보상 몫이 함수일 수 있다** (2026-12-25). 대장님이 **「지금 논이 5개 있는데
   거름은 2개만 주었네」** 하셨다. 거름을 **고정 수**로 주니, 논이 늘어난 뒤에는
   심은 칸을 다 익히지 못해 「끌어서 거두기」가 성립하지 않았다.
   ⭐ 그래서 거름은 **그때 심겨 있는 칸 수**만큼 준다 — 몫을 함수로 적을 수 있게 했다. */
function 몫셈(v){ return (typeof v === "function") ? v() : v; }

/* ⭐ **글 안에 넣는 작은 그림** (2026-12-25). 대장님이 **「거름의 이미지가 교체가
   안되었다」** 하셔서 이모지 🌿 를 퇴비 그림으로 바꿨다.
   ⚠ 글자 크기를 따라가게 `em` 으로 적는다 — 어디에 넣어도 글줄에 맞는다. */
/* ⚠⚠ **그림이 없으면 빈 글자를 돌려준다** (2026-12-26). 않으면 `src="undefined"` 가
   되어 **깨진 그림 표시**가 뜼다. 이모지를 걸어낸 열한 군데가 다 여기를 거친다. */
function 글속그림(열쇠){
  if(!그림[열쇠]) return "";
  return '<img class="\uAE00\uC18D\uADF8\uB9BC" src="' + 그림[열쇠] + '" alt="">';
}

function 퀘스트보상글(q){
  var 주 = q.주는, 조각 = [];
  if(주.돈) 조각.push(돈알() + " " + 돈글(주.돈));
  /* ⚠ **경험은 윗줄과 같은 다이아다** (2026-12-25). 대장님이 **「경험치를 표시하는
     이미지가 별이다」** 하셨다. 윗줄은 2026-12-22에 **별에서 다이아로 바꾸셨는데**
     보상 글만 별로 남아 있었다 — 같은 것을 두 가지로 그리고 있었다. */
  if(주.경험) 조각.push(경험알() + " 경험 " + 주.경험);
  if(주.칸) 조각.push(글속그림("논칸") + " 농지 " + 주.칸 + "칸");
  if(주.거름) 조각.push(글속그림("\uAC70\uB984") + " 거름 " + 몫셈(주.거름) + "개");
  if(주.자재) 자재정의.forEach(function(d){
    if(주.자재[d.id] > 0) 조각.push(d.아이 + " " + d.이름 + " " + 주.자재[d.id] + "개");
  });
  return 조각.join(" · ");
}

/* ⭐⭐⭐ **누르면 띠가 아래로 늘어난다** (2026-12-26). 대장님이 **「퀴스트를
   누르면 새로운 창이 뜼고 설명이 나오는것이 아니고 퀴스트창이 아래로
   늘어나고 설명이 보이게 하자」** 하셨다. 덮개 창은 지웠다.
   ⭐⭐ **접은 지 아닌지를 기억한다** — 찾아보니 다른 게임들도 그렇게 한다.
      다음에 들어와도 도로 펼쳐져 때문에 농사를 가리지 않는다. */
function 퀘스트펼쳤나(){ return !!S.퀘펼침; }

function 퀘스트펼치기(){
  S.퀘펼침 = true;
  퀘스트그리기();
  var 띠 = $("#퀘스트띠"); if(띠) 띠.classList.add("펼침");
  저장();
}

function 퀘스트접기(){
  S.퀘펼침 = false;
  var 띠 = $("#퀘스트띠"); if(띠) 띠.classList.remove("펼침");
  저장();
}

function 퀘스트뒤집기(){
  if(퀘스트펼쳤나()) 퀘스트접기(); else 퀘스트펼치기();
}

/* ⚠ 예전 이름들은 여기로 모인다 — 부르는 자리가 남아 있을 수 있다 */
function 퀘스트닫기(){ 퀘스트접기(); }

function 퀘스트그리기(){
  var 칸 = $("#퀘스트펼침"); if(!칸) return;
  /* ⚠ 접혀 있으면 그리지 않는다 — 틱이 1초마다 불러도 헛수고를 안 한다 */
  if(!퀘스트펼쳤나()){ 칸.innerHTML = ""; return; }
  var q = 이번퀘스트();
  if(!q){
    칸.innerHTML = '<div class="퀘풀이">할 일을 다 마쳤습니다. ' +
      '이제는 주문을 맞추고 마을을 넓히며 마음껏 지으십시오.</div>';
    return;
  }
  var 됐 = 퀘스트됐나(q);
  /* ⭐⭐⭐ **윗줄과 겹치는 것은 여기 안 적는다** (2026-12-26).
     띠가 아래로 늘어나는 꿴이라, 제목·하는 법·셀은 **바로 위에 이미 서 있다.**
     두 번씩 적으면 같은 글이 위아래로 나란히 서 띠만 길어진다.
     ⭐ 속에는 **윗줄에 없는 것만** 둔다 — 몇째 걸음인지 · 왜 그런지 · 보상 · 받기. */
  var 새글 =
    '<div class="퀘차례">' + (S.퀘스트 + 1) + " / " + 퀘스트정의.length + '</div>' +
    '<div class="퀘풀이">' + 풀이글(q) + '</div>' +
    '<div class="퀘상"><b>보상</b> — ' + 퀘스트보상글(q) + '</div>' +
    (됐 ? '<button class="btn" id="퀘받기" type="button">보상을 받습니다</button>' : "");
  /* ⚠⚠⚠ **바뀐 것이 없으면 다시 그리지 않는다** (2026-12-25). 대장님이
     **「퀘스트 보상이 보상받기를 누르면 바로 받아지지 않고 다시 눌러야 받아진다」**
     하셨다.
     까닭은 여기였다 — **틱이 1초마다 이 창을 통째로 다시 그려서**, 손가락이 내려갈 때
     누른 단추와 올라갈 때의 단추가 **서로 다른 것**이 된다. 그러면 브라우저가
     눌린 것으로 치지 않는다. 1초 안에 내려갔다 올라가야 겨우 받아졌다.
     ⭐ 글이 똑같으면 손대지 않으므로 단추가 살아 있다. */
  if(칸.innerHTML === 새글) return;
  칸.innerHTML = 새글;
  var 단 = $("#퀘받기");
  if(단) 단.addEventListener("click", 퀘스트받기);
}

/* ⚠ 경험을 넣으면 단계가 올라 **또 다른 알림이 뜬다.** 그래서 상 알림을 먼저 띄운다 */
/* ⚠⚠ **보상으로 농지를 열어 드린다** (2026-12-25에 대장님이
   **「퀘스트를 통해서 농지를 6개 더 주도록」** 하셨다).
   ⭐ **산 토지 안의 빈 칸부터** 차례로 연다 — 처음 토지가 아홉 칸이고 셋을 쓰고
      있으니 여섯 칸이 남아, 사용법을 다 배울 때쯤 그 한 장이 꽉 찬다.
   ⚠ 받은 수를 `S.덤칸` 에 센다. 안 그러면 레벨 상한에 걸려 **그 뒤로 못 사게** 된다. */
function 덤칸주기(수){
  var 준 = 0;
  for(var n = 0; n < 농지정의.length && 준 < 수; n++){
    var d = 농지정의[n];
    if(!토지샀나(d.구역) || 칸샀나(d.번)) continue;
    S.칸[d.번] = true;
    S.덤칸 = (S.덤칸 || 0) + 1;
    준++;
  }
  if(준){
    바닥그리기(); 보이는것만(); 농지그리기();
  }
  return 준;
}

function 퀘스트받기(){
  var q = 이번퀘스트();
  if(!q || !퀘스트됐나(q)) return;
  var 주 = q.주는;
  if(주.돈) S.돈 += 주.돈;
  if(주.자재) 자재정의.forEach(function(d){
    if(주.자재[d.id] > 0) S.자재[d.id] = (S.자재[d.id] || 0) + 주.자재[d.id];
  });
  if(주.칸) 덤칸주기(주.칸);   /* ⭐ 농지를 몇 칸 열어 드린다 (2026-12-25) */
  if(주.거름) 창고넣기("거름", 몫셈(주.거름));
  S.퀘스트++;
  알림("\uD83C\uDF81 " + q.이름 + " — " + 퀘스트보상글(q), true);
  if(주.경험) 경험넣기(주.경험);
  저장(); 위그리기(); 건설그리기(); 창고그리기();
  퀘스트그리기();
  /* ⭐ **받았으면 창을 닫고 마을로 돌아간다** (2026-12-25에 대장님이
     **「보상을 받았으면 퀘스트 창이 닫혀야지」** 하셨다). 창이 그대로 남아 있으면
     다음 걸음의 글만 보일 뿐, 그 걸음을 하려면 어차피 닫아야 한다. */
  퀘스트닫기();
  /* ⭐ 다음 할 일을 바로 알려드린다 */
  var 다음 = 이번퀘스트();
  if(다음) setTimeout(function(){ 알림(글속그림("과녁아이콘") + " 다음 할 일 — " + 다음.이름); }, 1600);
  else setTimeout(function(){ 알림("\uD83C\uDFC1 할 일을 다 마쳤습니다", true); }, 1600);
}

/* ═════════════ 🔨 건설 ═════════════
   ⭐ 2026-12-25에 대장님이 **「건물은 건설메뉴에서 선택해서 짓도록 하면 된다」**,
      **「지도에 흐릿하게 건물을 표시하지 말아라」** 하셔서 만들었다.
   ⚠ 전에는 안 지은 시설이 지도에 흐릿하게 서 있고 그것을 눌러 지었다. */
/* ⚠⚠ **시설을 지으려면 돈과 자재가 둘 다 있어야 한다** (2026-12-25).
   대장님이 **「돈과 재료가 구해지면 바로 완성」** 하셨다.
   ⭐ 셋은 올리기 쪽 `올림드는글`·`올림가진글` 과 같은 짜임이다 — 글 모양을 맞췄다. */
function 지음자재(id){
  var b = 건물맵[id];
  return (b && b.지음자재) || {};
}
function 지음드는글(id){
  /* ⚠ 창고처럼 **처음부터 있는 시설**은 `값` 이 없다 — 0푼으로 적는다 */
  var b = 건물맵[id], z = 지음자재(id), 조각 = [돈글(b.값 || 0)];
  자재정의.forEach(function(d){
    if(z[d.id] > 0) 조각.push(d.아이 + " " + d.이름 + " " + z[d.id] + "개");
  });
  return 조각.join(" · ");
}
function 지음가진글(id){
  var b = 건물맵[id], z = 지음자재(id), 조각 = [];
  function 칸(글, 가짐, 든다){
    return '<b' + (가짐 < 든다 ? ' class="모자람"' : '') + '>' + 글 + " " + 가짐 + "/" + 든다 + '</b>';
  }
  조각.push(칸(돈알(), S.돈, b.값));
  자재정의.forEach(function(d){
    if(z[d.id] > 0) 조각.push(칸(d.아이, S.자재[d.id] || 0, z[d.id]));
  });
  return 조각.join(" · ");
}
function 지을수있나(id){
  var b = 건물맵[id], z = 지음자재(id);
  if(!b || S.돈 < b.값) return false;
  for(var i = 0; i < 자재정의.length; i++){
    var d = 자재정의[i].id;
    if((S.자재[d] || 0) < (z[d] || 0)) return false;
  }
  return true;
}
/* 무엇이 모자란지 한 줄로 — 알림에 쓴다 */
function 지음모자란글(id){
  var b = 건물맵[id], z = 지음자재(id), 조각 = [];
  if(S.돈 < b.값) 조각.push("돈 " + 돈글(b.값 - S.돈));
  자재정의.forEach(function(d){
    var 모 = (z[d.id] || 0) - (S.자재[d.id] || 0);
    if(모 > 0) 조각.push(d.이름 + " " + 모 + "개");
  });
  return 조각.join(" · ");
}

/* ═════════════ 🧱 자재 사기 ═════════════
   ⚠ 2026-12-25에 대장님이 **「자재는 이벤트,퀘스트,특별주문,또는 현금으로 구매」**
      하셨다. 넷째 길 — **돈으로 사기** — 가 여기다.
   ⭐ 건설 화면 맨 위에 선다. 자재를 쓰는 자리가 바로 아래이기 때문이다. */
function 자재사기줄(){
  var el = document.createElement("div");
  el.id = "자재사기";
  var 글 = '<div class="자재머리">' + 글속그림("벽돌아이콘") + ' 자재 — 가진 것과 사는 값</div><div class="자재들">';
  자재정의.forEach(function(d){
    var 된다 = S.돈 >= d.값;
    글 += '<div class="자재항목">' +
            '<div class="자재아이">' + d.아이 + '</div>' +
            '<div class="자재이름">' + d.이름 + '</div>' +
            '<div class="자재셈">' + (S.자재[d.id] || 0) + '개</div>' +
            '<button class="btn 작은" type="button" data-z="' + d.id + '"' +
              (된다 ? '' : ' disabled') + '>' + 돈글(d.값) + '</button>' +
          '</div>';
  });
  글 += '</div><div class="자재밑">퀘스트와 특별 주문으로도 받습니다. ' +
        '돈으로 사는 것이 가장 비쌉니다.</div>';
  el.innerHTML = 글;
  el.querySelectorAll("button[data-z]").forEach(function(b){
    if(!b.disabled) b.addEventListener("click", function(){ 자재사기(b.getAttribute("data-z")); });
  });
  return el;
}

function 자재사기(id){
  var d = null;
  자재정의.forEach(function(x){ if(x.id === id) d = x; });
  if(!d) return;
  if(S.돈 < d.값){ 알림(돈알() + " 돈이 " + 돈글(d.값 - S.돈) + " 모자랍니다"); return; }
  S.돈 -= d.값;
  S.자재[id] = (S.자재[id] || 0) + 1;
  저장(); 위그리기(); 상점그리기(); 건설그리기(); 시설그리기();
  알림(d.아이 + " " + d.이름 + " 한 개를 샀습니다 — " + S.자재[id] + "개가 되었습니다");
}

/* ═════════════ 🏪 상점 (2026-12-26) ═════════════
   대장님이 **「자재가 왜 건설메뉴에 있는거지...? 자재는 상점메뉴에 있어야지」** 하시고,
   이어 **「자재 + 거름 — 돈으로 사는 것을 다 상점에 모은다」** 를 고르셨다.
   그래서 건설 창에 있던 자재 줄을 떼어 여기로 옮기고, **거름도 함께** 들였다.
   ⭐ 무엇이든 **돈으로도 사고 마니로도 산다.**
   ⏸ **마니를 사는 길(실제 결제)은 아직 없다** — 값만 적어 두고 누르면 그렇다고 알린다. */
/* ⚠ 끝에서 화살을 다시 놓는다 — 안 그러면 뒤쪽 논을 가리키던 화살이
   **한 박자 동안 창 위에 떠 있다** (틱이 돌 때까지). */
function 상점열기(){ 상점그리기(); $("#상점덮개").classList.add("열림"); 과녁화살놓기(); }
function 상점닫기(){ $("#상점덮개").classList.remove("열림"); }

/* ⭐ **경험 표시 — 파란 보석 한 알** (2026-12-26) */
function 경험알(){
  return 그림["경험아이콘"] ? '<img class="경험알" src="' + 그림["경험아이콘"] + '" alt="">' : "경험";
}

/* ⭐ **돈 표시 — 돈주머니 그림 한 알** (2026-12-26).
   ⚠ `마니알()` 과 같은 꼴이다 — 글 안에 섞이니 `<img>` 로 돌려준다. */
function 돈알(){
  return 그림["돈아이콘"] ? '<img class="돈알" src="' + 그림["돈아이콘"] + '" alt="">' : "돈";
}

/* ⭐ **마니 표시 — 여의주 그림 한 알** (2026-12-26).
   ⚠ 글 안에 섞여 들어가니 `<img>` 로 돌려준다. 알림도 `innerHTML` 이라 그대로 먹는다.
   ⚠ 그림이 아직 없으면 이모지로 떨어진다 — 그림을 지워도 화면이 안 깨진다. */
function 마니알(큰){
  if(!그림[마니수치.그림키]) return 마니수치.그림;
  return '<img class="마니알' + (큰 ? ' 큰알' : '') + '" src="' + 그림[마니수치.그림키] + '" alt="">';
}

/* ⭐ 지금 보고 있는 갈래 — 「살것」 또는 「마니」 */
var 상점갈래 = "살것";

function 상점그리기(){
  var 칸 = $("#상점칸");
  if(!칸) return;
  칸.innerHTML = "";

  /* ── 지갑 — ⚠ **그 갈래에 쓰는 것만 띄운다** (잘 나가는 상점들이 그렇게 한다) ── */
  var 지갑 = document.createElement("div");
  지갑.className = "상점지갑";
  지갑.innerHTML = (상점갈래 === "살것" ? '<span>' + 돈알() + ' ' + 돈글(S.돈) + '</span>' : '') +
                   '<span>' + 마니알() + ' ' + (S.마니 || 0) + '마니</span>';
  칸.appendChild(지갑);

  /* ── 갈래 탭 ── */
  var 탭줄 = document.createElement("div");
  탭줄.className = "상점탭줄";
  [["살것", 글속그림("바구니아이콘") + " 살 것"], ["마니", 마니알() + " 마니 사기"]].forEach(function(t){
    var b = document.createElement("button");
    b.type = "button";
    b.className = "상점탭" + (상점갈래 === t[0] ? " 고름" : "");
    /* ⚠ `textContent` 면 여의주 `<img>` 가 **글자 그대로** 나온다 (겪음) */
    b.innerHTML = t[1];
    b.addEventListener("click", function(){ 상점갈래 = t[0]; 상점그리기(); });
    탭줄.appendChild(b);
  });
  칸.appendChild(탭줄);

  if(상점갈래 === "살것") 상점살것그리기(칸);
  else                   상점마니그리기(칸);
}

/* 살 것 — 거름 한 칸과 자재 넷을 3열 격자로 */
function 상점살것그리기(칸){
  var 격 = document.createElement("div");
  격.className = "상점격자";
  var 글 = "";

  /* 거름 */
  var 거름셈 = (S.창고 && S.창고["거름"]) || 0;
  글 += '<div class="상점타일">' +
          '<div class="이름">거름</div>' +
          (그림["거름"] ? '<div class="그림"><img src="' + 그림["거름"] + '" alt=""></div>'
                        : '<div class="그림">' + 글속그림("거름") + '</div>') +
          '<div class="셈">창고에 ' + 거름셈 + '개</div>' +
          '<div class="단">' +
            '<button class="btn 작은" type="button" data-ㄷ거름="1">' + 돈글(거름수치.살값) + '</button>' +
            '<button class="btn 작은" type="button" data-ㅁ거름="1">' +
              마니알() + ' ' + 거름수치.마니 + ' · ' + 거름수치.마니개수 + '개</button>' +
          '</div></div>';

  /* 자재 넷 */
  자재정의.forEach(function(d){
    글 += '<div class="상점타일">' +
            '<div class="이름">' + d.이름 + '</div>' +
            '<div class="그림">' + d.아이 + '</div>' +
            '<div class="셈">가진 것 ' + (S.자재[d.id] || 0) + '개</div>' +
            '<div class="단">' +
              '<button class="btn 작은" type="button" data-ㄷ자재="' + d.id + '">' + 돈글(d.값) + '</button>' +
              '<button class="btn 작은" type="button" data-ㅁ자재="' + d.id + '">' +
                마니알() + ' ' + d.마니 + '</button>' +
            '</div></div>';
  });
  격.innerHTML = 글;
  칸.appendChild(격);

  var 풀 = document.createElement("div");
  풀.className = "상점풀이";
  풀.innerHTML = "위 단추는 <b>돈</b>, 아래 단추는 <b>마니</b>입니다. " +
                 "자재는 할 일과 특별 주문으로도 받습니다.";
  칸.appendChild(풀);
  상점단추잇기(칸);
}

/* 마니 사기 — 묶음 넷을 2열 격자로 */
function 상점마니그리기(칸){
  var 격 = document.createElement("div");
  격.className = "상점격자 둘칸";
  var 글 = "";
  마니수치.묶음.forEach(function(k, i){
    var 한개 = Math.round(k.원 / k.마니);
    var 덤   = Math.round((1 - 한개 / 마니수치.원) * 100);
    글 += '<div class="상점타일">' +
            '<div class="이름">' + k.마니 + '마니</div>' +
            '<div class="그림">' + 마니알(true) + '</div>' +
            '<div class="셈">한 개에 ' + 한개 + '원' +
              (덤 > 0 ? '<br><b>' + 덤 + '% 싸게</b>' : '<br>제값') + '</div>' +
            '<div class="단"><button class="btn 작은" type="button" data-묶음="' + i + '">' +
              k.원.toLocaleString("ko-KR") + '원</button></div>' +
          '</div>';
  });
  격.innerHTML = 글;
  칸.appendChild(격);

  var 풀 = document.createElement("div");
  풀.className = "상점풀이";
  풀.innerHTML = "<b>마니</b>는 실제 돈으로 삽니다 — 많이 살수록 한 개 값이 쌉니다.<br>" +
                 "사는 길은 <b>아직 준비 중</b>입니다.";
  칸.appendChild(풀);
  상점단추잇기(칸);
}

/* 격자 안의 단추를 잇는다 */
function 상점단추잇기(칸){
  칸.querySelectorAll("button[data-ㄷ거름]").forEach(function(b){
    b.addEventListener("click", function(){ 거름사기("돈"); });
  });
  칸.querySelectorAll("button[data-ㅁ거름]").forEach(function(b){
    b.addEventListener("click", function(){ 거름사기("마니"); });
  });
  칸.querySelectorAll("button[data-ㄷ자재]").forEach(function(b){
    b.addEventListener("click", function(){ 자재사기(b.getAttribute("data-ㄷ자재")); });
  });
  칸.querySelectorAll("button[data-ㅁ자재]").forEach(function(b){
    b.addEventListener("click", function(){ 마니로자재사기(b.getAttribute("data-ㅁ자재")); });
  });
  칸.querySelectorAll("button[data-묶음]").forEach(function(b){
    b.addEventListener("click", function(){ 알림(마니알() + " 마니를 사는 길은 아직 준비 중입니다"); });
  });
}

/* 거름 사기 — 돈이면 한 개, 마니면 묶음으로 */
function 거름사기(무엇){
  var 몇 = 1;
  if(무엇 === "마니"){
    if((S.마니 || 0) < 거름수치.마니){
      알림(마니알() + " 마니가 " + (거름수치.마니 - (S.마니 || 0)) + " 모자랍니다"); return;
    }
    몇 = 거름수치.마니개수;
  } else {
    if(S.돈 < 거름수치.살값){
      알림(돈알() + " 돈이 " + 돈글(거름수치.살값 - S.돈) + " 모자랍니다"); return;
    }
  }
  /* ⚠ 거름도 품목이라 **창고 한도**에 걸린다 — 넘치면 사지 않는다 */
  var 든것 = (S.창고 && S.창고["거름"]) || 0;
  if(든것 + 몇 > 창고한도()){
    알림(글속그림("창고아이콘") + " 창고가 모자랍니다 — 거름을 " + (창고한도() - 든것) + "개까지 더 담을 수 있습니다");
    return;
  }
  if(무엇 === "마니") S.마니 -= 거름수치.마니;
  else                S.돈   -= 거름수치.살값;
  창고넣기("거름", 몇);
  저장(); 위그리기(); 상점그리기(); 창고그리기();
  알림(글속그림("거름") + " 거름 " + 몇 + "개를 샀습니다 — " + ((S.창고["거름"] || 0)) + "개가 되었습니다");
}

/* 자재를 마니로 사기 */
function 마니로자재사기(id){
  var d = null;
  자재정의.forEach(function(x){ if(x.id === id) d = x; });
  if(!d) return;
  if((S.마니 || 0) < d.마니){
    알림(마니알() + " 마니가 " + (d.마니 - (S.마니 || 0)) + " 모자랍니다"); return;
  }
  S.마니 -= d.마니;
  S.자재[id] = (S.자재[id] || 0) + 1;
  저장(); 위그리기(); 상점그리기(); 건설그리기(); 시설그리기();
  알림(d.아이 + " " + d.이름 + " 한 개를 샀습니다 — " + S.자재[id] + "개가 되었습니다");
}

/* ⚠⚠ **땅은 「건설」 맨 위에 둔다** (2026-12-25). 대장님이
   **「농지구매도 건설에 두고 건설에서 농지를 선택하면 그때 +를 보이게 하자」**,
   이어서 **「토지구매도 그렇게 하는것이 좋겠다 단 건설메뉴를 선택하면
   맨위에 있어야 한다」** 하셨다.
   ⭐ 누르면 마을에 그 ＋ 팻말만 뜨고 건설 창이 닫힌다. 다시 누르면 꺼진다.
   ⚠ 수치를 손으로 적지 않는다 — `다음토지값()` · `다음칸값()` 에서 끌어온다. */
function 땅줄그리기(무엇){
  var 토지 = (무엇 === "토지");
  var el = document.createElement("div");
  el.className = "땅줄" + (사기모드 === 무엇 ? " 고름" : "");
  var 값   = 토지 ? 다음토지값() : 다음칸값();
  var 그림키 = 토지 ? "바닥_온대" : "논";
  var 이름 = 토지 ? "토지 구매" : "농지 구매";
  var 풀이 = 토지
    ? "마을을 한 장 넓힙니다 — 땅 " + (구역칸 * 구역칸) + "칸 자리가 열립니다. " +
      "지금 가진 땅에 <b>맞닿은 곳</b>만 살 수 있습니다."
    : "산 토지 안에 논을 한 칸씩 놓습니다. 작물은 산 칸에만 심습니다.";
  /* 드는 것 — 토지는 자재도 든다 */
  var 드는 = [돈글(값)];
  if(토지){
    var z = 토지자재();
    자재정의.forEach(function(d){
      if(z[d.id] > 0) 드는.push(d.아이 + " " + d.이름 + " " + z[d.id] + "개");
    });
  }
  var 된다 = 토지 ? 토지살수있나() : (S.돈 >= 값 && 칸남은수() > 0);
  var 셈 = 토지
    ? "토지 " + 토지산수() + " / " + (구역가로 * 구역세로) + "장"
    : "논 " + 칸연수() + "칸 · 더 살 수 있는 칸 " + 칸남은수() + "개";
  el.innerHTML =
    '<img src="' + 그림[그림키] + '" alt="">' +
    '<div class="땅속">' +
      '<div class="땅이름">' + 이름 + '</div>' +
      '<div class="땅풀이">' + 풀이 + '</div>' +
      '<div class="땅값' + (된다 ? '' : ' 모자람') + '">드는 것 — ' + 드는.join(" · ") + '</div>' +
      '<div class="땅풀이">' + 셈 + '</div>' +
    '</div>' +
    '<button class="땅단추" type="button">' + (사기모드 === 무엇 ? "끝내기" : "선택") + '</button>';
  el.addEventListener("click", function(){
    사기모드켜기(무엇);
    if(사기모드) 건설닫기();
    else 건설그리기();
  });
  return el;
}

/* ⭐⭐ **길 고치기 줄** (2026-12-26). 대장님이 **「플레이어가 수정을 할 수 잇게
   하자. 도로비용은 무료다」** 하셨다. 누르면 건설 창을 닫고 길 고치는 판으로 간다. */
function 길줄그리기(){
  var el = document.createElement("div");
  el.className = "건설줄";
  var 깔린수 = Object.keys(S.도로 || {}).length;
  el.innerHTML =
    '<div class="건설속">' +
      '<div class="건설이름">길 고치기</div>' +
      '<div class="건설풀이">트럭이 다니는 길입니다. 건물을 지으면 창고까지 저절로 ' +
        '이어지고, 마음에 안 들면 여기서 고칩니다. 길이 끊긴 집에는 주문을 못 보냅니다.</div>' +
      '<div class="건설값">드는 것 — <b>공짜</b> · 지금 깔린 길 ' + 깔린수 + '칸</div>' +
    '</div>' +
    '<button class="btn" type="button">고치기</button>';
  el.querySelector("button").addEventListener("click", function(){
    건설닫기();
    도로모드켜기();
  });
  return el;
}

function 건설그리기(){
  var 칸 = $("#건설칸"); if(!칸) return;
  칸.innerHTML = "";
  /* ⭐ 토지가 맨 위, 그 다음 농지 — 대장님이 그 차례로 정하셨다 */
  if(!토지다샀나()) 칸.appendChild(땅줄그리기("토지"));
  칸.appendChild(땅줄그리기("농지"));
  칸.appendChild(길줄그리기());        /* ⭐ 길 고치기 (2026-12-26) */
  /* ⚠ 2026-12-26에 **자재 줄을 상점으로 옮겼다** — 대장님이 「자재는 상점메뉴에
     있어야지」 하셨다. `자재사기줄()` 은 이제 아무도 안 부른다. 되돌릴 때를 두고 남겨 둔다. */
  var 들 = 지을것들();
  if(!들.length){
    var 빔 = document.createElement("div");
    빔.id = "건설빔";
    빔.innerHTML = '지을 수 있는 시설을 다 지었습니다.<br>' +
                   '레벨이 오르거나 연구를 마치면 새 시설이 열립니다.';
    칸.appendChild(빔);   /* ⚠ 다 지었어도 **자재와 땅은 살 수 있어야** 한다 */
    return;
  }
  들.forEach(function(b){
    var 열림 = 건물열렸나(b);
    var 된다 = 지을수있나(b.id);
    var el = document.createElement("div");
    el.className = "건설줄" + (열림 ? "" : " 잠김");
    el.setAttribute("data-b", b.id);     /* ⭐ 화살표가 이 시설을 집는다 */
    el.innerHTML =
      '<img src="' + 그림[b.그림] + '" alt="">' +
      '<div class="건설속">' +
        '<div class="건설이름">' + b.이름 + '</div>' +
        '<div class="건설풀이">' + (b.풀이 || "") + '</div>' +
        (열림
          ? '<div class="건설값">드는 것 — ' + 지음드는글(b.id) + '</div>' +
            '<div class="건설값' + (된다 ? '' : ' 모자람') + '">' + 지음가진글(b.id) + '</div>' +
            (된다 ? '' : '<div class="건설값 모자람">' + 지음모자란글(b.id) + ' 모자랍니다</div>')
          : '<div class="건설잠김">' + 건설잠김글(b) + '</div>') +
      '</div>' +
      (열림 ? '<button class="btn" type="button"' + (된다 ? '' : ' disabled') + '>짓기</button>' : '');
    var 단 = el.querySelector("button");
    if(단) 단.addEventListener("click", function(){ 짓기(b.id); });
    칸.appendChild(el);
  });
}
function 건설잠김글(b){
  if(b.열림기술 && !기술있나(b.열림기술)){
    var r = 연구맵[b.열림기술];
    return 글속그림("자물쇠아이콘") + " 연구소에서 " + (r ? r.이름 : b.열림기술) + " 연구를 마쳐야 합니다";
  }
  /* ⚠ 2026-12-25까지는 여기에 「N단계에 열립니다」가 있었다. 대장님이
     **「건물이든 토지든 레벨에 제한을 두지 말아라」** 하셔서 건물에서 단계를 걷어냈다.
     이제 건물을 막는 것은 **연구**뿐이다. */
  return 글속그림("자물쇠아이콘") + " 아직 열리지 않았습니다";
}
function 건설열기(){ 건설그리기(); $("#건설덮개").classList.add("열림"); }
function 건설닫기(){ $("#건설덮개").classList.remove("열림"); }

/* 연구 하나 — 아직 / 하는 중 / 마쳤다 */
function 연구줄그리기(r){
  var el = document.createElement("div");
  el.className = "연구줄";
  el.setAttribute("data-q", r.id);     /* ⭐ 화살표가 이 연구를 집는다 */
  /* ⭐ **단계가 있는 연구는 이름 뒤에 몇 단계인지 붙인다** (2026-12-25) */
  var 머리 = '<div class="연구이름">' + r.이름 +
               (r.단계 ? ' <span class="연구단계">' + r.단계 + '단계</span>' : '') + '</div>' +
             '<div class="연구풀이">' + r.풀이 + '</div>';
  if(연구마쳤나(r.id)){
    el.innerHTML = 머리 + '<div class="연구아래"><div class="연구끝">마쳤습니다</div></div>';
    return el;
  }
  /* ⚠⚠ **기다리는 중이라는 상태가 없다** (2026-12-25) — 아직 / 마쳤다 둘뿐이다 */
  var 돈모자람 = S.돈 < r.값;
  el.innerHTML = 머리 +
    '<div class="연구아래">' +
      '<div class="연구값">' + 돈글(r.값) + '</div>' +
      '<button class="btn" type="button"' + (돈모자람 ? " disabled" : "") + '>연구하기</button>' +
    '</div>' +
    (돈모자람 ? '<div class="못함">돈이 ' + 돈글(r.값 - S.돈) + ' 모자랍니다</div>' : '');
  if(!돈모자람) el.querySelector("button").addEventListener("click", function(){ 연구하기(r.id); });
  return el;
}

/* ⚠⚠ **돈을 내면 그 자리에서 끝난다** (2026-12-25).
   대장님이 **「돈을 입금하면 연구는 바로 완료」** 하셨다. */
function 연구하기(id){
  var r = 연구맵[id];
  if(!r || S.연구[id]) return;
  if(S.돈 < r.값){ 알림(돈알() + " 돈이 " + 돈글(r.값 - S.돈) + " 모자랍니다"); return; }
  S.돈 -= r.값;
  S.연구[id] = true;
  저장(); 위그리기(); 시설그리기();
  건물다시보기();   /* 기술로 열리는 시설 자리가 드러난다 */
  창고그리기();     /* 기술로 열리는 품목이 창고에 나온다 */
  건설그리기();
  알림("\uD83D\uDD2C " + r.이름 + " 연구를 마쳤습니다", true);
}

/* ═════════════ 도움말 ═════════════
   ⭐ 하는 법만 적지 않는다. **벼농사와 쌀 이야기**를 함께 담는다 (2026-12-22).
   ⚠ 글 속의 수는 `임시` 와 `작물정의` 에서 가져온다 — 수치를 고치면 도움말도 따라 바뀐다. */
/* 공장 하나가 만드는 것들을 줄줄이 적는다 — 수치를 고치면 도움말도 따라 바뀐다 */
/* ⭐ **도움말 밑에 다는 「더 찾아보기」 줄** (2026-12-25).
   ⚠ 대장님이 **「이미지는 링크를 달고..계단식논이 강원도 어디의 논이미지를 사용한다거나」**
      하셨다. 그래서 글만 적지 않고 **실제 그 논을 볼 수 있는 자리**를 링크로 건다.
      링크 글에는 **어느 고장 논인지 이름을 꼭 넣는다** — 「계단식 논 사진」이 아니라
      「경남 남해 가천마을 다랑이논 사진」이라고 적어야 어디를 보는지 아신다.
   ⚠ 글 안에 href 가 섞이므로 작은따옴표로 적는다 — 바깥이 큰따옴표다. */
function 도움말자료(목록){
  return "<div class='도움자료'><b>더 찾아보기</b><br>" +
    목록.map(function(한){
      return "<a href='" + 한[1] + "' target='_blank' rel='noopener'>" + 한[0] + "</a>";
    }).join("<br>") + "</div>";
}

/* ⭐ **시설마다 무엇을 만드는지 끌어온다** (2026-12-25).
   ⚠ 시설을 새로 만들면 **여기를 고칠 일이 없다** — 건물정의와 조리법정의를 읽어 저절로 는다.
      덧말(그 음식이 어떤 것인지)만 아래 `덧말` 에 한 줄 적어 주면 된다. */
/* ⭐ **논 학습 다섯 토막**을 한 항목에 담는다 (2026-12-25).
   ⚠ 항목으로 쪼개지 않는 까닭은 대장님이 **「도움말은 큰거위주로 … 나머지는 검색으로」**
      하셨기 때문이다. 글은 그대로 두었으므로 「다랑이」·「메탄」·「벽골제」로 다 찾힌다. */
function 도움말논글(){
  return [
    { 머리: "논에 물을 대는 까닭",
      글: "논은 <b>물을 가두어 벼를 기르는 땅</b>입니다. 밭과 가르는 것은 작물이 아니라 " +
          "<b>물</b>입니다. 땅을 평평하게 고른 뒤 둘레에 <b>논둑</b>을 쌓아 물이 빠지지 않게 " +
          "가둡니다. 물 깊이는 보통 <b>3~5cm</b>이고, 모를 심은 직후에는 더 얕게 댑니다.<br>" +
          "물을 가두면 세 가지 이득이 있습니다.<br>" +
          "<b>하나, 잡초가 안 자랍니다.</b> 물에 잠기면 대부분의 풀은 뿌리가 숨을 못 쉬어 " +
          "죽습니다. 벼만은 줄기 속에 <b>통기조직</b>이라는 공기 통로가 있어 잎에서 뿌리까지 " +
          "산소를 내려보냅니다. 물속에서도 숨을 쉬는 셈입니다. 그래서 물을 대는 것만으로 " +
          "김매기가 크게 줄어듭니다.<br>" +
          "<b>둘, 물이 온도를 지켜줍니다.</b> 물은 흙보다 천천히 데워지고 천천히 식습니다. " +
          "봄 늦추위와 한여름 더위를 물이 받아냅니다.<br>" +
          "<b>셋, 땅심이 안 떨어집니다.</b> 보통 밭은 같은 작물을 이어 지으면 수확이 줄어 " +
          "돌려짓기를 해야 하는데, 논은 물과 함께 흘러드는 흙과 양분이 해마다 보충되어 " +
          "<b>같은 자리에서 수백 년을 이어 지을 수 있습니다.</b> 논농사가 많은 인구를 " +
          "먹여 살린 까닭이 여기에 있습니다.<br>" +
          도움말자료([["논이란 무엇인가 — 한국민족문화대백과사전", "https://encykorea.aks.ac.kr/Article/E0013007"],
                      ["물을 대는 일(관개) — 한국민족문화대백과사전", "https://encykorea.aks.ac.kr/Article/E0004735"]]) },

    { 머리: "우리나라 논의 역사",
      글: "물을 대는 논농사는 <b>청동기 시대</b>부터 시작된 것으로 봅니다. 삼국시대 중후반에 " +
          "물을 가두고 나누는 기술이 자리잡으면서 논이 크게 퍼졌고, 백제의 <b>벽골제</b>가 " +
          "대표적인 저수지입니다. 물을 막아 대는 <b>보(洑)</b>라는 글자는 " +
          "<b>536년 영천 청제비</b>에 처음 나옵니다.<br>" +
          "하늘에서 내리는 비만 바라보는 논을 <b>천수답</b>이라 합니다. 비가 안 오면 한 해 " +
          "농사를 통째로 버립니다. 저수지와 보를 갖춰 언제든 물을 댈 수 있는 논이 " +
          "<b>수리안전답</b>입니다. 1985년에 수리안전답이 전체 논의 <b>71%</b>에 이르렀고, " +
          "지금도 물을 대는 논의 <b>70%쯤이 저수지에 기댑니다.</b><br>" +
          "논을 네모반듯하게 다시 구획하는 일을 <b>경지정리</b>라 합니다. 일제강점기에 " +
          "시작되어 광복 때까지 <b>4만 3천㏊</b>가 끝났고, 1960년대에 국책사업이 되었습니다. " +
          "바둑판처럼 반듯해지면서 기계가 들어갈 수 있게 되어 지금은 벼농사 기계화율이 " +
          "<b>99%</b>에 이릅니다.<br>" +
          "<span class=\"살핌\"></span>다만 그 대가도 있습니다. 논두렁과 물길이 단순해지면서 <b>매화마름</b>과 " +
          "<b>물여뀌</b> 같은 논 생물이 희귀종·멸종위기종이 되었습니다.<br>" +
          도움말자료([["저수지 — 한국민족문화대백과사전", "https://encykorea.aks.ac.kr/Article/E0049099"],
                      ["경지정리사업 — 한국민족문화대백과사전", "https://encykorea.aks.ac.kr/Article/E0002943"]]) },

    { 머리: "평야의 논과 산지의 논",
      글: "같은 우리나라 논이라도 <b>평야</b>에 있느냐 <b>산지</b>에 있느냐에 따라 " +
          "농사 방법이 아주 다릅니다.<br><br>" +
          "<b>평야의 논 — 전북 김제평야</b><br>" +
          "동진강과 만경강이 실어 나른 흙이 쌓여 생긴 땅입니다. 해발고도가 <b>5~6m</b>로 " +
          "낮고 평평하며, 흙은 모래가 섞인 <b>사질양토</b>라 물을 머금는 힘이 커서 벼농사에 " +
          "알맞습니다. 한 배미가 넓어 <b>트랙터와 콤바인이 그대로 들어갑니다.</b> " +
          "물은 저수지에서 큰 물길을 따라 흘러들어와, 한 사람이 많은 논을 지을 수 있습니다. " +
          "삼국시대 벽골제부터 물을 대던 곳이라 우리나라에서 가장 먼저 근대 수리시설을 " +
          "갖추었습니다.<br><br>" +
          "<b>산지의 논 — 경남 남해 가천마을 다랑이논</b><br>" +
          "평지가 없으면 <b>산비탈을 깎아 계단으로 만듭니다.</b> 이렇게 만든 작은 논을 " +
          "<b>다랑이논</b>(다랑논)이라 합니다. 삿갓을 덮어 놓으면 보이지 않을 만큼 작다 하여 " +
          "<b>삿갓배미</b>라고도 부릅니다. 남해 가천마을은 설흘산과 응봉산 비탈에 " +
          "<b>100여 층</b>이 쌓여 있고, 2005년 1월 3일 <b>명승</b>으로 지정되었습니다.<br>" +
          "한 뼘이라도 넓히려고 돌을 <b>수직에 가깝게</b> 쌓아 올렸는데, 그 돌은 모두 뒷산에서 " +
          "주워 온 것입니다. 기계가 못 들어가는 비탈은 지금도 사람 손으로 짓고, 더 가파른 " +
          "자리는 묵혀 둡니다. 벼와 마늘로 <b>한 해 두 번</b> 거둡니다.<br><br>" +
          /* ⚠⚠ **논의 종류는 이름만 늘어놓는다** (2026-12-25). 대장님이
             **「구들장논 이름만 있으면 된다. 설명은 링크로.
             논의 종류에 계단식논,구들장논 이렇게만 있으면 된다」** 하셨다.
             ⚠ 풀이를 여기 적지 말고 아래 **「더 찾아보기」 링크로 넘긴다.** */
          "<b>논의 종류</b><br>" +
          "계단식논(다랑이논) · 구들장논 · 천수답 · 수리안전답<br><br>" +
          "<span class=\"짚\"></span><b>정리하면</b> — 평야는 <b>넓게 모아 기계로</b> 짓고, 산지는 <b>잘게 쪼개 손으로</b> " +
          "짓습니다. 평야는 물을 끌어오기 쉽지만, 산지는 위 논에서 아래 논으로 물을 " +
          "차례차례 흘려보내야 해서 <b>물을 나누는 차례</b>가 마을의 약속으로 정해져 있습니다.<br>" +
          도움말자료([["전북 김제평야 사진과 설명 — 한국민족문화대백과사전", "https://encykorea.aks.ac.kr/Article/E0010465"],
                      ["경남 남해 가천마을 다랑이논 사진과 설명 — 한국민족문화대백과사전", "https://encykorea.aks.ac.kr/Article/E0069813"],
                      ["전남 완도 청산도 구들장논 — 한국농정신문", "http://www.ikpnews.net/news/articleView.html?idxno=49594"]]) },

    { 머리: "세계의 논 — 계단식 논",
      글: "산비탈을 계단으로 깎아 논을 만드는 것은 우리나라만의 일이 아닙니다. " +
          "<b>평지가 없으면 산을 깎아서라도 논을 만든다</b> — 그만큼 논이 주는 이득이 " +
          "컸다는 뜻입니다.<br><br>" +
          /* ⚠ 나라마다 **무엇인지만 한두 줄**로 적고 풀이는 링크로 넘긴다 (2026-12-25) */
          "<b>필리핀 바나우에</b> — 이푸가오 사람들이 <b>2,000년 전</b>부터 깎아 온 " +
          "계단식 논입니다.<br>" +
          "<b>인도네시아 발리 수박(subak)</b> — 마을끼리 물 받는 <b>차례</b>를 정해 나누는 " +
          "농법으로, 그 차례를 <b>물 사원의 사제</b>가 정합니다.<br>" +
          "<b>중국 윈난 위안양·광시 룽지</b> — 하니족이 산 전체를 계단으로 깎은 논입니다.<br>" +
          "<b>일본 시라카와고·고카야마</b> — 손 모은 모양의 <b>합장조</b> 지붕 집과 계단식 " +
          "논이 함께 세계유산입니다.<br>" +
          도움말자료([["필리핀 바나우에 계단식 논 사진 — 위키백과(영어)", "https://en.wikipedia.org/wiki/Banaue_Rice_Terraces"],
                      ["발리 수박 물 나누기 — 위키백과(영어)", "https://en.wikipedia.org/wiki/Subak_(irrigation)"]]) },

    { 머리: "논이 쌀만 내놓지 않습니다",
      글: "논에 가둔 물은 <b>빗물을 잠시 붙잡아 두는 저수지</b> 노릇을 합니다. 한 자료는 " +
          "논 1㏊가 해마다 홍수 <b>2,944톤</b>을 조절하고 지하수 <b>4,143톤</b>을 채우며 " +
          "이산화탄소 <b>21.9톤</b>을 빨아들인다고 셈했습니다. 다만 이 수치는 오래된 " +
          "추정이라 지금 숫자로 그대로 쓰기는 어렵습니다.<br>" +
          "반대쪽도 있습니다. 물에 잠긴 흙은 산소가 끊겨 <b>환원 상태</b>가 되고, 그 속에서 " +
          "메탄 생성균이 활발해져 <b>메탄</b>이 나옵니다. 메탄은 나오는 양은 적어도 " +
          "온난화에 미치는 힘이 이산화탄소의 <b>약 28배</b>입니다.<br>" +
          "그래서 요즘은 벼가 자라는 단계에 맞춰 논물을 여러 번 빼는 <b>다중 물떼기</b>를 " +
          "씁니다. 농촌진흥청은 늘 물을 대어 두는 것보다 메탄이 <b>최대 44.0%</b> 준다고 " +
          "밝혔습니다. 마른 논에서 써레질을 하는 방법도 연구되어, 메탄이 <b>7~9%</b> 줄면서 " +
          "쌀 수확량과 단백질 함량에는 차이가 없었습니다.<br>" +
          "<span class=\"짚\"></span>논은 밥상만 채우는 것이 아니라 <b>물을 다스리고 공기를 고르는 땅</b>이기도 " +
          "합니다. 동시에 메탄이라는 숙제도 안고 있어서, 물을 어떻게 대느냐가 " +
          "앞으로 더 중요해집니다.<br>" +
          도움말자료([["마른논 써레질과 메탄 줄이기 — 농촌진흥청", "https://www.rda.go.kr/board/board.do?mode=view&prgId=day_farmprmninfoEntry&dataNo=100000802169"]]) }
  ].map(function(d){
    return "<b>" + d.머리 + "</b><br>" + d.글;
  }).join("<br><br>");
}

/* ⭐ **작물마다 무엇을 어떻게 심는지 끌어온다** (2026-12-25).
   ⚠ 작물을 새로 만들면 **여기를 고칠 일이 없다** — 작물정의를 읽어 저절로 는다.
      그 작물에 덧붙일 이야기만 아래 `덧말` 에 한 줄 적어 주면 된다. */
function 도움말작물글(){
  var 덧말 = {
    벼: "물을 댄 <b>논</b>에서 자랍니다. 거두면 <b>현미</b>가 들어옵니다.",
    옥수수: "<b>밭</b>에서 자랍니다. 열매가 줄기에 붙어 자랍니다.",
    감자: "<b>밭</b>에서 자랍니다. 땅속 줄기가 굵어진 것이라 뿌리가 아니라 <b>줄기</b>입니다 — " +
          "눈이 나서 싹이 트는 것이 그 증거입니다."
  };
  /* ⚠ **아직 안 열린 작물은 수치를 적지 않는다** (2026-12-25). 대장님이
     **「처음에는 벼로만 시작한다」** 하셨다. 열리지도 않은 작물의 씨값과 거둠수를
     미리 다 적어 두면, 열어 가는 재미가 없어지고 글만 길어진다.
     ⭐ 열리고 나면 저절로 수치가 함께 뜬다. */
  return 작물정의.map(function(c){
    var 열림 = !c.열림단계 || S.단계 >= c.열림단계;
    var 이름 = "<b>" + (c.심는이름 || c.이름) + "</b> — ";
    if(!열림) return 이름 + 글속그림("자물쇠아이콘") + " " + c.열림단계 + "레벨에 열립니다";
    return 이름 + (c.열림단계 ? c.열림단계 + "레벨에 열렸습니다" : "처음부터 심을 수 있습니다") +
      " · 씨값 " + 돈글(c.씨값) + " · " + 때글(c.초) + " · 거두면 " + 거둠수(c) + "개" +
      (덧말[c.id] ? "<br>" + 덧말[c.id] : "");
  }).join("<br><br>");
}

function 도움말시설글(){
  var 덧말 = {
    정미소: "<b>두 가지 일을 합니다.</b> 먼저 <b>벼이삭</b>의 왕겨를 벗겨 현미로 만들고, " +
          "<b>도정 기술</b>을 연구하면 그 현미를 한 번 더 깎아 백미로 만듭니다. " +
          "벗길수록 부드러워지지만 영양은 줄어듭니다.",
    밥집: "<b>현미를 그대로 씁니다.</b> 백미로 깎지 않아도 되니, 도정 기술을 연구하기 " +
          "전부터 쌀을 돈으로 바꾸는 길입니다. 현미는 속껍질이 남아 있어 물에 오래 " +
          "불려야 하고 밥 짓는 시간도 백미보다 깁니다. 대신 쌀눈이 남아 있어 영양이 많습니다.",
    떡집: "떡은 쌀을 <b>쪄서</b> 만듭니다. 찐 쌀을 떡메로 치면 가래떡처럼 쫀득해지고, " +
          "가루로 쪄서 켜켜이 안치면 설기가 됩니다. 감자떡은 감자 전분을 섞어 말갛고 " +
          "쫀득하게 빚은 떡입니다. 셋 다 백미가 들어가므로 떡집을 지으면 정미소가 " +
          "계속 돌아갑니다."
  };
  var 글들 = 건물정의.filter(function(b){
    return 조리법정의.some(function(r){ return r.공장 === b.id; });
  }).map(function(b){
    var 조건;
    if(b.열림기술){
      var r = 연구맵[b.열림기술];
      조건 = "연구소에서 " + (r ? r.이름 : b.열림기술) + " 연구를 마치면 · " + 지음드는글(b.id);
    } else {
      /* ⭐ 레벨 제한이 없어졌으므로, 막는 것은 드는 것뿐이다 */
      조건 = "언제든 지을 수 있습니다 · " + 지음드는글(b.id);
    }
    return "<b>" + b.이름 + "</b> — " + 조건 + "<br>" +
      도움말공장글(b.id) + (덧말[b.id] ? "<br>" + 덧말[b.id] : "");
  });
  var 창 = 건물맵["창고"];
  if(창) 글들.unshift("<b>" + 창.이름 + "</b> — 처음부터 있습니다. 거둔 것과 만든 것이 " +
    "다 여기 쌓입니다. 가득 차면 더 들어오지 않으니 팔거나 올려야 합니다.");
  return 글들.join("<br><br>");
}

/* ⭐⭐⭐ **떡 하나하나를 어떻게 만드는지 걸음으로 적는다** (2026-12-25).
   ⚠ 재료·시간·연구 이름을 **손으로 적지 않는다** — 조리법과 연구정의에서 끌어온다. */
function 도움말떡길(조리법id){
  var r = 조리법맵[조리법id];
  if(!r) return "";
  var 글 = "<b>" + r.이름 + "</b> — ";
  if(r.열림기술 && 연구맵[r.열림기술])
    글 += "먼저 연구소에서 <b>" + 연구맵[r.열림기술].이름 + "</b>을 마칩니다.<br>";
  else 글 += "<b>떡 만드는 법</b>을 마치면 바로 만들 수 있습니다.<br>";
  글 += "떡집에 " + r.드는.map(function(d){
    return "<b>" + 품목맵[d.품목].이름 + " " + d.양 + "개</b>";
  }).join("와 ") + "를 넣으면 " + 때글(조리법초(r)) + " 뒤에 <b>" + r.이름 + " " +
    r.주는.양 + "개</b>가 나옵니다. 파는 값은 " + 돈글(품목맵[r.주는.품목].값) + "입니다.";
  return 글;
}

function 도움말떡글(){
  var 쌀 = 작물맵["벼"], 옥 = 작물맵["옥수수"], 감 = 작물맵["감자"];
  var 현미 = 조리법맵["현미빻기"], 백미 = 조리법맵["백미빻기"], 가루 = 조리법맵["쌀가루빻기"];
  return "떡은 <b>떡집</b>에서 만듭니다. 세 가지가 있고, 모두 <b>쌀가루</b>가 들어갑니다.<br>" +
    "쌀알을 그대로 쳐서 떡이 되는 것이 아닙니다 — <b>맷돌</b>에 갈아 가루를 내고, " +
    "그 가루를 <b>시루</b>에 안쳐 김으로 쪄야 떡이 됩니다. 그래서 연구가 차례로 필요합니다.<br><br>" +

    "<b>하나. 쌀가루를 마련합니다 — 떡 셋이 모두 거칩니다</b><br>" +
    "논에 <b>벼</b>를 심어 " + 때글(쌀.초) + " 뒤에 거두면 <b>벼이삭</b>이 나옵니다.<br>" +
    "정미소에 <b>벼이삭 " + 현미.드는[0].양 + "개</b>를 넣으면 " + 때글(조리법초(현미)) +
    " 뒤에 <b>현미 " + 현미.주는.양 + "개</b>가 나옵니다.<br>" +
    "연구소에서 <b>도정 기술</b>을 마친 뒤 정미소에 <b>현미 " + 백미.드는[0].양 +
    "개</b>를 넣으면 " + 때글(조리법초(백미)) + " 뒤에 <b>백미 " + 백미.주는.양 +
    "개</b>가 나옵니다.<br>" +
    "그 다음 <b>" + 연구맵["맷돌"].이름 + "</b>을 연구합니다. 위아래 두 짝의 돌을 맞물려 " +
    "돌리는 연장인데, 이것을 마치면 정미소에 <b>백미 " + 가루.드는[0].양 + "개</b>를 넣어 " +
    때글(조리법초(가루)) + " 뒤에 <b>쌀가루 " + 가루.주는.양 + "개</b>를 얻습니다.<br><br>" +

    "<b>둘. 시루를 연구하고 떡집을 짓습니다</b><br>" +
    "<b>" + 연구맵["시루"].이름 + "</b>는 바닥에 구멍이 뚫린 질그릇입니다. 솥 위에 얹고 " +
    "물을 끓이면 그 구멍으로 김이 올라와 쌀가루를 쪄 냅니다. 삶는 것이 아니라 " +
    "<b>김으로 익히기</b> 때문에 떡이 질어지지 않습니다.<br>" +
    "맷돌을 마쳐야 시루를 연구할 수 있고, <b>시루를 마쳐야 " + 연구맵["떡기술"].이름 +
    "</b>이 연구 목록에 뜹니다. 그 연구까지 마치면 건설 목록에 <b>떡집</b>이 나타납니다.<br><br>" +

    "<b>셋. 떡마다 만드는 길</b><br>" +
    도움말떡길("가래떡만들기") + "<br><br>" +
    도움말떡길("옥수수떡만들기") + "<br>" +
    "옥수수는 <b>" + 연구맵["옥수수씨앗"].이름 + "</b>을 마친 뒤 밭에 심어 " +
    때글(옥.초) + " 뒤에 거둡니다.<br><br>" +
    도움말떡길("감자떡만들기") + "<br>" +
    "감자는 <b>" + 연구맵["감자씨앗"].이름 + "</b>을 마친 뒤 밭에 심어 " +
    때글(감.초) + " 뒤에 거둡니다.";
}

function 도움말공장글(공장id){
  return 공장조리법모두(공장id)
    .map(function(r){
      return "<b>" + r.이름 + " " + r.주는.양 + "개</b> — " +
        r.드는.map(function(d){ return 품목맵[d.품목].이름 + " " + d.양 + "개"; }).join(" · ") +
        " · " + 때글(조리법초(r)) + " · " + 경험알() + " " + 조리법경험(r);
    }).join("<br>");
}

function 도움말거리(){
  var 쌀 = 작물맵["벼"], 옥 = 작물맵["옥수수"], 감 = 작물맵["감자"];
  var 현 = 품목맵["현미"];
  var 팔값 = 현.값;
  var 주문값 = 현.값 * 주문수치.값배;
  var 떡집 = 건물맵["떡집"], 밥집 = 건물맵["밥집"];
  var 정미소 = 건물맵["정미소"], 연구소 = 건물맵["연구소"];
  var 거듦 = Math.round(거들기수치.몫 * 100);
  return [
    /* ⚠ **첫 항목은 짧게 — 처음 켜셨을 때 읽는 글이다** (2026-12-25).
       자세한 조작은 「손과 낫」, 시설은 「시설 사용법」에 있으므로 여기서는 되풀이하지 않는다.
       ⚠ 대장님이 **「논을 누르면 이렇게 하였는데 논(밭)이렇게 해야지」** 하셨다 —
          벼만 짓는 것이 아니므로 **논(밭)** 이라고 적는다. */
    { 머리: "하는 법",
      글: "<b>논(밭)</b>을 누르면 <b>무엇을 심을까요</b> 창이 뜹니다. 심을 것을 선택하면 " +
          "<b>손에 씨앗을 쥡니다.</b> 그 뒤에 논(밭)을 눌러야 심깁니다. " +
          "벼 씨값은 " + 돈글(쌀.씨값) + "입니다.<br>" +
          때글(쌀.초) + " 지나 벼가 익으면 칸에 「거두기」가 뜨고, 그 위에서는 손이 " +
          "<b>낫</b>으로 바뀝니다. 눌러 거두면 창고에 " + 품목맵[쌀.거둠품목].이름 + " " +
          거둠수(쌀) + "개가 들어갑니다.<br>" +
          "심기도 거두기도 <b>누른 채 끌면</b> 여러 칸이 한꺼번에 됩니다.<br>" +
          "거둔 것은 <b>창고</b>에서 팔고, <b>주문</b>을 맞추면 더 많이 받습니다. " +
          "돈이 모이면 <b>건설</b>에서 시설을 짓습니다.<br>" +
          "<span class=\"짚\"></span>자세한 농사법은 도움말에서 <b>손</b> 이나 <b>낫</b> 으로 찾아보십시오." },

    /* ⚠⚠ **농사 조작은 이 항목 하나로 모은다** (2026-12-25). 대장님이
       **「도움말은 큰거위주로 게임을 하는데 가장 필요한 것만 보여주고 나머지는
       검색으로 찾아서 확인하라고 알려주면된다」** 하셨다.
       ⚠ 손·낫은 **매번 쓰는 조작**이라 한자리에 모은다. 글 안에 「손」·「낫」·「끌기」가
          다 들어 있어야 찾기에 걸린다. */
    { 머리: "손과 낫 — 농사 짓는 법",
      글: "농사 도구는 <b>손</b>과 <b>낫</b> 둘뿐입니다. 어느 작물에나 같은 둘을 씁니다.<br><br>" +

          "<b>하나. 씨앗을 쥔다</b><br>" +
          "빈 논이나 밭을 누르면 <b>무엇을 심을까요</b> 창이 뜹니다. 심을 것을 선택하면 " +
          "창이 닫히면서 <b>손에 씨앗을 쥡니다.</b> 쥐는 것만으로는 심기지 않습니다.<br><br>" +

          "<b>둘. 손으로 심는다</b><br>" +
          "씨앗을 쥐면 논·밭 위에서 <b>손</b>이 따라다닙니다. <b>손가락 끝이 가리키는 칸</b>에 " +
          "심기므로, 심고 싶은 칸에 손끝을 놓고 누르십시오.<br>" +
          "쥔 씨앗이 싫어지면 <b>풀밭을 누르면</b> 내려놓습니다.<br><br>" +

          "<b>셋. 낫으로 거둔다</b><br>" +
          때글(쌀.초) + " 지나 벼가 익으면 칸에 「거두기」 말풍선이 뜹니다. 익은 칸 위에서는 " +
          "손이 <b>낫</b>으로 바뀝니다. 눌러 거두면 창고에 들어옵니다.<br>" +
          "낫은 <b>거두기를 뜻하는 기호</b>입니다. 실제로 무나 배추는 낫으로 거두지 않지만, " +
          "어느 작물을 거두든 같은 낫이 뜹니다.<br><br>" +

          "<b>넷. 끌어서 한꺼번에</b><br>" +
          "누른 채 끌면 지나간 칸이 한꺼번에 처리됩니다. 심기도 되고 거두기도 됩니다.<br>" +
          "<span class=\"살핌\"></span><b>한 번 끄는 동안에는 처음 집은 일만 합니다.</b> 거두기로 시작하면 끝까지 " +
          "거두기만 하므로, 가는 길에 빈 칸이 있어도 거기에 씨가 심기지 않습니다.<br><br>" +

          "<b>다섯. 심고 나면 손이 빕니다</b><br>" +
          "한 칸을 심으면 쥐고 있던 씨앗이 비워집니다. 다시 심으시려면 <b>논을 눌러 또 " +
          "선택하십시오.</b><br>" +
          "여러 칸을 이어 심으시려면 선택한 뒤 <b>손을 떼지 말고 그대로 끄십시오</b> — " +
          "끄는 동안에는 쥐고 있어서 지나간 칸이 죽 심깁니다." },

    /* ⚠⚠ **작물 이야기는 이 항목 하나로 모은다** (2026-12-25). 대장님이
       **「옥수수와 감자, 현미와 백미 이렇게 작물 하나하나 설명을 달면 도움말에 너무 많은것이
       나타난다 … 작물재배법 이렇게 하고 나머지는 검색으로 찾게 해야한다」** 하셨다.
       ⚠ **작물을 새로 만들어도 이 글을 고칠 일이 없다** — `도움말작물글()` 이
          작물정의를 읽어 저절로 늘어난다. 덧붙일 이야기만 그 함수의 `덧말` 에 적는다. */
    { 머리: "작물 재배법 — 심기 · 자람 · 거두기",
      글: "<b>하나. 논과 밭은 다릅니다</b><br>" +
          "벼는 물을 댄 <b>논</b>에서 자랍니다. 벼는 줄기 속에 공기가 지나는 길이 있어 " +
          "뿌리가 물에 잠겨도 숨을 쉽니다. 물을 대어 두면 잡초가 덜 자라고 추위와 더위도 " +
          "덜 타기 때문에 일부러 물을 가둡니다.<br>" +
          "옥수수나 감자처럼 물에 잠기면 뿌리가 썩는 작물은 물을 빼고 흙을 북돋운 <b>밭</b>에서 " +
          "기릅니다. 같은 칸에 무엇을 심든 됩니다 — <b>심을 때마다 땅이 알아서 바뀝니다.</b><br><br>" +

          "<b>둘. 작물마다</b><br>" + 도움말작물글() + "<br>" +

          "<b>셋. 벼가 자라는 차례</b><br>" +
          "못자리에서 싹을 틔운 어린 벼를 <b>모</b>라고 하고, 그 모를 논에 옮겨 심는 것을 " +
          "<b>모내기</b>라고 합니다.<br>" +
          "모가 뿌리를 내리면 줄기가 여러 갈래로 벌어집니다. 이것을 <b>분얼</b>이라고 하는데, " +
          "한 포기가 스무 갈래 넘게 벌어지기도 합니다.<br>" +
          "그 뒤 이삭이 패고 꽃이 핍니다. 벼꽃은 한 번 피면 두 시간 안에 지는 아주 짧은 꽃입니다. " +
          "꽃이 지고 40~50일이 지나면 알이 여물어 누렇게 익습니다.<br>" +
          "실제 벼는 모내기부터 거두기까지 <b>넉 달쯤</b> 걸립니다. 이 게임에서는 " +
          때글(쌀.초) + "로 줄였습니다.<br><br>" +

          "<b>넷. 벼이삭 · 현미 · 백미</b><br>" +
          "논에서 거두면 창고에 <b>벼이삭</b>이 들어옵니다. 껍질째 붙은 벼알입니다 — " +
          "그대로는 먹지 못하니 <b>정미소</b>에 넣어야 합니다.<br>" +
          "벼알의 겉은 <b>왕겨</b>라는 단단한 껍질로 싸여 있습니다. 이 왕겨만 벗긴 것이 " +
          "<b>현미</b>입니다. 속껍질과 쌀눈이 남아 있어 누런빛이 돌고 꼬들꼬들합니다.<br>" +
          "현미를 한 번 더 깎아 속껍질과 쌀눈까지 벗긴 것이 <b>백미</b>이고, 이 일을 " +
          "<b>도정</b>이라고 합니다. 게임에서는 <b>정미소</b>가 그 일을 합니다.<br>" +
          "현미는 영양이 많이 남아 있고, 백미는 부드럽고 빨리 익으며 오래 두어도 덜 상합니다. " +
          "벼 100kg 를 도정하면 백미는 72kg 쯤 나옵니다." },

    /* ⚠⚠ **논 학습 다섯도 이 항목 하나로 모은다** (2026-12-25). 같은 뜻이다 —
       논 이야기는 게임을 하는 데 꼭 필요한 것이 아니라 **찾아 읽는 것**이다.
       ⭐ 글은 `도움말논글()` 에 그대로 있고, 찾기는 그 글 안의 낱말로 걸린다. */
    { 머리: "논 이야기 — 물 · 역사 · 우리나라와 세계",
      글: 도움말논글() },

    /* ⚠ **퀘스트 항목은 수치를 코드에서 끌어온다** — 퀘스트를 고쳐도 도움말이 따라 바뀐다 */
    { 머리: "할 일 — 다음에 무엇을 할까",
      글: "화면 왼쪽 위의 <b>" + 글속그림("과녁아이콘") + " 할 일</b> 띠가 지금 무엇을 하면 되는지 알려줍니다. " +
          "한 번에 <b>하나씩</b> 뜨고, 마치면 다음 것이 나옵니다. 모두 " +
          퀘스트정의.length + "가지입니다.<br>" +
          "띠의 <b>왼쪽 그림</b>은 무엇에 대한 일인지, 제목 옆의 <b>2 / 3</b> 같은 숫자와 " +
          "그 아래 <b>초록 막대</b>는 얼마나 했는지입니다. 다 하면 띠가 <b>노랗게</b> 바뀌니 " +
          "눌러서 보상을 받으십시오. <b>누르셔야 받습니다.</b><br>" +
          "띠를 누르면 무엇을 하는 일인지와 보상으로 무엇을 주는지 자세히 뜹니다.<br><br>" +

          "<b>할 일이 사용법을 가르칩니다</b><br>" +
          "할 일은 차례대로 <b>게임하는 법</b>을 하나씩 알려줍니다 — 심기, 거두기, " +
          "끌어서 한꺼번에 하기, 거들기, 창고 보기, 주문 보내기, 시설 짓기, " +
          "시설의 칸 늘리기, 연구하기, 창고 올리기, 토지 구매, 농지 구매, 건물 옮기기, " +
          "지도로 마을 돌아보기까지입니다.<br>" +
          "할 일의 제목은 <b>무엇을 할지</b>만 적습니다. <b>어디를 어떻게 누르는지</b>는 " +
          "띠의 <b>아랫줄</b>이 알려주고, 화면에는 <b>노란 화살표</b> 가 눌러야 할 곳 " +
          "바로 위에서 통통 튑니다.<br>" +
          "아랫줄과 화살표는 <b>한 걸음 안에서도 따라옵니다</b> — 보기) 「논에 벼를 세 칸 " +
          "심으세요」에서는 <b>빈 논을 누르십시오</b> → 창이 뜨면 <b>「벼」를 선택하십시오</b> → " +
          "쥐면 <b>논에 눌러 심으십시오</b> 로 바뀌고, 화살표도 그때마다 옮겨갑니다.<br><br>" +

          "<b>배우는 동안에는 시간이 가지 않습니다</b><br>" +
          "「심으세요」를 가르치는 걸음에서 심은 벼는 말풍선에 <b>" + 때글(쌀.초) + "</b>이 " +
          "뜬 채로 <b>줄지 않습니다</b>. 고장이 아닙니다. " +
          "배우는데 " + 때글(쌀.초) + "을 기다리게 할 수는 없기 때문입니다.<br>" +
          "다음 걸음에서 <b>거름</b>을 받아 그것으로 익혀 거둡니다. " +
          "그 걸음을 지나면 벼는 제 시간인 <b>" + 때글(쌀.초) + "</b>이 걸립니다.<br><br>" +

          "<b>농지를 " + (function(){
            var 모 = 0; 퀘스트정의.forEach(function(q){ 모 += (q.주는.칸 || 0); }); return 모;
          })() + "칸 줍니다</b><br>" +
          "앞쪽 할 일들이 보상으로 <b>논 한 칸</b>씩을 열어 줍니다. 처음 토지 안의 빈 칸부터 " +
          "차례로 깔리므로, 사용법을 다 배울 때쯤 첫 토지 한 장이 꽉 찹니다.<br>" +
          "<span class=\"짚\"></span>이렇게 받은 칸은 <b>레벨 제한에 들어가지 않습니다</b> — 받고도 " +
          "그 레벨에서 살 수 있는 칸 수는 그대로 남습니다.<br><br>" +

          "<b>자재는 할 일이 줍니다</b><br>" +
          "시설을 지으려면 <b>벽돌·시멘트·철근</b>이 듭니다. 이 자재는 특별 주문으로만 " +
          "들어오는데, 그것만 기다리면 운이 나쁠 때 아무것도 못 짓고 막힙니다.<br>" +
          "그래서 <b>지어야 할 시설 바로 앞 할 일</b>이 그 시설에 드는 자재를 꼭 맞게 줍니다.<br>" +
          /* ⚠⚠ **퀘스트 id 를 글에 손으로 적지 않는다** (2026-12-25).
             여기에 `퀘스트맵["돈100"]` 이라고 박아 두었는데, 벼이삭을 넣으며 퀘스트를
             다시 줄 세울 때 그 할 일이 사라져 **도움말 전체가 안 열렸다.**
             ⭐ 그래서 이제 **짓는 할 일을 찾아 그 바로 앞 것**을 집는다 —
                차례를 또 바꿔도 저절로 따라온다. */
          "보기) " + (function(){
            /* ⚠ **바로 앞 할 일이 아니라 「자재를 주는 가장 가까운 앞 할 일」** 을 찾는다
               (2026-12-25). 사용법 걸음을 사이에 넣으면서 바로 앞이 돈만 주게 되어,
               「… 를 받는데 그것이 바로 정미소에 드는 자재입니다」가 **거짓말**이 되었다. */
            var 짓 = -1;
            퀘스트정의.forEach(function(q, i){
              if(짓 < 0 && q.할일.종류 === "짓기") 짓 = i;
            });
            if(짓 < 1) return "할 일을 마치면 자재를 받습니다.";
            var 앞 = null;
            for(var i = 짓 - 1; i >= 0; i--){
              var z = 퀘스트정의[i].주는.자재;
              if(z && Object.keys(z).length){ 앞 = 퀘스트정의[i]; break; }
            }
            if(!앞) return "할 일을 마치면 자재를 받습니다.";
            var 집 = 퀘스트정의[짓].할일.시설;
            return "「" + 앞.이름 + "」을 마치면 " + 퀘스트보상글(앞) + " 를 받는데, " +
                   "그 안의 자재가 바로 " + 집 + "에 드는 것(" + 지음드는글(집) + ")입니다.";
          })() + "<br><br>" +

          "<b>첫 다섯 걸음</b><br>" +
          퀘스트정의.slice(0, 5).map(function(q, i){
            return (i + 1) + ". " + q.이름 + " — " + 퀘스트보상글(q);
          }).join("<br>") },

    { 머리: "돈 버는 두 가지 길",
      글: "<b>창고에서 바로 팔면</b> 현미 한 개에 " + 돈글(팔값) + "입니다. 빠르지만 값이 싸고 " +
          "경험이 붙지 않습니다.<br>" +
          "<b>주문으로 보내면</b> 한 개에 " + 돈글(주문값) + "이고 경험도 받습니다. " +
          (주문값 / 팔값).toFixed(0) + "배입니다.<br>" +
          "그러니 급할 때만 창고에서 팔고, 되도록 주문을 채우는 것이 이득입니다." },

    { 머리: "주문과 특별 주문",
      글: "아래 <b>주문</b> 단추를 누르면 마을 사람들이 찾는 것이 떠 있습니다. " +
          "한 번에 <b>" + 주문수() + "건</b>까지 뜨고, 한 건이 " + 주문수치.가짓수최대 + "가지까지 찾습니다. " +
          "주문 자리는 <b>" + 주문수치.레벨마다 + "레벨마다 한 건</b>씩 늘어 " + 주문수치.최대 + "건까지 갑니다.<br>" +
          "보내고 비운 자리는 <b>" + 때글(주문수치.보낸뒤초) + "</b> 뒤에 차고, " +
          "<b>버리기</b>로 비운 자리는 <b>" + 때글(주문수치.버린뒤초) + "</b>면 찹니다 — " +
          "채울 수 없는 주문에 자리가 묶이면 버리는 쪽이 낫습니다.<br>" +
          "창고에 그만큼 있으면 「보내기」가 켜집니다. 보내면 품목 값의 " +
          주문수치.값배 + "배를 받고 경험도 " + 주문수치.경험배 + "배로 붙습니다.<br>" +
          "<b>특별 주문</b>은 보통 주문을 " + 특별수치.주문마다 + "건 보낼 때마다 한 건 뜹니다. " +
          "찾는 양이 " + 특별수치.양최소 + "개에서 " + 특별수치.양최대 + "개로 많은 대신, " +
          "값이 " + 특별수치.값배 + "배이고 경험도 " + 특별수치.경험배 + "배입니다." },

    { 머리: "경험과 레벨",
      글: "작물을 거두거나 주문을 보내면 경험이 찹니다. 경험이 다 차면 단계가 오르고 " +
          "새 작물과 새 시설이 열립니다.<br>" +
          "지금은 " + S.단계 + "단계이고, 다음 단계까지 " +
          (임시.단계경험(S.단계) - S.경험) + " 만큼 남았습니다." },

    /* ⚠⚠ **시설 이야기는 이 항목 하나로 모은다** (2026-12-25). 대장님이
       **「떡집,밥집,공장 이런것이 하나하나 다 나오면 나중에 도움말의 항목이 너무 길어져서
       보기가 싫어진다. 시설사용법 하나로 만들고 떡집은 검색하면 나오게 하면 된다」**
       하셨다. 그래서 「건설」·「옮기고 돌리기」·「공장」·「올리기」·「떡집」·「밥집」
       여섯을 하나로 묶었다.
       ⚠ **새 시설을 만들면 여기 글 안에 그 이름을 넣는다** — 항목을 새로 만들지 않는다.
          글에 「떡집」이 있어야 떡집을 찾았을 때 이 항목이 뜬다.
       ⚠ 시설마다 무엇을 만드는지는 `도움말공장글()` 이 조리법에서 끌어오므로,
          조리법을 고치면 도움말이 저절로 따라간다. */
    { 머리: "시설 사용법 — 짓기 · 옮기기 · 만들기 · 올리기",
      글: "<b>하나. 짓기 — 건설</b><br>" +
          "아래 <b>건설</b> 단추를 누르면 지을 수 있는 시설이 늘어섭니다. 줄마다 " +
          "<b>드는 것</b>과 <b>지금 가진 것</b>이 나란히 적혀 있습니다.<br>" +
          "시설에는 <b>돈과 자재가 둘 다</b> 듭니다. 모자란 것은 빨갛게 뜨고 「짓기」가 " +
          "눌리지 않습니다. 둘이 다 모이면 <b>기다림 없이 그 자리에 섭니다.</b><br>" +
          "자재는 <b>벽돌·시멘트·철근</b> 셋인데 <b>돈으로는 못 삽니다.</b> " +
          "특별 주문을 맞춰야 들어옵니다.<br>" +
          "보기) " + 지음드는글("연구소") + " — 이것이 다 모여야 연구소가 섭니다.<br>" +
          "<b>흑백에 자물쇠</b>가 붙은 것은 아직 못 짓는 것이고, 그 아래에 무엇이 필요한지 " +
          "적혀 있습니다 — 「3단계에 열립니다」, 「연구소에서 도정 기술 연구를 마쳐야 " +
          "합니다」처럼. 안 지은 시설은 마을에 보이지 않습니다.<br><br>" +

          "<b>둘. 옮기고 돌리기</b><br>" +
          "시설을 <b>꾹 누르면</b> 선택됩니다. 선택된 채로 끌면 자리가 이동합니다. 선택되면 옆에 " +
          "<b>↻ 단추</b>가 뜨는데, 누르면 좌우로 뒤집혀 문이 보는 쪽이 바뀝니다.<br>" +
          "그냥 한 번 누르면 옮겨지지 않고 그 시설의 창이 열립니다.<br><br>" +

          "<b>셋. 넣고 기다리기 — 공장</b><br>" +
          "시설을 누르면 만들 수 있는 것이 늘어섭니다. 「만들기」를 누르면 재료가 창고에서 " +
          "빠지고 시계가 돕니다. 다 되면 시설 위에 표시가 뜨고, 눌러 받으면 창고에 " +
          "들어옵니다.<br>" +
          "<b>창을 닫아 두어도 시간은 흐릅니다.</b><br>" +
          "<span class=\"짚\"></span>시설에는 <b>칸</b>이 있습니다. 한 칸에 하나씩 들어가므로, 칸이 둘이면 " +
          "두 가지를 한꺼번에 만듭니다. 처음 <b>" + 공장칸수치.처음 + "칸</b>으로 " +
          "시작해 <b>" + 공장칸수치.모두 + "칸</b>까지 늘릴 수 있고, " +
          공장칸수치.돈까지 + "칸을 넘어서는 칸부터는 <b>자재</b>도 듭니다. " +
          "칸을 늘리는 자리는 시설 창 아래쪽에 있습니다.<br><br>" +

          "<b>넷. 올리기</b><br>" +
          "창고는 <b>담는 양</b>이, 공장은 <b>한 번에 만드는 양</b>이 올라갑니다.<br>" +
          "<span class=\"살핌\"></span>올리려면 먼저 <b>그 시설의 연구</b>를 연구소에서 마쳐야 합니다. 보기) 창고를 " +
          "올리려면 「창고 선반」, 떡집을 올리려면 「떡집 개량」입니다.<br>" +
          "공장은 <b>" + 올림수치.최대 + "단계까지</b> 올릴 수 있고, 한 번 올릴 때마다 " +
          올림수치.배수 + "배가 됩니다. 다 올리면 처음의 " +
          Math.pow(올림수치.배수, 올림수치.최대) + "배입니다. " +
          "<b>3단계부터 자재</b>가 함께 듭니다.<br>" +
          "<span class=\"짚\"></span><b>창고만 끝이 없습니다.</b> 올릴 때마다 담는 양이 <b>" +
          창고올림수치.담는양늘 + "개씩</b> 늘고, 드는 돈도 " + 돈글(창고올림수치.값늘) +
          "씩 더해집니다. 창고는 <b>11단계부터</b> 자재가 듭니다.<br><br>" +

          "<b>다섯. 시설마다 만드는 것</b><br>" +
          도움말시설글() },

    /* ⚠ 2026-12-25 — 확대·축소와 지도를 넣었으니 도움말 항목도 함께 만든다
       (CLAUDE.md 7-2). 「지도」·「확대」·「축소」로 찾으면 이 항목이 나와야 한다. */
    { 머리: "마을 돌아보기 — 확대와 지도",
      글: "땅이 넓어지면 마을이 한 화면에 다 안 들어옵니다. 세 가지로 돌아봅니다.<br><br>" +

          "<b>하나. 크게 보기와 작게 보기 (확대 · 축소)</b><br>" +
          "오른쪽 아래 <b>＋</b> 와 <b>－</b> 를 누르면 마을이 커지거나 작아집니다.<br>" +
          "휴대폰에서는 <b>두 손가락을 벌리면</b> 커지고 <b>오므리면</b> 작아집니다. " +
          "컴퓨터에서는 마우스 <b>휠</b>을 굴리면 됩니다 — 가리킨 자리가 제자리에 남습니다.<br>" +
          "처음의 " + Math.round(배최소 * 100) + "%부터 " + Math.round(배최대 * 100) +
          "%까지 됩니다.<br><br>" +

          "<b>둘. 끌어서 옮기기</b><br>" +
          "<b>빈 풀밭</b>을 끌면 마을이 따라 움직입니다. " +
          "<span class=\"살핌\"></span>농지 칸 위를 끌면 심거나 거두는 것이니, 옮길 때는 <b>풀밭</b>을 잡으십시오.<br><br>" +

          "<b>셋. 지도</b><br>" +
          "오른쪽 아래 <b>" + 글속그림("지도아이콘") + "</b> 를 누르면 마을 전체가 작은 지도로 뜹니다. " +
          "지도에서 가고 싶은 자리를 누르면 그 자리가 화면 한가운데로 옵니다.<br>" +
          "지도의 빛깔은 이렇습니다 — " +
          "<b>짙은 풀색</b>은 아직 안 산 토지, <b>흙빛</b>은 산 토지인데 아직 안 산 칸, " +
          "<b>누런 금빛</b>은 쓰고 있는 농지 칸(심긴 칸은 더 짙습니다), " +
          "<b>붉은빛</b>은 건물입니다. <b>흰 테두리</b>가 지금 보고 있는 자리입니다." },

    { 머리: "거들기 — 눌러서 시간을 줄입니다",
      글: "아직 안 익은 작물을 <b>누르면</b> 남은 시간이 줄어듭니다. 거들어 주는 셈입니다. " +
          "<b>누른 그 칸만</b> 줄어듭니다.<br>" +
          "한 번 누를 때 줄어드는 시간은 <b>작물마다 다릅니다</b> — " +
          열린작물().map(function(d){
            return d.심는이름 + " " + 때글(한번줄초({ 작물:d.id }));
          }).join(" · ") + ".<br>" +
          "<span class=\"살핌\"></span>아무리 눌러도 <b>익는 시간의 절반까지만</b> 줄어듭니다.<br>" +
          "보기) 벼는 " + 때글(작물맵["벼"].초) + "이 걸리니, " +
          때글(거들기수치.초) + "씩 <b>세 번</b>을 누르면 " +
          때글(작물맵["벼"].초 * 거들기수치.한계) + "가 줄고 거기서 멈춥니다. " +
          "남은 " + 때글(작물맵["벼"].초 * 거들기수치.한계) + "는 기다리거나 <b>거름</b>을 줍니다.<br>" +
          "돌아가는 공장을 눌러도 " + 거듦 + "% 줄어듭니다.<br>" +
          "돈은 들지 않습니다." },

    /* ⚠ 새것을 만들면 도움말 항목도 함께 만든다 (CLAUDE.md 7-2) */
    { 머리: "거름 — 그 자리에서 익힙니다",
      글: "<b>거름</b>은 자라는 작물에 주면 <b>그 자리에서 바로 익는</b> 물건입니다. " +
          "거들기는 절반까지만 줄지만, 거름은 <b>남은 시간을 통째로</b> 없앱니다.<br>" +
          "<b>쓰는 법</b> — 자라는 작물 위 말풍선 오른쪽의 <b>초록 " + 글속그림("거름") + " 단추</b>를 누르십시오. " +
          "거름이 한 개도 없으면 그 단추는 <b>아예 뜨지 않습니다.</b><br>" +
          "<b>얻는 법</b> — 앞쪽 <b>할 일</b>이 보상으로 줍니다. " +
          (function(){
            var 모 = 0; 퀘스트정의.forEach(function(q){ 모 += (q.주는.거름 || 0); });
            return "할 일로 모두 <b>" + 모 + "개</b>를 받습니다.";
          })() + "<br>" +
          "<b>상점</b>에서도 삽니다 — 한 개 " + 돈글(거름수치.살값) + ", " +
          "마니로 사면 " + 거름수치.마니 + "마니에 " + 거름수치.마니개수 + "개입니다.<br>" +
          "거름은 <b>품목</b>이라 <b>창고에 쌓이고</b>, 창고에서 한 개 " + 돈글(거름수치.값) + "에 <b>팔 수도</b> 있습니다. " +
          "다만 주문과 기차는 거름을 찾지 않습니다.<br>" +
          "<span class=\"살핌\"></span>다 익은 작물에는 줄 수 없습니다. 그냥 누르면 거둬집니다." },

    /* ⚠ 2026-12-26에 상점을 새로 냈다 — 7-2 「새것을 만들면 도움말도 함께」 */
    { 머리: "상점 — 자재와 거름을 삽니다",
      글: "아래 <b>" + 글속그림("상점아이콘") + " 상점</b> 단추를 누르면 <b>자재</b>와 <b>거름</b>을 살 수 있습니다. " +
          "무엇이든 <b>돈</b>으로도 <b>마니</b>로도 삽니다.<br>" +
          "<b>자재</b> — " + 자재정의.map(function(d){ return d.이름; }).join(" · ") + " 네 가지입니다. " +
          "시설을 <b>짓고 올릴 때</b> 듭니다. 돈으로 사면 한 개 " + 돈글(자재정의[0].값) + "으로 <b>아주 비쌉니다</b> — " +
          "할 일과 특별 주문으로도 받고, 작물을 " + 작물셈수치.꾸미기당작물.toLocaleString("ko-KR") + "개 거둘 때마다 꾸미기 자재가, " +
          작물셈수치.짓기당작물.toLocaleString("ko-KR") + "개마다 짓기 자재가 한 개씩 쌓입니다.<br>" +
          "<b>마니</b> " + 마니알() + " — 실제 돈으로 사는 화폐입니다. 표시는 <b>여의주</b>입니다. " +
          "푼·전·냥·관과 섞이지 않는 <b>딴 주머니</b>입니다. " +
          "자재 한 개가 " + 자재정의[0].마니 + "마니, 거름은 " + 거름수치.마니 + "마니에 " + 거름수치.마니개수 + "개입니다.<br>" +
          "마니는 " + 마니수치.묶음.map(function(k){
            return k.원.toLocaleString("ko-KR") + "원에 " + k.마니 + "마니";
          }).join(" · ") + " 로 삽니다 — <b>많이 살수록 한 개 값이 쌉니다.</b><br>" +
          "⏸ 마니를 사는 길은 <b>아직 준비 중</b>입니다." },

    { 머리: "연구소와 연구",
      글: "<b>연구소</b>는 " + 돈글(연구소.값) + "과 자재로 <b>언제든</b> 지을 수 있습니다. " +
          "새 기술을 연구하는 곳이고, <b>거의 모든 것이 여기서 열립니다.</b><br>" +
          "<b>연구는 기다리지 않습니다.</b> 돈만 내면 그 자리에서 바로 끝납니다.<br>" +
          "연구를 마치면 새 시설을 지을 수 있게 되거나, 시설을 올릴 수 있게 되거나, " +
          "거두는 양이 늘어납니다.<br>" +
          "보기) <b>도정 기술</b>을 마쳐야 정미소를 짓고, <b>떡 만드는 법</b>을 마쳐야 " +
          "떡집을 짓습니다. <b>품종개량</b>을 마치면 거둘 때 " +
          연구수치.생산증가 + "배가 나옵니다.<br><br>" +

          "<b>새 작물도 연구로 나타납니다</b><br>" +
          "처음에는 <b>벼</b>만 심을 수 있습니다. <b>" + 연구맵["옥수수씨앗"].이름 + "</b>을 " +
          "마치면 밭에 <b>옥수수</b>를, <b>" + 연구맵["감자씨앗"].이름 + "</b>을 마치면 " +
          "<b>감자</b>를 심을 수 있습니다.<br>" +
          "<b>새 작물이 나타나면 그 작물로 만드는 떡 연구가 함께 열립니다.</b> " +
          "옥수수를 심을 수 있게 되면 <b>" + 연구맵["옥수수떡기술"].이름 + "</b>이 연구 목록에 " +
          "뜨고, 감자를 심을 수 있게 되면 <b>" + 연구맵["감자떡기술"].이름 + "</b>이 뜹니다. " +
          "그 연구를 마쳐야 떡집에서 그 떡을 만듭니다." },

    /* ⚠⚠ **떡마다 만드는 길을 걸음으로 적는다** (2026-12-25). 대장님이 **「그 옥수수떡
       만드는 실제방법이 도움말에 들어가야 한다」** 하셨다. 드는 재료만 적어 두면
       **그 재료를 어디서 얻는지**를 모른다 — 옥수수떡에는 백미가 들어가는데, 백미는
       논에서 바로 나오지 않고 벼이삭 → 현미 → 백미를 거쳐야 한다.
       ⚠ 수치는 **조리법에서 끌어온다** — 재료를 고치면 이 글이 따라 바뀐다. */
    { 머리: "떡 만드는 길 — 가래떡 · 옥수수떡 · 감자떡",
      글: 도움말떡글() },

    /* ⚠ **토지와 농지 칸은 다른 것이다** — 이 항목에서 그 둘을 갈라 적는다 (2026-12-25) */
    { 머리: "토지 구매 — 땅을 넓히는 법",
      글: "땅을 넓히는 데는 <b>두 걸음</b>이 있습니다. 토지를 사고, 그 안의 <b>칸</b>을 삽니다.<br><br>" +

          "<b>하나. 토지 구매 — 자리를 넓힙니다</b><br>" +
          "<b>토지</b> 한 장은 " + 구역칸 + "×" + 구역칸 + " = <b>" + (구역칸 * 구역칸) +
          "칸 자리</b>입니다. 모두 " + (구역가로 * 구역세로) + "장이고, 처음에는 한 장을 " +
          "가지고 있습니다.<br>" +
          "아래 <b>「건설」</b> 을 누르면 맨 위에 <b>토지 구매</b> 가 있습니다. " +
          "그 <b>「선택」</b> 을 누르면 마을에 <b>＋</b> 팻말이 뜨고, 그 자리를 누르면 삽니다. " +
          "다 사셨으면 아래 띠의 <b>「끝내기」</b> 를 누르십시오.<br>" +
          "<span class=\"짚\"></span><b>지금 가진 땅에 맞닿은 곳</b>만 살 수 있습니다 — 마을이 한 겹씩 넓어집니다.<br>" +
          "<b>단계와 상관없이</b> 돈만 있으면 언제든 삽니다.<br>" +
          "값은 살수록 가파르게 올라갑니다 — 두 번째 " + 돈글(토지수치.기준 * 1 * 1) +
          ", 세 번째 " + 돈글(토지수치.기준 * 2 * 2) + ", 네 번째 " + 돈글(토지수치.기준 * 3 * 3) +
          ", 열 번째 " + 돈글(토지수치.기준 * 9 * 9) + "입니다.<br>" +
          "<span class=\"살핌\"></span>땅이 <b>" + 토지수치.자재부터 + "칸</b>을 넘어서는 토지부터는 돈에 더해 " +
          "<b>자재</b>가 듭니다. 드는 양도 살수록 늘어납니다. 자재는 건설 창에서 사거나 " +
          "특별 주문으로 들어옵니다.<br>" +
          "<span class=\"살핌\"></span><b>토지를 샀다고 농사를 지을 수는 없습니다.</b> 자리만 열린 것입니다.<br><br>" +

          "<b>둘. 칸 구매 — 실제로 쓰는 땅</b><br>" +
          "<b>「건설」</b> 을 열어 <b>농지 구매</b> 의 <b>「선택」</b> 을 누르면, 산 토지 안의 " +
          "빈 자리마다 작은 <b>＋</b> 가 뜹니다. 누르면 그 <b>한 칸</b>을 삽니다. " +
          "사면 풀밭이 흙으로 바뀌고 바로 심을 수 있습니다.<br>" +
          "<span class=\"짚\"></span>＋ 는 <b>고르신 동안만</b> 뜹니다 — 평소에는 마을이 깨끗합니다.<br>" +
          "<span class=\"짚\"></span>산 칸은 <b>0.5초 꾹 눌러</b> 선택하면 다른 빈 자리로 <b>이동</b>할 수 있습니다. " +
          "집힌 칸은 건물처럼 들려 보입니다.<br>" +
          "<span class=\"짚\"></span><b>한 단계에 " + 칸상한수치.단계당 + "칸까지</b>만 살 수 있습니다. " +
          "지금은 " + S.단계 + "단계라 모두 " + 칸상한() + "칸까지이고, " +
          "이번 단계에 <b>" + 칸남은수() + "칸</b> 더 살 수 있습니다.<br>" +
          "더 사시려면 경험을 쌓아 단계를 올리셔야 합니다. " +
          "<span class=\"살핌\"></span><b>토지와 시설은 단계와 상관없습니다</b> — 돈과 자재만 있으면 언제든입니다. " +
          "단계가 거는 것은 <b>농지 칸 하나뿐</b>입니다.<br>" +
          "값은 칸이 늘수록 조금씩 올라갑니다 — 지금 한 칸에 <b>" + 돈글(다음칸값()) + "</b>입니다.<br><br>" +

          "<b>지금 어디까지 왔나</b><br>" +
          "토지 " + 토지산수() + " / " + (구역가로 * 구역세로) + "장 · " +
          "<b>" + 칸연수() + " / " + 농지정의.length + "칸</b>을 쓰고 있습니다. " +
          "처음 " + 처음칸자리.length + "칸은 거저 받은 것이라 값도 안 들고 단계 상한에도 안 셉니다.<br><br>" +
          "<b>셋. 논과 밭은 이동할 수 있습니다</b><br>" +
          "산 칸을 <b>꾹 눌러 선택하면</b> 들립니다. 그대로 끌어 빈 자리에 놓으면 그리로 이동합니다. " +
          "심어 둔 것도 함께 따라갑니다.<br>" +
          "선택한 동안에는 심기도 거두기도 되지 않으니 마음 놓고 이동하십시오. " +
          "놓을 수 있는 빈 자리는 <b>노랗게</b> 빛납니다.<br><br>" +
          /* ⭐ 2026-12-25에 대장님이 **「그리고 회전은 논,밭도 되야한다」** 하셔서
             건물에만 있던 돌리개를 칸에도 붙였다. 7-2대로 도움말도 함께 적는다. */
          "<b>넷. 논과 밭도 좌우를 바꿉니다</b><br>" +
          "놓고 나면 그 칸 오른쪽에 <b>↻ 단추</b>가 붙습니다. 누를 때마다 " +
          "심어 둔 작물이 <b>좌우로 뒤집힙니다</b> — 건물을 회전하는 것과 같습니다. " +
          "여러 칸을 나란히 심었을 때 모양이 똑같이 늘어서지 않게 할 수 있습니다. " +
          "빈 풀밭을 누르면 ↻ 단추가 사라집니다." }
  ];
}

/* ═════════════ 🔍 도움말 찾기 ═════════════
   ⭐ 2026-12-25에 대장님이 **「도움말에 찾기 기능이 있어야 한다」**,
      **「도움말이 지금처럼 있으면 안된다」**, **「검색하면 그 내용을 보여주도록 해라」**
      하셔서 만들었다.
   ⚠ 전에는 여섯 항목이 **글까지 다 펼쳐진 채** 한 덩이로 이어져 있었다.
      이제 머리만 늘어서고, 머리를 누르면 그 항목만 펼쳐진다.
      낱말을 넣으면 그 낱말이 든 항목만 남고 **글이 펼쳐지며 낱말이 노랗게 표시된다.** */
var 도움찾는말 = "";
var 펼친도움 = -1;

/* 찾을 때는 <b> 같은 꼬리표를 빼고 글자만 본다 — 안 그러면 「b」가 걸린다 */
function 도움말글자만(html){
  return String(html).replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ");
}
/* 찾는 말을 그대로 화면에 적으면 안 되므로 꼬리표 글자를 막는다 */
function 도움말글막기(글){
  return String(글).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
/* 찾은 낱말만 노랗게 — ⚠ 꼬리표 **안쪽**은 건드리지 않는다. 건드리면 html 이 깨진다 */
function 도움말칠하기(html, 말){
  if(!말) return html;
  var 틀 = new RegExp(말.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
  return String(html).split(/(<[^>]*>)/).map(function(조각){
    if(조각.charAt(0) === "<") return 조각;
    return 조각.replace(틀, "<mark>$&</mark>");
  }).join("");
}

function 도움말그리기(){
  var 칸 = $("#도움말칸"); if(!칸) return;
  var 말 = 도움찾는말.trim();
  var 줄 = $("#도움말찾기줄");
  if(줄) 줄.classList.toggle("찼음", !!말);

  var 모두 = 도움말거리();
  var 들 = 모두;
  if(말){
    var 소 = 말.toLowerCase();
    들 = 모두.filter(function(d){
      return (d.머리 + " " + 도움말글자만(d.글)).toLowerCase().indexOf(소) >= 0;
    });
  }

  if(!들.length){
    칸.innerHTML = '<div id="도움없음">「' + 도움말글막기(말) + '」이 든 도움말이 없습니다.' +
      '<br>다른 낱말로 찾아보세요.</div>';
    return;
  }

  칸.innerHTML = 들.map(function(d){
    var 번 = 모두.indexOf(d);
    /* ⚠⚠ **찾는 중에도 제목만 뜬다** (2026-12-25). 대장님이
       **「도움말을 지금처럼 다 나열하면 보기도 안 좋다. 제목만 나열하고 제목을 누르면
       내용이 나열되게」** 하셨다.
       ⚠ 전에는 찾으면 걸린 항목이 **다 펼쳐져서**, 「논」처럼 여덟이 걸리면 화면이
          한없이 길어졌다. 이제는 걸린 제목만 줄줄이 뜨고, 누른 하나만 펼쳐진다. */
    var 펼침 = 번 === 펼친도움;
    return '<div class="도움' + (펼침 ? "" : " 접힘") + '">' +
      '<button class="도움머리" type="button" data-번="' + 번 + '">' +
        '<span>' + 도움말칠하기(d.머리, 말) + '</span>' +
        '<span class="도움화살">' + (펼침 ? "▼" : "▶") + '</span>' +
      '</button>' +
      '<div class="도움글">' + 도움말칠하기(d.글, 말) + '</div></div>';
  }).join("");

  var 머리들 = 칸.querySelectorAll(".도움머리");
  for(var i = 0; i < 머리들.length; i++){
    머리들[i].addEventListener("click", function(){
      var 번 = +this.getAttribute("data-번");
      펼친도움 = (펼친도움 === 번) ? -1 : 번;   /* 다시 누르면 접힌다 */
      도움말그리기();
    });
  }
  칸.scrollTop = 0;
}

function 도움말열기(){
  도움찾는말 = ""; 펼친도움 = -1;
  var 입 = $("#도움말찾기"); if(입) 입.value = "";
  도움말그리기();
  $("#도움말덮개").classList.add("열림");
}
function 도움말닫기(){ $("#도움말덮개").classList.remove("열림"); }

/* ═════════════ 설정 ═════════════ */
function 설정그리기(){
  var 칸 = $("#설정칸");
  칸.innerHTML =
    /* ⭐ 게임 이름과 부제목 — `03_정의.js` 에서 끌어온다 (손으로 적지 않는다) */
    '<div class="게임이름줄">' +
      '<div class="게임이름">' + 게임이름 + '</div>' +
      '<div class="게임부제">' + 게임부제 + '</div>' +
    '</div>' +
    '<div class="설정줄">' +
      '<div class="설정속">' +
        '<div class="설정이름">처음부터 다시 시작</div>' +
        '<div class="설정풀이">지금까지 모은 돈·작물·경험이 모두 지워지고 1단계로 돌아갑니다. ' +
        '되돌릴 수 없습니다.</div>' +
      '</div>' +
      '<button class="btn 빨강" id="다시단추" type="button">다시</button>' +
    '</div>';
  $("#다시단추").addEventListener("click", 다시묻기);
}

/* ⚠ 담긴 값까지 지우는 일이므로 **한 번 더 여쭙고** 지운다 */
var 다시확인 = false;
function 다시묻기(){
  var 단 = $("#다시단추");
  if(!다시확인){
    다시확인 = true;
    단.textContent = "정말 지울까요?";
    알림("\u26A0 한 번 더 누르면 모은 것이 모두 지워집니다");
    setTimeout(function(){
      다시확인 = false;
      if($("#다시단추")) $("#다시단추").textContent = "다시";
    }, 4000);
    return;
  }
  지우기();
}

function 설정열기(){ 설정그리기(); $("#설정덮개").classList.add("열림"); }
function 설정닫기(){ $("#설정덮개").classList.remove("열림"); }

/* ═════════════ 씨앗 고르는 창 ═════════════
   빈손으로 빈 논을 누르면 뜬다. 고르면 **손에 쥘 뿐 심기지는 않는다** —
   심는 것은 그 뒤에 누르거나 끈 칸부터다 (2026-12-25). */

/* ⭐ 지금 할 일이 이것을 잠그고 있나 — **걸음을 앞질러 하지 않게** (2026-12-25).
   ⚠ 「다 했나」와 상관없이 **그 걸음인 동안 내내** 잠근다. 창을 연 순간 다 한 것이 되는데
      거기서 풀어 주면 바로 다음 걸음까지 해버려, 막는 뜻이 없어진다. */
function 할일이막나(무엇){
  var q = 이번퀘스트();
  return !!(q && q.막기 === 무엇);
}

function 씨앗그리기(){
  var 칸 = $("#씨앗칸");
  칸.innerHTML = "";
  /* ⚠⚠ **「씨앗고르기」 를 막던 코드를 걷어냈다** (2026-12-26). 대장님이 「ㄱ」 하셨다.
     ⭐ 그것은 **「논을 누르세요」 가 따로 한 걸음이던 때**의 것이다. 12월 25일에
        「논을 누르세요 → 벼를 선택하세요 → 심으세요」 셋을 **「논에 벼를 세 칸 심으세요」
        한 걸음으로 합치면서**, 막을 다음 걸음이 없어졌다 — 빠뜨린 것이 아니라 없어진 것이다.
     ⚠ 그래도 어느 걸음에도 안 걸린 채 **코드만 남아 있어**, 이 방이 「왜 안 걸려 있지」
        하고 한참 헤맸다. 다음 방이 또 헤매지 않게 치운다.
     ⭐ `할일이막나()` 라는 장치 자체는 남는다 — 끌어심기·끌어거두기가 쓴다.
        그런 걸음을 다시 만들면 **그 걸음에 `막기:` 한 줄**을 적으면 된다. */
  열린작물().forEach(function(d){
    var 못삼 = S.돈 < d.씨값;
    var el = document.createElement("div");
    el.className = "씨앗" + (못삼 ? " 못삼" : "");
    el.setAttribute("data-id", d.id);   /* ⭐ 화살표가 이 작물을 집는다 */
    el.innerHTML =
      '<img src="' + 그림[품목맵[d.거둠품목].아이콘] + '" alt="">' +
      '<div class="씨앗이름">' + d.심는이름 + '</div>' +
      '<div class="씨앗값">씨 ' + 돈글(d.씨값) + ' · ' + 때글(d.초) + '</div>' +
      '<div class="씨앗창고">' + 품목맵[d.거둠품목].이름 + ' ' +
        (S.창고[d.거둠품목] || 0) + '/' + 창고한도() + '</div>';
    el.addEventListener("click", function(){ 씨앗고르기(d.id); });
    칸.appendChild(el);
  });
}

function 씨앗열기(){
  씨앗그리기();
  $("#씨앗덮개").classList.add("열림");
}

function 씨앗닫기(){
  $("#씨앗덮개").classList.remove("열림");
}

/* ⭐ 2026-12-25에 대장님이 **「선택하면 파종하는 이미지가 나타나고 클릭하면
   그때 심어줘야 한다」** 하셨다.
   ⚠ **고르는 것과 심는 것은 따로다.** 전에는 고르는 순간 그 칸에 바로 심겼는데,
      그러면 손이 나타날 틈이 없다. 이제 고르면 **손만 쥐고**, 그 뒤에 누르거나
      끈 칸부터 심긴다. 다른 농장 게임도 다 이 차례다. */
function 씨앗고르기(id){
  고른작물 = id;
  var 처음쥠 = !들고있는작물;
  들고있는작물 = id;          /* ⭐ 손에 쥔다 — 이제부터 손이 따라다닌다 */
  씨앗닫기();
  창고그리기();
  /* ⚠ 내려놓는 법을 모르면 갇힌다 — 처음 쥘 때 한 번 알려준다 */
  if(처음쥠) 알림(글속그림("손") + " " + 작물맵[id].심는이름 + " 씨앗을 쥐었습니다 — " +
                 "논을 눌러 심고, 풀밭을 누르면 내려놓습니다", true);
}

/* ═════════════ 주문 ═════════════ */
function 주문하나(){
  var 열 = 팔품목();
  var 수 = Math.min(열.length, 1 + Math.floor(Math.random()*주문수치.가짓수최대));
  var 섞 = 열.slice().sort(function(){ return Math.random() - 0.5; }).slice(0, 수);
  var 것들 = 섞.map(function(d){
    var 양 = 주문수치.양최소 + Math.floor(Math.random()*(주문수치.양최대 - 주문수치.양최소 + 1));
    return { 품목:d.id, 양:양 };
  });
  var 삯 = 0, 경 = 0;
  것들.forEach(function(g){
    var d = 품목맵[g.품목];
    삯 += d.값 * g.양 * 주문수치.값배;
    /* 경험은 품목 값에 따라 붙는다 — 값이 비싼 것을 보낼수록 많이 받는다 */
    경 += Math.max(1, Math.round(d.값 / 2)) * g.양 * 주문수치.경험배;
  });
  var 손 = 손님하나();
  /* ⭐ **그 손님이 어느 건물에 있는지** 적어 둔다 — 트럭이 거기까지 간다 (2026-12-25).
     ⭐ 2026-12-26부터 **사람이 집을 가진다** — 제 건물이 섰으면 거기, 아직이면 게시판. */
  return { 손님:손.이름, 얼굴:손.얼굴, 것들:것들, 삯:삯, 경험:경, 집:손님선자리(손) };
}

/* ═════════════ ⊕ 토지 구매 · 농지 칸 구매 ═════════════
   ⚠⚠ 2026-12-25에 **둘로 갈라졌다** (대장님이 **「구역구매보다는 토지구매」**,
      **「난 단계에 관계없이 토지는 구매하게 할것이다. 단 농지수량은 레벨당 2개씩
      구매가 가능하게 하려고 한다」** 하셨다).
      · **토지** — 아홉 칸 **자리**를 산다. 단계와 상관없다. 사도 농사는 못 짓는다.
      · **농지 칸** — 그 안의 한 칸을 산다. **단계 × 2** 까지만 살 수 있다.
   ⚠ **「토지 사기」라고 적지 않는다 — 「토지 구매」다.** */
var 살구역 = -1;
var 살칸 = -1;

function 구역그리기(){
  var 칸 = $("#구역칸"); if(!칸) return;
  칸.innerHTML = "";
  칸.appendChild(살칸 >= 0 ? 칸사기줄() : 토지사기줄());
}

/* ── 토지 한 장 ── */
function 토지사기줄(){
  var 값 = 다음토지값(), z = 토지자재();
  var 된다 = 토지살수있나();
  var el = document.createElement("div");
  el.className = "연구줄";
  var 드는 = [돈글(값)];
  자재정의.forEach(function(d){
    if(z[d.id] > 0) 드는.push(d.아이 + " " + d.이름 + " " + z[d.id] + "개");
  });
  var 가진 = ['<b' + (S.돈 < 값 ? ' class="모자람"' : '') + '>' + 돈알() + ' ' + S.돈 + "/" + 값 + '</b>'];
  자재정의.forEach(function(d){
    if(z[d.id] > 0){
      var 있 = S.자재[d.id] || 0;
      가진.push('<b' + (있 < z[d.id] ? ' class="모자람"' : '') + '>' + d.아이 + " " + 있 + "/" + z[d.id] + '</b>');
    }
  });
  el.innerHTML =
    '<div class="연구이름">땅을 한 장 더 삽니다</div>' +
    '<div class="연구풀이">땅 <b>' + (구역칸 * 구역칸) + '칸 자리</b>가 열립니다. ' +
      '다만 <b>자리만 열립니다</b> — 그 안의 칸은 <b>＋</b> 를 눌러 하나씩 따로 사셔야 합니다.</div>' +
    (토지자재드나()
      ? '<div class="연구풀이">\uD83E\uDDF1 이 땅부터는 <b>자재</b>도 듭니다. ' +
        '자재는 특별 주문으로만 들어옵니다.</div>' : "") +
    '<div class="구역칸셈">토지 ' + 토지산수() + ' / ' + (구역가로 * 구역세로) +
      '장 · 쓰는 칸 ' + 칸연수() + '칸</div>' +
    '<div class="연구풀이">드는 것 — ' + 드는.join(" · ") + '</div>' +
    '<div class="연구아래">' +
      '<div class="연구값">' + 가진.join(" · ") + '</div>' +
      '<button class="btn" type="button"' + (된다 ? '' : ' disabled') + '>사기</button>' +
    '</div>';
  if(된다) el.querySelector("button").addEventListener("click", 구역사기);
  return el;
}

/* ── 농지 한 칸 ── */
function 칸사기줄(){
  var 값 = 다음칸값(), 된다 = 칸살수있나(살칸), 까닭 = 칸못사는까닭(살칸);
  var el = document.createElement("div");
  el.className = "연구줄";
  el.innerHTML =
    '<div class="연구이름">땅을 한 칸 삽니다</div>' +
    '<div class="연구풀이">이 칸에 흙이 깔리고 바로 농사지을 수 있습니다.</div>' +
    '<div class="구역칸셈">쓰는 칸 ' + 칸연수() + ' / ' + 농지정의.length + '칸 · ' +
      '이번 단계에 <b>' + 칸남은수() + '칸</b> 더 살 수 있습니다</div>' +
    '<div class="연구풀이"><span class=\"짚\"></span>한 단계에 <b>' + 칸상한수치.단계당 + '칸</b>까지 삽니다. ' +
      '지금은 ' + S.단계 + '단계라 모두 ' + 칸상한() + '칸까지입니다.</div>' +
    '<div class="연구아래">' +
      '<div class="연구값' + (된다 ? '' : ' 못함') + '">' +
        (된다 ? '지금 ' + 돈글(S.돈) + ' 있습니다' : 까닭) + '</div>' +
      '<button class="btn" type="button"' + (된다 ? '' : ' disabled') + '>' +
        돈글(값) + ' 내고 사기</button>' +
    '</div>';
  if(된다) el.querySelector("button").addEventListener("click", 칸사기);
  return el;
}

function 구역열기(번){
  살구역 = 번; 살칸 = -1;
  구역그리기();
  $("#구역덮개").classList.add("열림");
}
function 칸사기열기(번){
  살칸 = 번; 살구역 = -1;
  구역그리기();
  $("#구역덮개").classList.add("열림");
}
function 구역닫기(){ $("#구역덮개").classList.remove("열림"); 살구역 = -1; 살칸 = -1; }

function 구역사기(){
  if(살구역 < 0 || 토지샀나(살구역) || !토지살수있나()) return;
  var 값 = 다음토지값(), z = 토지자재();
  S.돈 -= 값;
  자재정의.forEach(function(d){ if(z[d.id] > 0) S.자재[d.id] -= z[d.id]; });
  S.구역[살구역] = true;
  구역닫기();
  저장(); 위그리기();
  /* ⭐ 팻말과 화면을 다시 맞춘다. 흙은 아직 안 깐다 — 칸을 사야 깔린다 */
  칸보이기(); 구역팻말보이기(); 농지그리기(); 농지맞추기();
  /* ⭐ 땅만 사면 아직 논이 없다 — 바로 논 놓기로 넘겨 드린다 */
  사기모드 = "농지"; 보이는것만(); 사기띠보이기();
  알림("\u2295 땅을 한 장 샀습니다 — 이어서 논을 놓을 자리를 선택하십시오", true);
}

function 칸사기(){
  if(살칸 < 0 || !칸살수있나(살칸)) return;
  var 값 = 다음칸값();
  S.돈 -= 값;
  S.칸[살칸] = true;
  var 산번 = 살칸;
  구역닫기();
  저장(); 위그리기();
  바닥그리기(); 칸보이기(); 구역팻말보이기(); 농지그리기(); 농지맞추기();
  칸그리기(산번);
  /* ⭐ 더 살 수 없게 되면 띠를 거둔다 — 못 누르는 ＋ 만 남기지 않는다 */
  if(칸남은수() <= 0) 사기모드끄기(); else 사기띠보이기();
  알림("\u2295 " + 칸땅이름(산번) + 를을(칸땅이름(산번)) + " 한 칸 샀습니다 — 모두 " + 칸연수() + "칸이 되었습니다", true);
}

/* ═════════════ ⭐ 특별주문 ═════════════
   ⭐ 보통 주문을 다섯 건 보내면 한 건 뜬다. **증축 자재는 여기서만 들어온다.**
   ⚠ 요구하는 양이 보통의 서너 배라 창고를 비워두지 않으면 못 채운다. */
function 특별주문하나(){
  var 열 = 팔품목();
  var 수 = Math.min(열.length, 1 + Math.floor(Math.random() * 특별수치.가짓수최대));
  var 섞 = 열.slice().sort(function(){ return Math.random() - 0.5; }).slice(0, 수);
  var 것들 = 섞.map(function(d){
    var 폭 = 특별수치.양최대 - 특별수치.양최소 + 1;
    return { 품목:d.id, 양: 특별수치.양최소 + Math.floor(Math.random() * 폭) };
  });
  var 삯 = 0, 경 = 0;
  것들.forEach(function(g){
    var d = 품목맵[g.품목];
    삯 += d.값 * g.양 * 특별수치.값배;
    경 += Math.max(1, Math.round(d.값 / 2)) * g.양 * 특별수치.경험배;
  });
  /* 자재 — 몇 개를 줄지 먼저 뽑고, 하나씩 무엇을 줄지 무작위로 뽑는다.
     ⭐ 그래서 「철근이 모자란데 벽돌만 나온다」가 생긴다. 그것이 뒷심이 된다. */
  var 폭 = 특별수치.자재최대 - 특별수치.자재최소 + 1;
  var 몇 = 특별수치.자재최소 + Math.floor(Math.random() * 폭);
  /* ⭐ **특별주문도 짓기 자재만 준다** — 꾸미기 자재는 농사가 댄다 (2026-12-25) */
  var 줄자재 = {}, 골 = 자재갈래("짓기");
  for(var i = 0; i < 몇; i++){
    var z = 골[Math.floor(Math.random() * 골.length)].id;
    줄자재[z] = (줄자재[z] || 0) + 1;
  }
  var 손 = 손님하나();
  /* ⚠ **특별주문에도 집을 적는다** (2026-12-26) — 안 적혀 있어서 특별주문을 보내면
     트럭이 갈 곳을 몰라 **마을 바깥으로 나갔다.** 보통 주문과 한 쌍이다. */
  return { 손님:손.이름, 얼굴:손.얼굴, 것들:것들, 삯:삯, 경험:경,
           집:손님선자리(손), 자재:줄자재 };
}

/* ⭐⭐ **특별주문은 열 건에 한 번꼴로, 다만 꼭 열 건째는 아니다** (2026-12-25).
   대장님이 **「특별주문은 10건에 한번꼴로」**, **「무작위로 나타나게 해라」** 하셨다.
   ⚠ 그 전에는 **딱 다섯 건째마다** 떠서, 세고 있으면 언제 올지 훤히 보였다.
   ⭐ 이제 보낼 때마다 **다음 몇 건째에 올지**를 뽑아 둔다 — 평균은 열 건이지만
      어떤 때는 일곱 건에, 어떤 때는 열세 건에 온다. 그래서 기다림에 맛이 생긴다. */
function 다음특별뽑기(){
  var ㄴ = 특별수치.주문마다, 흔 = 특별수치.흔들림;
  return ㄴ - 흔 + Math.floor(Math.random() * (흔 * 2 + 1));
}

function 특별채우기(){
  if(S.특별) return;                                  /* 한 번에 한 건만 */
  if(!S.다음특별) S.다음특별 = 다음특별뽑기();
  if((S.보낸셈 || 0) < S.다음특별) return;
  S.보낸셈 -= S.다음특별;
  S.다음특별 = 다음특별뽑기();                        /* 다음 것을 새로 뽑는다 */
  S.특별 = 특별주문하나();
  알림("<span class=\"짚\"></span>특별주문이 왔습니다 — 증축 자재를 받습니다", true);
}

function 특별보내기(){
  var 주 = S.특별;
  if(!주 || !댈수있나(주)) return;
  /* ⚠ 보통 주문과 **한 쌍**이다 — 길이 끊기면 특별주문도 못 보낸다 */
  var 곳특 = 주문집(주);
  if(!길이어졌나(곳특)){
    알림(글속그림("트럭옆") + " <b>" +
         ((건물맵[곳특] && 건물맵[곳특].이름) || "그 집") +
         "</b> 까지 길이 이어지지 않았습니다 — <b>건설</b>에서 <b>길 고치기</b> 로 " +
         "창고까지 길을 이어 주십시오", true);
    return;
  }
  주.것들.forEach(function(g){ S.창고[g.품목] -= g.양; });
  S.돈 += 주.삯;
  var 글 = [];
  자재정의.forEach(function(z){
    var 몇 = 주.자재[z.id] || 0;
    if(몇 > 0){ S.자재[z.id] = (S.자재[z.id] || 0) + 몇; 글.push(z.아이 + " " + z.이름 + " " + 몇 + "개"); }
  });
  알림("<span class=\"짚\"></span>특별주문을 보냈습니다 — " + 돈글(주.삯) + " · " + 글.join(" · "), true);
  S.특별 = null;
  특별채우기();                                       /* 셈이 또 찼으면 바로 다음 것이 뜬다 */
  경험넣기(주.경험);
  저장(); 위그리기(); 창고그리기(); 주문그리기();
}

/* ⭐ **비운 자리에 「언제 찰지」를 적어 둔다** (2026-12-25).
   ⚠ `S.주문빈자리` 는 찰 때(밀리초)가 든 배열이다. 그 때가 지나면 주문이 들어온다. */
/* ⭐⭐⭐ **트럭이 창고에서 손님의 건물까지 달려간다** (2026-12-25).
   ⭐ 짐을 싣는 곳은 **창고**다. 거기서 나와 그 집 앞에 서고, 닿으면 사라진다.
   ⚠ 손님의 건물이 없으면(창고만 지었을 때) 마을 **오른쪽 바깥**으로 나간다.
   ⚠ 트럭은 `농지속` 안에 둔다 — 그래야 지도를 끌거나 키워도 **함께 움직인다.**
   ⚠ 트럭이 도착할 때까지 기다리지 않는다. 삯은 누르는 그 자리에서 들어오고,
      달리는 모습은 **보여주기**다. 기다리게 하면 이어서 보낼 수가 없다. */
function 트럭보내기(집id, 끝난뒤){
  var 속 = document.getElementById("농지속");
  if(!속){ if(끝난뒤) 끝난뒤(); return; }
  var 창 = 건물맵["창고"], 자1 = 건물자리(창);
  var 목 = 집id && 건물맵[집id] ? 건물자리(건물맵[집id]) : null;
  /* ⚠⚠⚠ **건물에 적힌 자리는 「밑바닥 한가운데」다** (2026-12-26). 대장님이
     **「트럭이 창고에서 떠나는것이 아니고 논에서 떠나고 논으로 돌아오고 있다」**
     하셨다.
     ⚠ `.건물` 의 꾸밈글이 `translate(-50%,-100%)` 라, `건물자리()` 가 돌려주는
        x·y 는 **왼쪽 위 귀퉁이가 아니라 밑바닥 한가운데**다. 그런데 여기서는
        그것을 귀퉁이로 보고 `크기/2` 와 `크기*0.8` 을 더하고 있었다. 창고 기준으로
        오른쪽 65 · 아래 104 만큼 밀려 **논 한복판**에서 떠났다.
     ⭐ `.달리는트럭` 도 똑같이 `translate(-50%,-100%)` 다 — **같은 자리를 쓰므로
        아무것도 더하지 않는다.** 그러면 트럭이 그 건물 발치에 선다.
     ⚠ 떠나는 자리와 닿는 자리는 **한 쌍**이다. 한쪽만 고치면 또 어긋난다. */
  var x1 = 자1.x, y1 = 자1.y;
  var x2 = 목 ? 목.x : x1 + 900;
  var y2 = 목 ? 목.y : y1;

  var el = document.createElement("img");
  el.className = "달리는트럭";
  /* ⭐ 가는 쪽을 보고 그림을 고른다 — 왼쪽으로 가면 뒤집는다 */
  el.src = 그림["트럭옆"];
  el.style.left = x1 + "px";
  el.style.top  = y1 + "px";
  el.style.transform = "translate(-50%,-100%) scaleX(" + (x2 < x1 ? -1 : 1) + ")";
  속.appendChild(el);

  /* 한 번 그려진 뒤에 자리를 옮겨야 **미끄러지듯** 간다 */
  requestAnimationFrame(function(){
    requestAnimationFrame(function(){
      el.style.left = x2 + "px";
      el.style.top  = y2 + "px";
    });
  });
  /* ⭐⭐ **짐을 내리면 창고로 되돌아온다** (2026-12-26). 대장님이 **「창고에서
     트럭에 물건을 실어주고 주문자가 있는 건물로 트럭이 이동하고 다시 창고로
     돌아오면 된다」** 하셨다. 전에는 그 집에 닿으면 **거기서 사라졌다.**
     ⚠ 걸음이 셋이다 — 가고(1.6초), 잠깐 서서 내리고(0.6초), 되돌아온다(1.6초).
        `.달리는트럭` 의 `transition` 이 1.6초이므로 **그 수를 여기와 맞춰 둔다.**
     ⚠ 돌아올 때 **그림을 반대로 뒤집어야** 뒷걸음질로 안 보인다. */
  setTimeout(function(){
    el.style.transform = "translate(-50%,-100%) scaleX(" + (x1 < x2 ? -1 : 1) + ")";
    el.style.left = x1 + "px";
    el.style.top  = y1 + "px";
    setTimeout(function(){
      el.classList.add("닿음");          /* 창고에 닿으면 스르르 사라진다 */
      setTimeout(function(){
        if(el.parentNode) el.parentNode.removeChild(el);
        if(끝난뒤) 끝난뒤();
      }, 400);
    }, 1600);
  }, 2200);
}

/* ⭐⭐ **주문 항목에 세울 얼굴** (2026-12-26). 그림이 들어왔으면 그림을, 아직이면
   글자 그림을 돌려준다 (CLAUDE.md 7-4: 그림이 없으면 글자로 둔다).
   ⚠ `주.얼굴` 이 아니라 **이름으로 `손님정의` 를 다시 찾는다.** 저장된 옛 주문에는
      `그림키` 가 안 담겨 있어서, 담긴 값만 믿으면 옛 판에서 얼굴이 안 뜬다.
   ⚠ 이 글은 `innerHTML` 에 들어간다 — `textContent` 자리에 쓰면 주소가 글자로 뜬다. */
/* ⭐⭐⭐ **주문이 지금 갈 곳** (2026-12-26). 대장님이 **「주문은 건물이 들어서면
   게시판으로 배달보다는 건물로 가도록 한다」** 하셨다.
   ⚠ `주.집` 은 **주문을 만들 때 한 번 적어 둔 값**이다. 그래서 떡집이 없을 때 난
      주문은 떡집을 **지은 뒤에도 게시판으로** 갔다.
   ⭐ 그러니 **담긴 값을 믿지 말고 그때그때 다시 센다.** 사람은 그대로이고 그 집이
      섰는지만 달라지므로, `손님선자리()` 에 다시 물으면 된다.
   ⚠ 읽는 자리가 **둘**이다 — 항목에 적는 집 이름과 트럭이 갈 곳. **한 쌍**이니
      둘 다 이 함수를 쓴다. 한쪽만 고치면 적힌 곳과 가는 곳이 어긋난다. */
/* ⭐⭐⭐ **주문은 건물이 서야 들어온다** (2026-12-26). 대장님이 **「주문은 퀘스트때를
   제외하고 건물이 창고 이외의 건물이 들어서면 작동하도록 하자」** 하셨다.
   ⚠ **게시판은 안 친다** — 짓는 것이 아니라 처음부터 서 있는 것이라, 그것을 치면
      이 규칙이 아무것도 막지 못한다.
   ⭐ 퀘스트가 주문을 시키는 걸음에서는 **연다** — 안 그러면 그 걸음에서 막힌다. */
function 주문열렸나(){
  var q = (typeof 이번퀘스트 === "function") ? 이번퀘스트() : null;
  if(q && q.할일 && q.할일.종류 === "주문") return true;
  return 건물정의.some(function(b){
    return b.id !== "창고" && b.id !== "게시판" && 건물지었나(b);
  });
}

function 주문집(주){
  var 손 = 손님정의.filter(function(h){ return h.이름 === 주.손님; })[0];
  if(손) return 손님선자리(손);
  return 주.집 || "게시판";          /* 손님을 넣기 전 옛 저장판 */
}

function 손님얼굴글(주){
  var 손 = 손님정의.filter(function(h){ return h.이름 === 주.손님; })[0];
  if(손 && 손.그림키 && 그림[손.그림키])
    return '<img src="' + 그림[손.그림키] + '" alt="' + 주.손님 + '">';
  return 주.얼굴 || "\uD83D\uDC67";
}

function 주문자리비우기(초){
  S.주문빈자리 = S.주문빈자리 || [];
  S.주문빈자리.push(Date.now() + 초 * 1000);
}

function 주문채우기(){
  /* ⭐ 아직 창고뿐이면 주문이 안 들어온다 */
  if(!주문열렸나()){ S.주문빈자리 = []; return; }
  /* 손님을 넣기 전에 저장된 주문에는 손님이 없다 — 그때 한 사람 붙여준다 */
  S.주문.forEach(function(주){
    if(!주.손님){ var 손 = 손님하나(); 주.손님 = 손.이름; 주.얼굴 = 손.얼굴; }
  });
  S.주문빈자리 = S.주문빈자리 || [];
  /* 때가 된 빈 자리를 채운다 */
  var 이제 = Date.now();
  S.주문빈자리 = S.주문빈자리.filter(function(때){
    if(때 <= 이제 && S.주문.length < 주문수()){ S.주문.push(주문하나()); return false; }
    return true;
  });
  /* 빈 자리도 기다리는 자리도 모자라면(처음 켤 때) 바로 채운다 */
  while(S.주문.length + S.주문빈자리.length < 주문수()) S.주문.push(주문하나());
}

/* 그 빈 자리가 몇 초 뒤에 차나 — 가장 가까운 것부터 */
function 주문기다림글(){
  var 들 = (S.주문빈자리 || []).slice().sort(function(a,b){ return a-b; });
  if(!들.length) return "";
  var 남 = Math.max(0, Math.ceil((들[0] - Date.now()) / 1000));
  return 때글(남) + " 뒤에 새 주문이 들어옵니다";
}

function 댈수있나(주){
  return 주.것들.every(function(g){ return (S.창고[g.품목]||0) >= g.양; });
}

/* 주문 한 건을 그린다. 보통 주문과 특별주문이 같은 모양을 쓴다 */
function 주문줄그리기(주, 특별인가){
  var el = document.createElement("div");
  el.className = "주문" + (특별인가 ? " 특별" : "");
  /* ⭐ 창고에 든 수를 섞어 「24/4」로 적지 않는다 (2026-12-22).
     손님이 **몇 개를 원하는지만** 적고, 댈 수 있는지는 빛깔로 가른다. */
  var 것글 = 주.것들.map(function(g){
    var d = 품목맵[g.품목];
    var 있 = S.창고[g.품목] || 0;
    return '<div class="것 '+(있 >= g.양 ? "넉넉" : "모자람")+'">' +
           '<img src="'+그림[d.아이콘]+'" alt="">' +
           '<span>'+g.양+'개</span></div>';
  }).join("");
  /* ⭐ 특별주문만 증축 자재를 더 준다 */
  var 자재글 = "";
  if(특별인가 && 주.자재){
    자재정의.forEach(function(z){
      var 몇 = 주.자재[z.id] || 0;
      if(몇 > 0) 자재글 += '<span class="자재값">' + z.아이 + ' ' + 몇 + '</span>';
    });
  }
  el.innerHTML =
    (특별인가 ? '<div class="특별띠"><span class="짚"></span>특별주문 — 증축 자재를 받습니다</div>' : '') +
    '<div class="손님">' +
      '<div class="얼굴">' + 손님얼굴글(주) + '</div>' +
      '<div class="손님이름">'+(주.손님 || "손님")+'</div>' +
      /* ⭐ 어느 건물의 손님인지 적는다 — 트럭이 갈 곳이다 (2026-12-25) */
      (function(){ var 곳 = 주문집(주);
         return (곳 && 건물맵[곳]) ? '<div class="손님집">'+건물맵[곳].이름+'</div>' : ''; })() +
    '</div>' +
    '<div class="것들">'+것글+'</div>' +
    '<div class="삯">' +
      '<span class="돈값"><i class="미니동전"></i>'+주.삯+'</span>' +
      '<span class="경험값">경험 +'+주.경험+'</span>' +
      자재글 +
    '</div>' +
    '<button class="btn" type="button"'+(댈수있나(주) ? "" : " disabled")+'>보내기</button>' +
    /* ⭐ **버리기는 보통 주문에만 붙는다** (2026-12-25). 채울 수 없는 주문에 자리가
       묶이지 않게 하는 길이다. 버리면 삯은 못 받지만 **30초**면 새 주문이 들어온다 —
       보내고 기다리는 3분보다 훨씬 짧다. */
    (특별인가 ? '' : '<button class="버리기" type="button">버리기</button>');
  return el;
}

/* ⭐ **주문을 버린다** (2026-12-25) — 삯은 못 받고, 그 자리는 30초 뒤에 찬다 */
function 주문버리기(번){
  var 주 = S.주문[번];
  if(!주) return;
  S.주문.splice(번, 1);
  주문자리비우기(주문수치.버린뒤초);
  주문채우기();
  알림("\uD83D\uDDD1\uFE0F 주문을 버렸습니다 — " + 때글(주문수치.버린뒤초) + " 뒤에 새 주문이 들어옵니다");
  저장(); 주문그리기();
}

function 주문그리기(){
  var 칸 = $("#주문칸");
  칸.innerHTML = "";
  /* ⭐ 특별주문이 있으면 맨 위에 선다 */
  if(S.특별){
    var 특 = 주문줄그리기(S.특별, true);
    특.querySelector("button").addEventListener("click", 특별보내기);
    칸.appendChild(특);
  }
  if(!주문열렸나() && !S.주문.length && !S.특별){
    var 빈 = document.createElement("div");
    빈.className = "주문없음";
    빈.innerHTML = "아직 주문이 없습니다<br>" +
                   "<b>건설</b>에서 건물을 지으면 그 집 사람이 주문을 냅니다";
    칸.appendChild(빈);
  }
  S.주문.forEach(function(주, 번){
    var el = 주문줄그리기(주, false);
    el.querySelector("button").addEventListener("click", function(){ 보내기(번); });
    var 버 = el.querySelector(".버리기");
    if(버) 버.addEventListener("click", function(){ 주문버리기(번); });
    칸.appendChild(el);
  });
  /* ⭐ **기다리는 자리를 빈 항목으로 보여준다** (2026-12-25) — 자리가 사라지지 않고
     「언제 오는지」가 보여야, 기다릴지 다른 일을 할지 고를 수 있다. */
  (S.주문빈자리 || []).slice().sort(function(a,b){ return a-b; }).forEach(function(때){
    var 남 = Math.max(0, Math.ceil((때 - Date.now()) / 1000));
    var el = document.createElement("div");
    el.className = "주문 기다림";
    el.innerHTML = '<div class="기다림글">새 주문이<br><b>' + 때글(남) + '</b><br>뒤에 옵니다</div>';
    칸.appendChild(el);
  });
  /* ⚠ 알림은 주문칸 **바깥**에 적는다 — 주문칸은 가로로 늘어놓는 자리라
     글을 넣으면 주문 항목이 눌려 좁아진다 */
  var 알림칸 = $("#특별알림");
  if(알림칸){
    if(S.특별) 알림칸.textContent = "";
    else {
      /* ⚠ **몇 건 남았는지 딱 적지 않는다** (2026-12-25) — 무작위라 그 수가 틀리고,
         적어 두면 세면서 기다리게 되어 무작위로 둔 뜻이 없어진다. */
      알림칸.textContent = "<span class=\"짚\"></span>주문을 " + 특별수치.주문마다 + "건쯤 보내면 특별주문이 옵니다";
    }
  }
  주문셈고치기();
}

/* 보낼 수 있는 주문이 몇인지 단추에 적는다 — 없으면 안 뜬다 */
function 주문셈고치기(){
  var 몇 = S.주문.filter(댈수있나).length + ((S.특별 && 댈수있나(S.특별)) ? 1 : 0);
  var el = $("#주문셈");
  el.textContent = 몇;
  el.classList.toggle("뜸", 몇 > 0);
}

function 주문열기(){ 주문그리기(); $("#덮개").classList.add("열림"); }
function 주문닫기(){ $("#덮개").classList.remove("열림"); }

function 보내기(번){
  var 주 = S.주문[번];
  if(!주 || !댈수있나(주)) return;
  /* ⚠⚠ **길이 끊기면 못 보낸다** (2026-12-26). 대장님이 **「도로로 연결이 안되면
     주문이 안된다고 알림을 주자」** 하셨다. */
  var 곳 = 주문집(주);
  if(!길이어졌나(곳)){
    알림(글속그림("트럭옆") + " <b>" +
         ((건물맵[곳] && 건물맵[곳].이름) || "그 집") +
         "</b> 까지 길이 이어지지 않았습니다 — <b>건설</b>에서 <b>길 고치기</b> 로 " +
         "창고까지 길을 이어 주십시오", true);
    return;
  }
  주.것들.forEach(function(g){ S.창고[g.품목] -= g.양; });
  S.돈 += 주.삯;
  /* ⭐ **주문은 트럭이 실어 간다** (2026-12-25). 대장님이 **「트럭은 주문을 처리하는
     모습으로」** 하셨다. 이모지 대신 우리 트럭 그림을 쓴다 — 기차가 하는 무역과
     한눈에 갈린다. */
  트럭보내기(주문집(주));              /* ⭐ 트럭이 그 집까지 달려간다 */
  알림(글속그림("트럭옆") + " " + (주.손님 || "손님") + "에게 보냈습니다 — " + 돈글(주.삯));
  S.주문.splice(번, 1);
  주문자리비우기(주문수치.보낸뒤초);     /* ⭐ 보낸 자리는 3분 뒤에 찬다 */
  주문채우기();
  /* ⭐ 다섯 건을 보내면 특별주문이 뜬다 */
  S.보낸셈 = (S.보낸셈 || 0) + 1;
  특별채우기();
  경험넣기(주.경험);
  저장(); 위그리기(); 창고그리기(); 주문그리기();
}

/* ═════════════ 🚂 기차 — 무역 ═════════════
   ⭐⭐⭐ 대장님이 **「창고에서 파는 가격보다는 비싸고 건물자재나 토지구매용 자재 또는
      특수아이템을 주도록 하자」** 하셨다 (2026-12-25).
   ⭐ 주문(트럭)과 가르는 점이 넷이다 —
      **짐칸이 여럿** · **한 칸에 담는 양이 많다** · **삯이 창고 값의 3배** ·
      **자재와 거름을 함께 싣고 온다.**
   ⚠ `S.기차` 는 **배열**이다 — 10레벨마다 한 대씩 늘어 네 대까지 선다.
   ⚠ 보낸 자리는 **10분** 뒤에 다음 기차가 들어온다. */
function 기차짐하나(){
  var 열 = 팔품목();
  if(!열.length) return null;
  var 칸수 = 기차수치.짐칸최소 +
             Math.floor(Math.random() * (기차수치.짐칸최대 - 기차수치.짐칸최소 + 1));
  칸수 = Math.min(칸수, 열.length);
  var 쓴것 = {}, 것들 = [], 삯 = 0, 경 = 0;
  for(var i = 0; i < 칸수; i++){
    var d, 돌 = 0;
    do { d = 열[Math.floor(Math.random() * 열.length)]; 돌++; } while(쓴것[d.id] && 돌 < 20);
    if(쓴것[d.id]) continue;
    쓴것[d.id] = true;
    var 양 = 기차수치.양최소 +
             Math.floor(Math.random() * (기차수치.양최대 - 기차수치.양최소 + 1));
    /* ⭐ **작물이면 5~10배로 늘린다** (2026-12-25) — 조리법이 없는 것이 작물이다 */
    if(작물인가(d.id)){
      var ㄱ = 기차수치.작물배최소, ㄴ = 기차수치.작물배최대;
      양 *= ㄱ + Math.floor(Math.random() * (ㄴ - ㄱ + 1));
    }
    것들.push({ 품목:d.id, 양:양 });
    삯 += d.값 * 양 * 기차수치.값배;
    경 += Math.max(1, Math.round(d.값 / 2)) * 양 * 기차수치.경험배;
  }
  /* ⭐⭐⭐ **기차는 무조건 자재를 준다** (2026-12-25). 대장님이 **「기차는 무조건
     자재를 준다. 작물 천개 생산은 기차하고는 별개다」** 하셨다.
     ⚠ 한때 실은 작물 수로 자재를 셈했다가 **스무 대를 뽑아도 하나도 안 나왔다** —
        짐에 실리는 작물이 많아야 백 개 남짓이라 천 개에 닿지를 않았다.
     ⭐ 작물 천 개마다 받는 자재는 **거둘 때 따로 쌓인다** (`작물셈넣기`). 여기와 상관없다. */
  var 자 = {}, 자재몇 = Math.max(1, Math.floor(것들.length / 기차수치.짐칸당자재));
  /* ⭐ **기차는 짓기 자재만 싣는다** — 꾸미기 자재는 농사가 댄다 (2026-12-25) */
  var 골 = 자재갈래("짓기").sort(function(){ return Math.random() - 0.5; });
  for(var k = 0; k < 자재몇; k++){
    var z = 골[k % 골.length].id;
    자[z] = (자[z] || 0) + 1;
  }
  return { 것들:것들, 삯:삯, 경험:경, 자재:자, 거름:1 + Math.floor(Math.random() * 3) };
}

/* 빈 자리에 「언제 들어올지」를 적어 둔다 — 주문의 빈 자리와 같은 방식이다 */
/* ⚠ `S.기차빈자리` 의 한 자리는 `{ 때, 줄인, 한도 }` 다 —
   **때**는 기차가 들어올 때, **줄인**은 지금까지 눌러서 당긴 초, **한도**는 더 당길 수 있는 끝. */
function 기차자리비우기(){
  S.기차빈자리 = S.기차빈자리 || [];
  /* ⭐ 1시간에서 3시간 사이로 **무작위** — 언제 올지 몰라야 들여다볼 맛이 난다 */
  var ㄱ = 기차수치.올때초최소, ㄴ = 기차수치.올때초최대;
  var ㄷ = 기차수치.줄임한도최소, ㄹ = 기차수치.줄임한도최대;
  S.기차빈자리.push({
    때: Date.now() + (ㄱ + Math.floor(Math.random() * (ㄴ - ㄱ + 1))) * 1000,
    줄인: 0,
    한도: ㄷ + Math.floor(Math.random() * (ㄹ - ㄷ + 1))
  });
}

/* ⭐ **누를 때마다 10초씩 당겨진다** (2026-12-25) — 한 기차에서 30분~1시간까지만 */
function 기차거들기(자리번){
  if(!거들터울됐나()) return;        /* ⭐ 작물·공장과 같은 터울이다 */
  var 들 = 기차빈자리들();
  var 자 = 들[자리번];
  if(!자) return;
  if(자.줄인 >= 자.한도){
    알림("이 기차는 더 재촉할 수 없습니다 — 이미 " + 때글(자.줄인) + " 당겼습니다");
    return;
  }
  var 줄 = Math.min(거들기수치.초, 자.한도 - 자.줄인);
  자.때 -= 줄 * 1000;
  자.줄인 += 줄;
  if(자.때 <= Date.now()){ 기차채우기(); 저장(); 기차그리기(); return; }
  저장(); 기차그리기();
}

/* 저장된 옛 판은 빈 자리가 **숫자**였다 — 객체로 바꿔 읽는다 */
function 기차빈자리들(){
  S.기차빈자리 = (S.기차빈자리 || []).map(function(자){
    return (typeof 자 === "number")
      ? { 때:자, 줄인:0, 한도:기차수치.줄임한도최소 }
      : 자;
  });
  return S.기차빈자리.slice().sort(function(a, b){ return a.때 - b.때; });
}

function 기차채우기(){
  if(!건물맵["기차역"] || !건물지었나(건물맵["기차역"])) return;
  S.기차 = S.기차 || [];
  S.기차빈자리 = S.기차빈자리 || [];
  var 이제 = Date.now(), 몇 = 기차수();
  기차빈자리들();                      /* 옛 판의 숫자 자리를 객체로 고쳐 둔다 */
  S.기차빈자리 = S.기차빈자리.filter(function(자){
    if(자.때 <= 이제 && S.기차.length < 몇){
      var 짐 = 기차짐하나();
      if(짐){ S.기차.push(짐); return false; }
    }
    return true;
  });
  while(S.기차.length + S.기차빈자리.length < 몇){
    var 첫 = 기차짐하나();
    if(!첫) break;
    S.기차.push(첫);
  }
}

function 기차보내기(번){
  S.기차 = S.기차 || [];
  var 짐 = S.기차[번];
  if(!짐 || !댈수있나(짐)) return;
  짐.것들.forEach(function(g){ S.창고[g.품목] -= g.양; });
  S.돈 += 짐.삯;
  S.자재 = S.자재 || {};
  자재정의.forEach(function(z){
    var 몇 = 짐.자재[z.id] || 0;
    if(몇) S.자재[z.id] = (S.자재[z.id] || 0) + 몇;
  });
  if(짐.거름) 창고넣기("거름", 짐.거름);
  경험넣기(짐.경험);
  S.기차.splice(번, 1);
  기차자리비우기();
  기차채우기();
  알림(글속그림("트럭옆") + " 기차가 떠났습니다 — " + 돈글(짐.삯) + "과 자재를 받았습니다", true);
  저장(); 위그리기(); 창고그리기(); 기차그리기();
}

function 기차기다림글(){
  var 들 = 기차빈자리들();
  if(!들.length) return "";
  return 때글(Math.max(0, Math.ceil((들[0].때 - Date.now()) / 1000))) + " 뒤에 다음 기차가 들어옵니다";
}

function 기차줄그리기(짐, 번){
  var el = document.createElement("div");
  el.className = "기차";
  var 것글 = 짐.것들.map(function(g){
    var d = 품목맵[g.품목], 있 = S.창고[g.품목] || 0;
    return '<div class="짐칸 ' + (있 >= g.양 ? "넉넉" : "모자람") + '">' +
           '<img src="' + 그림[d.아이콘] + '" alt="">' +
           '<span>' + 있 + ' / ' + g.양 + '</span></div>';
  }).join("");
  var 자재글 = "";
  자재정의.forEach(function(z){
    var 몇 = 짐.자재[z.id] || 0;
    if(몇) 자재글 += '<span class="자재값">' + z.아이 + ' ' + 몇 + '</span>';
  });
  if(짐.거름) 자재글 += '<span class="자재값">' + 글속그림("거름") + ' ' + 짐.거름 + '</span>';
  el.innerHTML =
    '<div class="기차띠">짐칸을 다 채우면 기차가 떠납니다</div>' +
    '<div class="짐칸들">' + 것글 + '</div>' +
    '<div class="삯">' +
      '<span class="돈값"><i class="미니동전"></i>' + 짐.삯 + '</span>' +
      '<span class="경험값">경험 +' + 짐.경험 + '</span>' + 자재글 +
    '</div>' +
    '<button class="btn" type="button"' + (댈수있나(짐) ? "" : " disabled") + '>보내기</button>';
  el.querySelector("button").addEventListener("click", function(){ 기차보내기(번); });
  return el;
}

function 기차그리기(){
  var 칸 = document.getElementById("기차칸");
  if(!칸) return;
  기차채우기();
  칸.innerHTML = "";
  (S.기차 || []).forEach(function(짐, 번){ 칸.appendChild(기차줄그리기(짐, 번)); });
  기차빈자리들().forEach(function(자, 번){
    var 남 = Math.max(0, Math.ceil((자.때 - Date.now()) / 1000));
    var 더 = Math.max(0, 자.한도 - 자.줄인);
    var el = document.createElement("div");
    el.className = "기차 기다림" + (더 > 0 ? " 거들수있음" : "");
    el.innerHTML = '<div class="기다림글">다음 기차가<br><b>' + 때글(남) + '</b><br>뒤에 들어옵니다' +
      (더 > 0
        ? '<div class="거들라">눌러서 재촉하기 — 한 번에 ' + 기차수치.누름당초 + '초<br>' +
          '<span class="거들남">' + 때글(더) + ' 더 당길 수 있습니다</span></div>'
        : '<div class="거들라 끝">더 재촉할 수 없습니다</div>') + '</div>';
    if(더 > 0) el.addEventListener("click", function(){ 기차거들기(번); });
    칸.appendChild(el);
  });
  var 셈 = document.getElementById("기차셈글");
  if(셈) 셈.textContent = "기차는 " + 기차수치.레벨마다 + "단계마다 한 대씩 늘어 " +
                          기차수치.최대 + "대까지 섭니다 — 지금은 " + 기차수() + "대입니다";
}

function 기차열기(){
  document.getElementById("기차덮개").classList.add("열림");
  기차그리기();
}
function 기차닫기(){ document.getElementById("기차덮개").classList.remove("열림"); }

/* ═════════════ 농지 다시 그리기 ═════════════ */
function 농지그리기(){
  S.농지.forEach(function(칸, 번){ 칸그리기(번); });
}

/* ═════════════ 시작 ═════════════ */
function 시작(){
  농지판 = $("#농지판"); 농지속 = $("#농지속"); 바닥 = $("#바닥");

  var 불 = 불러오기();
  S = 불 ? 불 : 새상태();
  if(!열린작물().some(function(d){ return d.id === 고른작물; }))
    고른작물 = 열린작물()[0].id;

  /* ⭐ 아래 단추 속 그림 — 2026-12-22에 받아 넣었다 */
  /* ⭐ 2026-12-26에 설정 톱니를 **css 그림에서 받은 그림으로** 바꿨다 —
     대장님이 꿈의마을 톱니와 견주시고 「톱니 그림을 받는다」 하셨다. */
  /* ⭐ 2026-12-26에 아래 단추 여섯을 **다 그림으로** 바꿨다. 대장님이
     **「이모지는 사용하지 말아라. 다 이미지를 만들어서 사용하자」** 하셨다 — 7-4. */
  /* ⭐ 길 고치기를 마치는 단추 (2026-12-26) */
  $("#도로끝").addEventListener("click", 도로모드끄기);
  /* ⭐⭐ **옛 저장판에도 길을 놓아 준다** — 도로를 넣기 전에 지은 건물은 길이 없어서
     주문을 하나도 못 보내게 된다. 처음 켤 때 한 번 다 이어 준다. */
  길새로셈();

  $("#돈그림").src = 그림["돈아이콘"];
  $("#경험그림").src = 그림["경험아이콘"];
  $("#지도단추그림").src = 그림["지도아이콘"];
  $("#도움말돋보기").src = 그림["돋보기아이콘"];
  /* ⭐⭐ **자재 넷의 `아이` 를 받은 그림으로 갈아끼운다** (2026-12-26).
     ⚠ `자재정의` 는 `03_정의.js` 에 있어 **그림보다 먼저** 읽힌다 — 그래서 여기서 바꾼다.
     ⭐ `아이` 를 쓰던 열네 자리가 **한 줄로** 다 그림이 된다. 모두 innerHTML 자리다. */
  자재정의.forEach(function(z){
    if(z.그림키 && 그림[z.그림키])
      z.아이 = '<img class="자재알" src="' + 그림[z.그림키] + '" alt="">';
  });
  $("#도움말단추그림").src = 그림["도움말아이콘"];
  $("#설정단추그림").src = 그림["설정아이콘"];
  $("#건설단추그림").src = 그림["건설아이콘"];
  $("#상점단추그림").src = 그림["상점아이콘"];
  $("#창고단추그림").src = 그림["창고아이콘"];
  $("#주문단추그림").src = 그림["주문아이콘"];

  농지만들기();
  도구만들기();          /* ✋ 손가락을 따라다니는 손과 낫 */
  구역팻말만들기();      /* ⊕ 안 산 구역의 팻말 */
  칸보이기();            /* 산 구역의 칸만 보인다 */
  구역팻말보이기();
  건물세우기();
  풀밭깔기();
  땅읽기(바닥그리기);   /* 논·밭 그림을 다 읽은 뒤에 깐다 */
  농지맞추기();
  주문채우기();

  위그리기(); 창고그리기(); 주문그리기(); 농지그리기();
  틱달기();

  $("#주문단추").addEventListener("click", 주문열기);
  $("#닫기").addEventListener("click", 주문닫기);
  $("#기차닫기").addEventListener("click", 기차닫기);   /* ⭐ 기차 무역 창 */
  $("#씨앗닫기").addEventListener("click", 씨앗닫기);
  $("#상점단추").addEventListener("click", 상점열기);
  $("#상점닫기").addEventListener("click", 상점닫기);
  $("#상점덮개").addEventListener("click", function(e){ if(e.target === this) 상점닫기(); });
  $("#창고단추").addEventListener("click", 창고열기);
  $("#창고닫기").addEventListener("click", 창고닫기);
  $("#도움말단추").addEventListener("click", 도움말열기);
  $("#도움말닫기").addEventListener("click", 도움말닫기);
  $("#설정단추").addEventListener("click", 설정열기);
  $("#설정닫기").addEventListener("click", 설정닫기);
  $("#연구닫기").addEventListener("click", 시설닫기);
  $("#구역닫기").addEventListener("click", 구역닫기);
  $("#건설단추").addEventListener("click", 건설열기);
  /* ⭐ 위줄을 누르면 펼쳐지고, 다시 누르면 접힌다.
     오른쪽 화살표도 그 위줄 안이라 눌러도 줄어든다. */
  $("#퀘스트윗").addEventListener("click", 퀘스트뒤집기);
  $("#도움말찾기").addEventListener("input", function(){
    도움찾는말 = this.value; 펼친도움 = -1; 도움말그리기();
  });
  $("#도움말지우기").addEventListener("click", function(){
    도움찾는말 = ""; 펼친도움 = -1;
    $("#도움말찾기").value = ""; $("#도움말찾기").focus(); 도움말그리기();
  });
  $("#건설닫기").addEventListener("click", 건설닫기);
  /* 덮개의 빈 자리를 눌러도 닫힌다 */
  $("#덮개").addEventListener("click", function(e){ if(e.target === this) 주문닫기(); });
  $("#씨앗덮개").addEventListener("click", function(e){ if(e.target === this) 씨앗닫기(); });
  $("#창고덮개").addEventListener("click", function(e){ if(e.target === this) 창고닫기(); });
  $("#도움말덮개").addEventListener("click", function(e){ if(e.target === this) 도움말닫기(); });
  $("#설정덮개").addEventListener("click", function(e){ if(e.target === this) 설정닫기(); });
  $("#연구덮개").addEventListener("click", function(e){ if(e.target === this) 시설닫기(); });
  $("#구역덮개").addEventListener("click", function(e){ if(e.target === this) 구역닫기(); });
  $("#건설덮개").addEventListener("click", function(e){ if(e.target === this) 건설닫기(); });
  끌기달기();

  /* 🔍 확대·축소와 🗺 지도 (2026-12-25) */
  $("#키우기").addEventListener("click", 보기키우기);
  $("#줄이기").addEventListener("click", 보기줄이기);
  $("#지도단추").addEventListener("click", function(){
    지도열림 ? 지도닫기() : 지도열기();
  });
  $("#지도닫기").addEventListener("click", 지도닫기);
  $("#사기띠끝").addEventListener("click", 사기모드끄기);   /* ⭐ 땅 사기를 그만둔다 */
  $("#지도").addEventListener("click", 지도누름);

  /* ⭐ 위쪽 알약을 누르면 그것이 무엇인지 설명이 뜬다 (2026-12-22) */
  $("#돈칸").addEventListener("click", function(){
    알림(돈알() + " 돈입니다. 씨앗을 사는 데 쓰고, 주문을 보내면 늘어납니다. " +
         "지금 " + 돈글(S.돈) + " 있습니다.", true);
  });
  $("#단계칸").addEventListener("click", function(){
    알림(경험알() + " 경험입니다. 작물을 거두거나 주문을 보내면 찹니다. " +
         "다 차면 단계가 올라 새 작물이 열립니다. " +
         "지금 " + S.단계 + "단계 · " + S.경험 + " / " + 임시.단계경험(S.단계) + " 입니다.", true);
  });

  /* ⚠⚠ **눕히면 따라가고, 창 모양에도 맞춘다** (2026-12-25에 대장님이 그렇게 정하셨다).
     ⚠ `resize` 하나로는 모자란다 — 휴대폰을 눕히면 `orientationchange` 가 먼저 오고,
        그 순간에는 `clientWidth`·`clientHeight` 가 **아직 옛 값**이다. 그래서 바로
        재면 세로 기준으로 맞춰 버린다. 한 박자 쉬고 다시 잰다.
     ⭐ `농지맞추기()` 가 보기를 다시 채우고 `보이는것만()` 까지 부르므로,
        새 화면에 드는 칸만 남는다. */
  window.addEventListener("resize", 농지맞추기);
  window.addEventListener("orientationchange", function(){
    setTimeout(농지맞추기, 60);
    setTimeout(농지맞추기, 350);   /* 돌아가는 동안 두 번 — 느린 기기를 위해 */
  });
  window.addEventListener("beforeunload", 저장);

  /* ⚠ **처음 켤 때 뜨던 알림을 지웠다** (2026-12-25). 「논을 눌러 벼를 심으세요.
     누른 채 끌면 여러 칸이 한꺼번에 심깁니다」라고 떴는데, 이제 **할 일 1·2·3번**이
     누르기·선택하기·심기를 차례로 가르치고 **끌기는 5번**에서 가르친다.
     앞질러 말하면 배우는 차례가 흐트러진다 — 대장님이 **「지워라」** 하셨다. */
}

시작();
</script>
</body>
</html>
