/* ==========================================================
   STICKS: shared game code
   Every game page loads this file and calls SticksGame.init().
   A fix or change here applies to every mode.
   ========================================================== */
(function(){
  var MAP = {0:"abcdef",1:"bc",2:"abdeg",3:"abcdg",4:"bcfg",5:"acdfg",6:"acdefg",7:"abc",8:"abcdefg",9:"abcdfg"};
  var SEGS = "abcdefg".split("");
  var lookup = {};
  Object.keys(MAP).forEach(function(n){ lookup[MAP[n].split("").sort().join("")] = n; });

  function init(opts){
    opts = opts || {};
    var app = document.getElementById("app");
    var CFG = window.STICKS_CONFIG;
    if (!CFG){
      app.innerHTML = "<p>Could not load data/config.js. Make sure the data folder sits next to this page.</p>";
      return;
    }
    var showQuestion = opts.showQuestion !== false;
    var QUESTIONS = showQuestion ? (window.STICKS_QUESTIONS || []) : [];
    var fallbackDigits = (showQuestion ? CFG.randomDigits : CFG.hardModeDigits) || 3;
    var LIVES = CFG.lives || 6;
    var BASE_BUDGET = (CFG.stickBudget === undefined) ? "exact" : CFG.stickBudget;
    var HINT_COST = (CFG.hintCost === undefined) ? 1 : CFG.hintCost;

    app.innerHTML =
      '<a class="back" href="index.html">← Home</a>' +
      '<h1>' + (opts.title || "Sticks") + '</h1>' +
      '<p class="sub">' + (opts.intro || "") + '</p>' +
      (showQuestion ? '<div class="q" id="question" aria-live="polite"></div>' : '') +
      '<section class="board" aria-label="Game board">' +
        '<div class="stats"><div>Sticks left: <b id="left"></b></div><div>Lives: <b id="lives"></b></div></div>' +
        '<div class="digits" id="digits"></div>' +
        '<p class="hintline" id="hintline" aria-live="polite"></p>' +
        '<div class="actions">' +
          '<button class="btn" id="hint">Hint</button>' +
          '<button class="btn" id="clear">Clear sticks</button>' +
          '<button class="btn main" id="submit" disabled>Submit guess</button>' +
        '</div>' +
        '<p id="msg" role="status" aria-live="polite"></p>' +
      '</section>' +
      '<h2>Your guesses</h2><div id="history"></div>' +
      '<h2>How it works</h2>' +
      '<p class="rules">Tap a slot to place or remove a stick. Every digit is drawn like a calculator display, so a <b>0</b> takes 6 sticks, a <b>1</b> takes 2 and an <b>8</b> takes 7. After each guess, <b>green</b> means the right digit in the right place, <b>yellow</b> means the digit is in the answer but elsewhere, and <b>gray</b> means it isn’t in the answer. A wrong guess costs one life.</p>';

    var $ = function(id){ return app.querySelector("#" + id); };
    var digitsEl = $("digits"), leftEl = $("left"), livesEl = $("lives"), submitEl = $("submit"),
        clearEl = $("clear"), msgEl = $("msg"), histEl = $("history"), qEl = $("question"),
        hintBtn = $("hint"), hintLine = $("hintline");
    var target, digitCount, budget, livesLeft, guesses, state, over, current, hintUsed, queue = [];
    var readEls = [], segEls = [];

    function nextQuestion(){
      if (!QUESTIONS.length) return null;
      if (!queue.length){
        queue = QUESTIONS.slice();
        if (CFG.shuffleQuestions !== false){
          for (var i = queue.length - 1; i > 0; i--){
            var j = Math.floor(Math.random() * (i + 1)), t = queue[i]; queue[i] = queue[j]; queue[j] = t;
          }
        }
      }
      return queue.shift();
    }

    function build(){
      digitsEl.innerHTML = ""; readEls = []; segEls = [];
      digitsEl.classList.toggle("compact", digitCount > 3);
      for (var i = 0; i < digitCount; i++){
        var wrap = document.createElement("div"); wrap.className = "digit";
        var cell = document.createElement("div"); cell.className = "cell";
        segEls[i] = {};
        SEGS.forEach(function(s){
          var b = document.createElement("button");
          b.type = "button";
          b.className = "seg " + ("adg".indexOf(s) > -1 ? "h " : "v ") + s;
          b.setAttribute("aria-label", "Digit " + (i + 1) + ", stick " + s);
          b.setAttribute("aria-pressed", "false");
          b.addEventListener("click", (function(idx, seg){ return function(){ toggle(idx, seg); }; })(i, s));
          cell.appendChild(b); segEls[i][s] = b;
        });
        var r = document.createElement("div"); r.className = "read";
        wrap.appendChild(cell); wrap.appendChild(r); digitsEl.appendChild(wrap); readEls.push(r);
      }
    }

    function used(){ var n = 0; state.forEach(function(d){ n += Object.keys(d).length; }); return n; }
    function digitOf(i){ return lookup[Object.keys(state[i]).sort().join("")]; }
    function emptyState(){ var s = []; for (var i = 0; i < digitCount; i++) s.push({}); return s; }
    function say(t){ msgEl.textContent = t; }

    function toggle(i, s){
      if (over) return;
      if (state[i][s]) delete state[i][s];
      else {
        if (used() >= budget){ say("You are out of sticks. Remove one to place another."); return; }
        state[i][s] = true;
      }
      say(""); render();
    }

    function render(){
      var ok = true;
      for (var i = 0; i < digitCount; i++){
        SEGS.forEach(function(s){
          var on = !!state[i][s];
          segEls[i][s].classList.toggle("on", on);
          segEls[i][s].setAttribute("aria-pressed", on);
        });
        var d = digitOf(i), has = Object.keys(state[i]).length > 0;
        readEls[i].textContent = d !== undefined ? d : (has ? "?" : "");
        readEls[i].classList.toggle("bad", d === undefined && has);
        if (d === undefined) ok = false;
      }
      leftEl.textContent = budget - used();
      livesEl.textContent = livesLeft;
      submitEl.disabled = !ok || over;
      hintBtn.disabled = over || (!hintUsed && livesLeft <= HINT_COST);
      hintBtn.textContent = (hintUsed || HINT_COST <= 0) ? "Hint" : "Hint (-" + HINT_COST + (HINT_COST === 1 ? " life)" : " lives)");
    }

    function score(g, t){
      var res = [], pool = {};
      for (var i = 0; i < digitCount; i++){
        res.push("miss");
        if (g[i] === t[i]) res[i] = "hit"; else pool[t[i]] = (pool[t[i]] || 0) + 1;
      }
      for (var j = 0; j < digitCount; j++){
        if (res[j] !== "hit" && pool[g[j]]){ res[j] = "near"; pool[g[j]]--; }
      }
      return res;
    }

    function addRow(g, res){
      if (!guesses.length) histEl.innerHTML = "";
      var row = document.createElement("div"); row.className = "row";
      var label = [];
      for (var i = 0; i < digitCount; i++){
        var t = document.createElement("div"); t.className = "tile " + res[i]; t.textContent = g[i];
        row.appendChild(t);
        label.push(g[i] + " " + ({hit:"correct",near:"wrong place",miss:"not in the answer"})[res[i]]);
      }
      row.setAttribute("aria-label", label.join(", "));
      histEl.appendChild(row);
    }

    function submit(){
      if (over || submitEl.disabled) return;
      var g = []; for (var i = 0; i < digitCount; i++) g.push(digitOf(i));
      var res = score(g, target);
      addRow(g, res); guesses.push(g.join(""));
      if (res.every(function(r){ return r === "hit"; })){
        over = true; endRound("Correct! You got it in " + guesses.length + (guesses.length === 1 ? " guess." : " guesses."));
      } else {
        livesLeft--;
        if (livesLeft <= 0){ over = true; endRound("Out of lives. The answer was " + target.join("") + "."); }
        else { state = emptyState(); say(""); }
      }
      render();
    }

    function endRound(text){
      msgEl.textContent = text;
      if (current && current.note){
        var n = document.createElement("span"); n.className = "note"; n.textContent = current.note; msgEl.appendChild(n);
      }
      var b = document.createElement("button");
      b.className = "btn main"; b.textContent = "Play again"; b.style.cssText = "margin-top:12px;width:100%";
      b.addEventListener("click", start); msgEl.appendChild(b); b.focus();
    }

    function start(){
      current = showQuestion ? nextQuestion() : null;
      if (current){
        target = String(current.answer).split("");
      } else {
        target = [];
        for (var i = 0; i < fallbackDigits; i++) target.push(String(Math.floor(Math.random() * 10)));
      }
      if (qEl){
        qEl.innerHTML = "";
        var p = document.createElement("p"), s = document.createElement("small");
        p.textContent = current ? current.question : "Guess the hidden number.";
        s.textContent = "The answer has " + target.length + (target.length === 1 ? " digit." : " digits.");
        qEl.appendChild(p); qEl.appendChild(s);
      }
      digitCount = target.length;
      var needed = 0; target.forEach(function(d){ needed += MAP[d].length; });
      budget = (BASE_BUDGET === "exact") ? needed : Math.max(Number(BASE_BUDGET) || 0, needed);
      livesLeft = LIVES; guesses = []; state = emptyState(); over = false; hintUsed = false;
      histEl.innerHTML = '<p class="rules">No guesses yet. Tap a slot to place a stick.</p>';
      hintLine.textContent = "";
      say(""); build(); render();
    }

    if (CFG.hintsEnabled === false) hintBtn.style.display = "none";
    hintBtn.addEventListener("click", function(){
      if (over) return;
      if (!hintUsed){
        if (livesLeft <= HINT_COST){ say("You need more than " + HINT_COST + (HINT_COST === 1 ? " life" : " lives") + " left to use a hint."); return; }
        livesLeft -= HINT_COST; hintUsed = true;
      }
      var h = 0, v = 0;
      target.forEach(function(d){ MAP[d].split("").forEach(function(s){ if ("adg".indexOf(s) > -1) h++; else v++; }); });
      hintLine.textContent = "Hint: " + h + " horizontal and " + v + " vertical sticks.";
      render();
    });
    submitEl.addEventListener("click", submit);
    clearEl.addEventListener("click", function(){ if (!over){ state = emptyState(); say(""); render(); } });
    start();
  }

  window.SticksGame = { init: init };
})();