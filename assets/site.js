/* =========================================================
   Odontopediatria Afetiva Palhoça · comportamento (rodada 2)
   O motor sites-incriveis.js cuida das revelações, cenas fixas
   do manifesto/pico/cuidados, trilho e paralaxe. Aqui fica o
   que é sob medida.
   ========================================================= */
(function () {
  "use strict";

  var CONFIG = { whatsapp: "5548991578653" }; // (48) 99157-8653, confirmado pelo cliente

  var doc = document, raiz = doc.documentElement;
  var mqReduzido = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduzido = mqReduzido.matches;
  var ponteiroFino = window.matchMedia("(pointer: fine)").matches;
  var movel = function () { return window.innerWidth <= 900; };

  function limitar(v, a, b) { return v < a ? a : v > b ? b : v; }
  function faixa(p, a, b) { return limitar((p - a) / (b - a), 0, 1); }
  function suave(t) { return t * t * (3 - 2 * t); }
  function banda(p, a, b) { var f = Math.min(0.03, (b - a) / 3); return suave(faixa(p, a, a + f)) * (1 - suave(faixa(p, b - f, b))); }
  function waLink(msg) { return "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(msg); }

  // escrita de variável CSS só quando o valor muda
  function setVar(el, nome, valor, casas) {
    var v = typeof valor === "number" ? valor.toFixed(casas === undefined ? 4 : casas) : valor;
    el.__vars = el.__vars || {};
    if (el.__vars[nome] === v) return;
    el.__vars[nome] = v;
    el.style.setProperty(nome, v);
  }

  // movimento reduzido ligado ou desligado com a página aberta: recarrega no modo certo
  mqReduzido.addEventListener("change", function () { location.reload(); });

  /* ---------- WhatsApp ---------- */
  doc.querySelectorAll("[data-whats]").forEach(function (a) {
    a.href = waLink(a.getAttribute("data-msg") || "Olá! Gostaria de agendar uma consulta.");
  });

  /* ---------- divisão de palavras (preserva <em>) ---------- */
  function dividir(el, comMascara) {
    var i = 0, nos = Array.prototype.slice.call(el.childNodes);
    el.textContent = "";
    nos.forEach(function (no) {
      var alvo = el;
      if (no.nodeType === 1) { alvo = no.cloneNode(false); el.appendChild(alvo); }
      no.textContent.split(/(\s+)/).forEach(function (pedaco) {
        if (!pedaco) return;
        if (/^\s+$/.test(pedaco)) { alvo.appendChild(doc.createTextNode(" ")); return; }
        var w = doc.createElement("span"); w.className = "w";
        if (comMascara) { var d = doc.createElement("span"); d.textContent = pedaco; d.style.setProperty("--i", i); w.appendChild(d); }
        else w.textContent = pedaco;
        alvo.appendChild(w); i++;
      });
    });
    return el.querySelectorAll(".w");
  }
  doc.querySelectorAll(".split").forEach(function (el) { dividir(el, true); });
  doc.querySelectorAll(".split-rolagem").forEach(function (el) {
    el.classList.add("split"); dividir(el, true);
    if (reduzido) return;
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      el.querySelectorAll(".w > span").forEach(function (s) {
        s.style.animation = "palavra 1s cubic-bezier(.22,1,.36,1) forwards";
        s.style.animationDelay = (parseFloat(s.style.getPropertyValue("--i")) * 0.07) + "s";
      });
      io.disconnect();
    }, { threshold: 0.4 });
    io.observe(el);
  });
  var palavrasManifesto = [];
  var tituloManifesto = doc.querySelector(".acender");
  if (tituloManifesto) palavrasManifesto = Array.prototype.slice.call(dividir(tituloManifesto, false));

  requestAnimationFrame(function () { raiz.classList.add("carregado"); doc.body.classList.add("carregado"); });

  /* ---------- pausa com a aba escondida ---------- */
  doc.addEventListener("visibilitychange", function () { doc.body.classList.toggle("pausado", doc.hidden); });

  /* ---------- header ---------- */
  var topo = doc.getElementById("topo");
  var ultimoY = window.scrollY;
  function atualizarTopo() {
    var y = window.scrollY;
    topo.classList.toggle("rolado", y > 24);
    var aberto = raiz.classList.contains("menu-aberto");
    if (!aberto && y > window.innerHeight && y > ultimoY + 4) topo.classList.add("escondido");
    else if (y < ultimoY - 4 || y < window.innerHeight) topo.classList.remove("escondido");
    ultimoY = y;
  }
  var linksNav = doc.querySelectorAll(".nav a"), mapaSecoes = {};
  linksNav.forEach(function (a) { mapaSecoes[a.getAttribute("href").slice(1)] = a; });
  var ioNav = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      linksNav.forEach(function (a) { a.classList.remove("ativo"); });
      if (mapaSecoes[e.target.id]) mapaSecoes[e.target.id].classList.add("ativo");
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  Object.keys(mapaSecoes).forEach(function (id) { var s = doc.getElementById(id); if (s) ioNav.observe(s); });

  /* ---------- menu móvel ---------- */
  var menu = doc.getElementById("menu-movel"), botaoMenu = doc.querySelector(".menu-botao");
  function abrirMenu() { menu.hidden = false; raiz.classList.add("menu-aberto"); botaoMenu.setAttribute("aria-expanded", "true"); menu.querySelector(".menu-fechar").focus(); }
  function fecharMenu(foco) { menu.hidden = true; raiz.classList.remove("menu-aberto"); botaoMenu.setAttribute("aria-expanded", "false"); if (foco) botaoMenu.focus(); }
  botaoMenu.addEventListener("click", abrirMenu);
  menu.querySelector(".menu-fechar").addEventListener("click", function () { fecharMenu(true); });
  menu.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { fecharMenu(false); }); });
  doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) fecharMenu(true); });

  /* ---------- o dentinho (medo → sorriso) ---------- */
  function pintarDente(svg, h) {
    if (!svg) return;
    var boca = svg.querySelector(".dente-boca");
    if (boca) {
      var x1 = 78 - 8 * h, x2 = 122 + 8 * h, yp = 136 - 10 * h, yc = 116 + 46 * h;
      var d = "M" + x1.toFixed(1) + " " + yp.toFixed(1) + "Q100 " + yc.toFixed(1) + " " + x2.toFixed(1) + " " + yp.toFixed(1);
      if (boca.__d !== d) { boca.__d = d; boca.setAttribute("d", d); }
    }
    var feliz = faixa(h, 0.7, 1);
    svg.querySelectorAll(".o-aberto").forEach(function (o) { o.style.opacity = 1 - feliz; });
    var of = svg.querySelector(".dente-olho-feliz"); if (of) of.style.opacity = feliz;
    svg.querySelectorAll(".dente-bochecha").forEach(function (b) { b.style.opacity = faixa(h, 0.45, 0.9); });
    var preo = 1 - faixa(h, 0, 0.5);
    svg.querySelectorAll(".dente-sobrancelha").forEach(function (s) {
      var esq = s.classList.contains("s-esq");
      s.style.opacity = preo;
      s.style.transformOrigin = esq ? "71px 80px" : "129px 80px";
      s.style.transform = "rotate(" + ((esq ? -1 : 1) * 10 * (1 - preo)) + "deg)";
    });
    var gota = svg.querySelector(".dente-gota");
    if (gota) { gota.style.opacity = 1 - faixa(h, 0, 0.3); gota.style.transform = "translateY(" + (faixa(h, 0, 0.3) * 18) + "px)"; }
  }

  var hero = doc.querySelector('[data-cena="hero"]');
  var manifesto = doc.querySelector('[data-cena="manifesto"]');
  var exp = doc.querySelector('[data-cena="exp"]');
  var cuidados = doc.querySelector('[data-cena="cuidados"]');
  var denteCena = doc.querySelector('.dente[data-humor="cena"]');
  var denteMini = doc.querySelector('.dente[data-humor="pagina"]');
  var corpoManifesto = doc.querySelector(".manifesto-corpo");
  var flutuante = doc.querySelector(".flutuante");
  var botaoSegurar = doc.querySelector(".segurar");
  var heroFinal = doc.querySelector(".hero-final");
  var heroDecos = Array.prototype.slice.call(doc.querySelectorAll(".h-deco"));
  var contador = doc.querySelector(".cc-atual");
  var pilha = Array.prototype.slice.call(doc.querySelectorAll(".cartao-pilha"));
  var indice = Array.prototype.slice.call(doc.querySelectorAll(".jeito-indice li"));
  var rodapeGigante = doc.querySelector(".rodape-gigante span");
  var mouse = { x: 0, y: 0 };

  function progressoDe(secao) {
    var r = secao.getBoundingClientRect(), percurso = secao.offsetHeight - window.innerHeight;
    if (percurso <= 0) return r.top <= 0 ? 1 : 0;
    return limitar(-r.top / percurso, 0, 1);
  }

  /* ---------- HERO: posiciona a palavra e o ponto de mergulho ---------- */
  function medirHero() {
    if (!hero) return;
    var espaco = hero.querySelector(".ha-espaco"), palavra = hero.querySelector(".hm-palavra"), alvo = hero.querySelector(".hm-alvo");
    var tam = parseFloat(getComputedStyle(palavra).fontSize);
    setVar(hero, "--hm-top", espaco.offsetTop + "px", 0);
    // centro da haste do i (traço cheio, por onde a foto aparece), na meia altura da minúscula
    var ox = alvo.offsetLeft + (alvo.offsetWidth + 0.055 * tam) / 2;
    var oy = 0.56 * tam;
    setVar(palavra, "--ox", ox.toFixed(1) + "px", 0);
    setVar(palavra, "--oy", oy.toFixed(1) + "px", 0);
  }

  function atualizarHero() {
    var p = progressoDe(hero);
    var mergulho = faixa(p, 0.03, 0.42);
    setVar(hero, "--p", p);
    setVar(hero, "--abre", 1 - suave(faixa(p, 0.015, 0.11)));
    setVar(hero, "--m", 1 + 110 * Math.pow(mergulho, 2.6), 3);
    setVar(hero, "--masc", 1 - faixa(p, 0.37, 0.42));
    setVar(hero, "--veu", 0.82 * (1 - suave(faixa(p, 0.06, 0.3))));
    var zoom = 1.32 - 0.32 * (1 - Math.pow(1 - mergulho, 2)) + 0.08 * faixa(p, 0.42, 1);
    setVar(hero, "--z", zoom);
    var b1 = banda(p, 0.44, 0.63), b2 = banda(p, 0.64, 0.81);
    setVar(hero, "--b1", b1); setVar(hero, "--b1k", faixa(p, 0.44, 0.5));
    setVar(hero, "--b2", b2); setVar(hero, "--b2k", faixa(p, 0.64, 0.7));
    var fim = suave(faixa(p, 0.82, 0.92));
    setVar(hero, "--fim", fim);
    setVar(hero, "--sombra", fim);
    heroFinal.classList.toggle("ativo", fim > 0.5);
    var vh = window.innerHeight;
    heroDecos.forEach(function (d, i) {
      var v = parseFloat(d.getAttribute("data-v")) || 1, mf = parseFloat(d.getAttribute("data-mouse")) || 0;
      setVar(d, "--dy", (-p * v * vh * 0.7 + mouse.y * mf).toFixed(1) + "px", 0);
      setVar(d, "--dx", (mouse.x * mf).toFixed(1) + "px", 0);
      setVar(d, "--dr", (p * 120 * (i % 2 ? -1 : 1)).toFixed(1) + "deg", 0);
    });
  }

  /* ---------- ciclo de rolagem ---------- */
  function atualizarRolagem() {
    agendado = false;
    atualizarTopo();
    var vh = window.innerHeight;
    var altura = raiz.scrollHeight - vh;
    var pPag = altura > 0 ? window.scrollY / altura : 0;

    if (hero && !reduzido) {
      var rh = hero.getBoundingClientRect();
      if (rh.bottom > 0) atualizarHero();
    }

    if (flutuante) {
      var ag = doc.getElementById("agendar").getBoundingClientRect();
      var sobre = ag.top < vh * 0.85 && ag.bottom > 0;
      var depoisHero = hero ? hero.getBoundingClientRect().bottom < vh * 0.5 : window.scrollY > vh;
      var noFim = window.scrollY > altura - 160;
      // não cobre o botão do momento interativo
      var seg = botaoSegurar ? botaoSegurar.getBoundingClientRect() : null;
      var sobreSegurar = seg && seg.bottom > 0 && seg.top < vh;
      flutuante.classList.toggle("visivel", depoisHero && !sobre && !noFim && !sobreSegurar);
    }
    if (denteMini) pintarDente(denteMini, limitar(pPag * 1.6, 0, 1));

    if (manifesto) {
      var pm = progressoDe(manifesto);
      pintarDente(denteCena, suave(faixa(pm, 0.05, 0.55)));
      manifesto.classList.toggle("virou", pm > 0.4);
      var n = palavrasManifesto.length;
      palavrasManifesto.forEach(function (w, i) {
        var ini = 0.04 + (i / n) * 0.5;
        setVar(w, "--o", 0.16 + 0.84 * faixa(pm, ini, ini + 0.08), 3);
      });
      setVar(corpoManifesto, "--corpo", faixa(pm, 0.6, 0.78), 3);
      setVar(corpoManifesto, "--marca", faixa(pm, 0.72, 0.92), 3);
    }

    // pilha de cartões: o de baixo encolhe quando o próximo cobre
    if (pilha.length) {
      var ativo = 0;
      pilha.forEach(function (c, i) {
        var prox = pilha[i + 1];
        var r = c.getBoundingClientRect();
        if (r.top < vh * 0.6) ativo = i;
        if (!prox) return;
        var rp = prox.getBoundingClientRect();
        var cob = faixa(r.bottom - rp.top, 0, r.height);
        setVar(c, "--s", 1 - 0.07 * cob);
        setVar(c, "--br", 1 - 0.1 * cob);
      });
      indice.forEach(function (li, i) { li.classList.toggle("on", i === ativo); });
    }

    if (exp) {
      var pe = progressoDe(exp);
      setVar(exp, "--e", suave(faixa(pe, 0.12, 0.55)));
      setVar(exp, "--t", faixa(pe, 0.04, 0.2));
      setVar(exp, "--f", suave(faixa(pe, 0.66, 0.86)));
    }

    if (cuidados && contador) {
      var pc = progressoDe(cuidados);
      var idx = 1 + Math.floor(limitar(pc * 3.6 - 0.5, 0, 2.99));
      var txt = "0" + idx;
      if (contador.textContent !== txt) contador.textContent = txt;
    }

    if (rodapeGigante) {
      var rr = rodapeGigante.parentNode.getBoundingClientRect();
      setVar(rodapeGigante, "--rg", (40 * (1 - faixa(vh - rr.top, 0, rr.height + 80))).toFixed(1) + "%", 0);
    }

    checarMascaras();
  }

  var agendado = false;
  function aoRolar() { if (!agendado) { agendado = true; requestAnimationFrame(atualizarRolagem); } }

  function ajustarAlturas() {
    if (reduzido) return;
    if (manifesto) manifesto.style.height = (movel() ? 260 : 300) + "vh";
    if (exp) exp.style.height = (movel() ? 380 : 450) + "vh";
  }

  /* ---------- máscaras da galeria (medidas na rolagem) ---------- */
  var pendentes = Array.prototype.slice.call(doc.querySelectorAll(".revelar"));
  function checarMascaras() {
    if (!pendentes.length) return;
    var lim = window.innerHeight * 0.9;
    pendentes = pendentes.filter(function (m) {
      if (reduzido || m.getBoundingClientRect().top < lim) { m.classList.add("visivel"); return false; }
      return true;
    });
  }

  if (reduzido) {
    pintarDente(denteCena, 1); pintarDente(denteMini, 1);
    if (manifesto) manifesto.classList.add("virou");
    checarMascaras();
    window.addEventListener("scroll", function () {
      atualizarTopo();
      if (flutuante) flutuante.classList.toggle("visivel", window.scrollY > window.innerHeight * 0.8);
    }, { passive: true });
  } else {
    var preparar = function () { medirHero(); ajustarAlturas(); aoRolar(); };
    window.addEventListener("load", preparar);
    window.addEventListener("resize", preparar);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(preparar);
    window.addEventListener("scroll", aoRolar, { passive: true });
    setTimeout(preparar, 0);
  }

  /* ---------- mouse: enfeites da hero e cursor-anel ---------- */
  var cursor = doc.querySelector(".cursor");
  if (ponteiroFino && !reduzido) {
    var cx = 0, cy = 0, tx = 0, ty = 0, cursorRaf = null;
    var moverCursor = function () {
      cx += (tx - cx) * 0.22; cy += (ty - cy) * 0.22;
      cursor.style.transform = "translate(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px)";
      if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.3) cursorRaf = requestAnimationFrame(moverCursor);
      else cursorRaf = null;
    };
    window.addEventListener("pointermove", function (e) {
      tx = e.clientX; ty = e.clientY;
      cursor.classList.add("ativo");
      if (!cursorRaf) cursorRaf = requestAnimationFrame(moverCursor);
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
      if (hero && hero.getBoundingClientRect().bottom > 0) aoRolar();
      var t = e.target.closest ? e.target.closest(".g-item:not(.g-frase):not(.g-insta), a, button, label") : null;
      cursor.classList.toggle("grande", !!(t && t.classList.contains("g-item")));
      cursor.classList.toggle("link", !!(t && !t.classList.contains("g-item")));
    }, { passive: true });
    doc.addEventListener("pointerleave", function () { cursor.classList.remove("ativo"); });
  }

  /* ---------- botões magnéticos ---------- */
  if (ponteiroFino && !reduzido) {
    doc.querySelectorAll(".magnetico").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.setProperty("--mx", ((e.clientX - (r.left + r.width / 2)) * 0.18).toFixed(1) + "px");
        b.style.setProperty("--my", ((e.clientY - (r.top + r.height / 2)) * 0.3).toFixed(1) + "px");
        b.style.setProperty("--hx", (e.clientX - r.left) + "px");
        b.style.setProperty("--hy", (e.clientY - r.top) + "px");
      });
      b.addEventListener("pointerleave", function () { b.style.setProperty("--mx", "0px"); b.style.setProperty("--my", "0px"); });
    });
  }

  /* ---------- faixa que corre com a velocidade da rolagem ---------- */
  var corrente = doc.querySelector(".corrente"), trilhoC = doc.querySelector(".corrente-trilho");
  if (corrente && trilhoC && !reduzido) {
    var x = 0, vel = 0, ultY = window.scrollY, dir = -1, cRaf = null, visivelC = false, ultT = 0;
    var passoC = function (t) {
      var dt = Math.min(64, t - (ultT || t)); ultT = t;
      var y = window.scrollY, dy = y - ultY; ultY = y;
      if (dy !== 0) dir = dy > 0 ? -1 : 1;
      vel += (Math.min(40, Math.abs(dy)) - vel) * 0.1;
      x += dir * (0.6 + vel * 0.5) * (dt / 16.667);
      var terco = trilhoC.scrollWidth / 3;
      if (x <= -terco) x += terco; if (x > 0) x -= terco;
      trilhoC.style.setProperty("--cx", x.toFixed(1) + "px");
      cRaf = visivelC && !doc.hidden ? requestAnimationFrame(passoC) : null;
      if (!cRaf) ultT = 0;
    };
    new IntersectionObserver(function (es) {
      visivelC = es[0].isIntersecting;
      if (visivelC && !cRaf) { ultY = window.scrollY; cRaf = requestAnimationFrame(passoC); }
    }).observe(corrente);
    doc.addEventListener("visibilitychange", function () { if (!doc.hidden && visivelC && !cRaf) cRaf = requestAnimationFrame(passoC); });
  }

  /* ---------- SEGURE PARA ESCOVAR ---------- */
  var escova = doc.querySelector(".escova");
  if (escova) {
    var botaoEsc = escova.querySelector(".segurar"), rotuloEsc = escova.querySelector(".segurar-rotulo");
    var denteEsc = escova.querySelector('.dente[data-humor="escova"]');
    var pr = 0, segurando = false, eRaf = null, eUlt = 0, completo = false;
    var pintarEscova = function () {
      setVar(escova, "--pr", pr, 3);
      pintarDente(denteEsc, pr);
    };
    var completar = function () {
      completo = true; pr = 1; segurando = false;
      escova.classList.remove("segurando"); escova.classList.add("limpo");
      rotuloEsc.textContent = "Dentinho limpinho!";
      pintarEscova();
    };
    var passoE = function (t) {
      var dt = Math.min(64, t - (eUlt || t)); eUlt = t;
      if (segurando) pr = Math.min(1, pr + dt / 1700);
      else if (!completo) pr = Math.max(0, pr - dt / 1100);
      pintarEscova();
      if (pr >= 1 && !completo) { completar(); eRaf = null; eUlt = 0; return; }
      if (segurando || (!completo && pr > 0)) eRaf = requestAnimationFrame(passoE);
      else { eRaf = null; eUlt = 0; }
    };
    var comecar = function () {
      if (completo) { completo = false; pr = 0; escova.classList.remove("limpo"); rotuloEsc.textContent = "Segure para escovar"; }
      segurando = true; escova.classList.add("segurando");
      if (!eRaf) eRaf = requestAnimationFrame(passoE);
    };
    var soltar = function () {
      if (!segurando) return;
      segurando = false; escova.classList.remove("segurando");
      if (!eRaf) eRaf = requestAnimationFrame(passoE);
    };
    pintarDente(denteEsc, 0);
    if (reduzido) {
      botaoEsc.addEventListener("click", function () { if (!completo) completar(); });
    } else {
      botaoEsc.addEventListener("pointerdown", function (e) { e.preventDefault(); try { botaoEsc.setPointerCapture(e.pointerId); } catch (erro) {} comecar(); });
      ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (ev) { botaoEsc.addEventListener(ev, soltar); });
      botaoEsc.addEventListener("keydown", function (e) { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); comecar(); } });
      botaoEsc.addEventListener("keyup", function (e) { if (e.key === " " || e.key === "Enter") { e.preventDefault(); soltar(); } });
      botaoEsc.addEventListener("blur", soltar);
      botaoEsc.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    }
  }

  /* ---------- FAQ ---------- */
  doc.querySelectorAll(".pergunta button").forEach(function (b) {
    b.addEventListener("click", function () {
      var item = b.closest(".pergunta"), abrir = b.getAttribute("aria-expanded") !== "true";
      b.setAttribute("aria-expanded", String(abrir));
      item.classList.toggle("aberta", abrir);
    });
  });

  /* ---------- formulário → WhatsApp ---------- */
  var form = doc.querySelector(".formulario");
  if (form) {
    var ok = form.querySelector(".form-ok");
    form.addEventListener("input", function (e) { if (e.target.classList) e.target.classList.remove("erro"); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var obrig = ["nome", "crianca", "idade"], primeiro = null;
      obrig.forEach(function (n) {
        var el = form.elements[n], vazio = !el.value.trim();
        el.classList.toggle("erro", vazio);
        el.setAttribute("aria-invalid", vazio ? "true" : "false");
        if (vazio && !primeiro) primeiro = el;
      });
      if (primeiro) { primeiro.focus(); ok.textContent = "Preencha seu nome, o nome e a idade da criança."; return; }
      var f = form.elements;
      var msg = "Olá! Meu nome é " + f.nome.value.trim() + ". Gostaria de agendar: " + f.motivo.value +
        " para " + f.crianca.value.trim() + " (" + f.idade.value.trim() + ").";
      if (f.mensagem.value.trim()) msg += " " + f.mensagem.value.trim();
      var url = waLink(msg);
      var janela = window.open(url, "_blank", "noopener");
      if (!janela) window.location.href = url;
      ok.textContent = "Abrimos o WhatsApp com sua mensagem. É só tocar em enviar.";
    });
  }

  /* ---------- carrossel de avaliações ---------- */
  var avTrilho = doc.querySelector(".av-trilho");
  if (avTrilho) {
    var avCartoes = Array.prototype.slice.call(avTrilho.children);
    var avPontos = doc.querySelector(".av-pontos");
    avCartoes.forEach(function () { avPontos.appendChild(doc.createElement("i")); });
    var avPasso = function () { return avCartoes[0].getBoundingClientRect().width + 20; };
    doc.querySelectorAll("[data-av]").forEach(function (b) {
      b.addEventListener("click", function () {
        avTrilho.scrollBy({ left: avPasso() * parseInt(b.getAttribute("data-av"), 10), behavior: reduzido ? "auto" : "smooth" });
      });
    });
    var avMarcar = function () {
      var max = avTrilho.scrollWidth - avTrilho.clientWidth;
      var idx = avTrilho.scrollLeft >= max - 4 ? avCartoes.length - 1 : Math.round(avTrilho.scrollLeft / avPasso());
      Array.prototype.forEach.call(avPontos.children, function (p, i) { p.classList.toggle("on", i === idx); });
      var tr = avTrilho.getBoundingClientRect();
      avCartoes.forEach(function (c) {
        var r = c.getBoundingClientRect();
        c.classList.toggle("fora", r.right > tr.right + 20 || r.left < tr.left - 20);
      });
      var botoes = doc.querySelectorAll("[data-av]");
      botoes[0].disabled = avTrilho.scrollLeft <= 4;
      botoes[1].disabled = avTrilho.scrollLeft >= max - 4;
    };
    avTrilho.addEventListener("scroll", function () { requestAnimationFrame(avMarcar); }, { passive: true });
    window.addEventListener("resize", avMarcar);
    avMarcar();
  }

  /* ---------- lightbox ---------- */
  var lb = doc.querySelector(".lightbox");
  var itens = Array.prototype.slice.call(doc.querySelectorAll(".grade button.g-item")), atual = 0;
  function mostrar(i) {
    atual = (i + itens.length) % itens.length;
    var img = itens[atual].querySelector("img"), lbImg = lb.querySelector("img");
    lbImg.src = img.getAttribute("data-grande") || img.src; lbImg.alt = img.alt;
    lbImg.style.animation = "none"; void lbImg.offsetWidth; lbImg.style.animation = "";
    lb.querySelector("figcaption").textContent = itens[atual].getAttribute("data-legenda") || "";
  }
  if (lb && typeof lb.showModal === "function") {
    itens.forEach(function (it, i) { it.addEventListener("click", function () { mostrar(i); lb.showModal(); }); });
    lb.querySelector(".lb-fechar").addEventListener("click", function () { lb.close(); });
    lb.querySelector(".lb-ant").addEventListener("click", function () { mostrar(atual - 1); });
    lb.querySelector(".lb-prox").addEventListener("click", function () { mostrar(atual + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") mostrar(atual - 1); if (e.key === "ArrowRight") mostrar(atual + 1); });
  }

  var ano = doc.querySelector("[data-ano]");
  if (ano) ano.textContent = new Date().getFullYear();
})();
