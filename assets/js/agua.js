/* Água: cada .estagio é um palco com céu, horizonte e um espelho d'água (WebGL puro).
   Os títulos são HTML de verdade; aqui eles são copiados para uma textura e refletidos.
   A rolagem troca as falas; o toque cria ondas. Sem WebGL, fica o degradê do CSS. */
(() => {
  const raiz = document.documentElement;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  raiz.classList.add('mov');

  const GOTAS = 8;
  const limitar = v => Math.min(1, Math.max(0, v));
  const suave = (v, a, b) => { const t = limitar((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const cor = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);

  const VERTICE = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FRAGMENTO = `
precision highp float;
uniform vec2 R; uniform float T,H,agito,alfa,sobe; uniform vec3 c0,c1,c2,c3; uniform vec4 G[${GOTAS}]; uniform vec4 astro; uniform vec3 astroCor; uniform float estrelas,foco; uniform sampler2D X;
vec3 ceu(vec2 p,float k){
  vec3 c=mix(c0,c1,smoothstep(0.,1.,p.y/H));
  float r=length((p-astro.xy)*vec2(R.x/R.y,1.));
  c=mix(c,astroCor,k*astro.w*(smoothstep(astro.z,astro.z-.003,r)*.94+exp(-max(r-astro.z,0.)*9.)*.2));
  return c;
}
float acaso(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float ceuEstrelado(vec2 p){
  vec2 g=p*vec2(R.x/R.y,1.)*26.,c=floor(g),o=vec2(acaso(c),acaso(c+7.))*.7+.15;
  float s=acaso(c+3.);
  return step(.72,s)*smoothstep(.075*s,.0,length(fract(g)-o))*(.55+.45*sin(T*(.6+s*1.6)+s*40.));
}
vec2 plano(vec2 p){float z=.55/((p.y-H)/(1.-H)+.13);return vec2((p.x-.5)*R.x/R.y*z*1.6,z);}
vec2 onda(vec2 w,vec2 d,float k,float v){return d*cos(dot(w,d)*k+T*v);}
void main(){
  vec2 p=vec2(gl_FragCoord.x/R.x,1.-gl_FragCoord.y/R.y);
  if(p.y<H){gl_FragColor=vec4(ceu(p,1.)+ceuEstrelado(p)*estrelas*(1.-smoothstep(.55,1.,p.y/H)),1.);return;}
  float d=(p.y-H)/(1.-H);
  vec2 w=plano(p);
  vec2 s=onda(w,vec2(.25,.97),9.,1.1)+.7*onda(w,vec2(-.55,.83),14.,1.5)+.5*onda(w,vec2(.8,.6),21.,1.9)+.35*onda(w,vec2(-.2,.98),33.,2.4);
  s*=agito;
  float crista=0.;
  for(int i=0;i<${GOTAS};i++){
    if(G[i].w<=0.)continue;
    vec2 v=w-plano(G[i].xy); float r=length(v)+1e-3,f=r-G[i].z*.55;
    float o=sin(f*34.)*exp(-f*f*60.)*exp(-G[i].z*1.1)*G[i].w;
    s+=v/r*o*2.6; crista+=max(o,0.);
  }
  float y=H-(p.y-H)*(1.-H>H?.86:1.);
  vec2 q=vec2(p.x+s.x*.022*(.25+d),y+s.y*.026*(.2+d));
  vec3 refl=ceu(vec2(q.x,clamp(q.y,0.,H)),1.-smoothstep(.25,.55,d));
  vec2 t=vec2(q.x,(q.y-sobe)/H);
  vec4 x=(t.y>0.&&t.y<1.)?texture2D(X,t):vec4(0.);
  refl=mix(refl,x.rgb/max(x.a,.001),x.a*alfa*(1.-smoothstep(.24,.66,d))*.85*(1.-.9*foco));
  vec3 agua=mix(c2,c3,smoothstep(.0,.62,d+s.y*.03));
  vec3 c=mix(refl,agua,.24+.66*smoothstep(.02,.72,d));
  float brilho=smoothstep(.9,1.9,s.y+s.x*.4)*(1.-d*.8);
  c+=vec3(1.,.95,.92)*(brilho*.16+crista*.22);
  // trilha de luz sob a lua ou o sol
  float faixa=abs(p.x-astro.x+s.x*.02)*R.x/R.y/(astro.z*.8+.05+d*.07);
  c+=astroCor*astro.w*exp(-faixa*faixa)*(.1+.5*smoothstep(.25,1.3,s.y+.4*s.x))*(1.-smoothstep(.3,1.,d))*.62;
  // foco: a água escurece para as palavras aparecerem
  c=mix(c,c3+brilho*.05+crista*.16,foco*.8*smoothstep(.0,.2,d));
  c=mix(ceu(vec2(p.x,H),1.),c,smoothstep(0.,.012,d));
  gl_FragColor=vec4(c,1.);
}`;

  function criarGL(tela) {
    const gl = tela.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) return null;
    const prog = gl.createProgram();
    for (const [tipo, fonte] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, FRAGMENTO]]) {
      const s = gl.createShader(tipo);
      gl.shaderSource(s, fonte);
      gl.compileShader(s);
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(prog)); return null; }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const u = {};
    ['R', 'T', 'H', 'agito', 'alfa', 'sobe', 'c0', 'c1', 'c2', 'c3', 'G', 'astro', 'astroCor', 'estrelas', 'foco'].forEach(n => { u[n] = gl.getUniformLocation(prog, n); });
    return { gl, u };
  }

  class Estagio {
    constructor(el) {
      this.el = el;
      this.palco = el.querySelector('.palco');
      this.falas = [...el.querySelectorAll('.fala')];
      this.abas = [...el.querySelectorAll('[data-passo]')];
      const css = (alvo, nome) => getComputedStyle(alvo).getPropertyValue(nome).trim();
      this.cores = this.falas.map(f => (f.dataset.cores || el.dataset.cores || css(f, '--cores')).split(' ').map(cor));
      this.astro = (css(el, '--astro') || '0 0 0 0').split(' ').map(Number);
      this.astroCor = cor(css(el, '--astro-cor') || '#ffffff');
      this.estrelas = +css(el, '--estrelas') || 0;
      this.gotas = [];
      this.visivel = false;
      this.atual = -1;
      this.tempo = 0;
      this.pos = null;
      this.foco = 0;
      el.style.setProperty('--n', this.falas.length);
      this.tela = document.createElement('canvas');
      this.tela.className = 'agua';
      this.tela.setAttribute('aria-hidden', 'true');
      this.palco.prepend(this.tela);
      this.ctx = criarGL(this.tela);
      if (!this.ctx) this.tela.remove();
      this.tela.addEventListener('webglcontextlost', () => { this.ctx = null; this.tela.remove(); });

      new IntersectionObserver(([e]) => { this.visivel = e.isIntersecting; if (this.visivel) acordar(); }, { rootMargin: '10%' }).observe(el);
      let ultima = 0;
      const tocar = forca => e => {
        const agora = performance.now();
        if (forca < 1 && agora - ultima < 130) return;
        ultima = agora;
        const r = this.palco.getBoundingClientRect();
        this.gota((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, forca);
      };
      this.palco.addEventListener('pointerdown', tocar(1), { passive: true });
      this.palco.addEventListener('pointermove', tocar(.42), { passive: true });
      el.addEventListener('gota', e => this.gota(e.detail.x, e.detail.y, e.detail.forca));
      this.abas.forEach(b => b.addEventListener('click', () => this.ir(+b.dataset.passo)));
      // a foto pode chegar depois: refaz o reflexo
      el.querySelectorAll('img').forEach(i => i.complete || i.addEventListener('load', () => this.medir()));
    }
    ir(passo) {
      const faixa = this.el.offsetHeight - innerHeight;
      scrollTo({ top: this.el.getBoundingClientRect().top + scrollY + faixa * passo / (this.falas.length - 1), behavior: 'smooth' });
    }
    gota(x, y, forca = 1) {
      if (y < this.h + .02) return;
      this.gotas.push({ x, y, t: this.tempo, forca });
      if (this.gotas.length > GOTAS) this.gotas.shift();
    }
    medir() {
      this.L = this.palco.clientWidth;
      this.A = this.palco.clientHeight;
      this.h = parseFloat(getComputedStyle(this.palco).getPropertyValue('--h'));
      if (!this.ctx) return;
      const { gl } = this.ctx;
      const dpr = Math.min(devicePixelRatio || 1, this.L < 760 ? 1.6 : 1.15);
      this.tela.width = Math.round(this.L * dpr);
      this.tela.height = Math.round(this.A * dpr);
      gl.viewport(0, 0, this.tela.width, this.tela.height);
      this.texturas = this.falas.map(f => this.copiar(f));
    }
    /* desenha disco, foto e texto da fala exatamente onde o HTML os colocou */
    copiar(fala) {
      const { gl } = this.ctx;
      const c = document.createElement('canvas');
      c.width = this.L;
      c.height = Math.round(this.A * this.h);
      const k = c.getContext('2d');
      const antes = fala.style.cssText;
      fala.style.cssText = '--sobe:0px;visibility:hidden';
      const o = fala.getBoundingClientRect();
      const disco = fala.querySelector('.disco');
      if (disco) {
        const r = disco.getBoundingClientRect();
        const x = r.left - o.left, y = r.top - o.top, e = r.width / 2;
        k.save();
        k.beginPath();
        k.arc(x + e, y + e, e, 0, 7);
        k.clip();
        k.fillStyle = getComputedStyle(disco).backgroundColor;
        k.fillRect(x, y, r.width, r.width);
        const img = disco.querySelector('img');
        if (img && img.complete && img.naturalWidth) {
          const z = Math.max(r.width / img.naturalWidth, r.width / img.naturalHeight);
          k.drawImage(img, x + (r.width - img.naturalWidth * z) / 2, y, img.naturalWidth * z, img.naturalHeight * z);
        }
        k.restore();
      }
      fala.querySelectorAll('.linha').forEach(l => {
        const r = l.getBoundingClientRect(), s = getComputedStyle(l);
        k.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
        if ('letterSpacing' in k) k.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing;
        k.fillStyle = s.color;
        const m = k.measureText(l.textContent);
        k.fillText(l.textContent, r.left - o.left, r.top - o.top + (r.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent);
      });
      fala.style.cssText = antes;
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      return t;
    }
    quadro(dt) {
      if (!this.visivel || !this.L) return;
      this.tempo += dt;
      const n = this.falas.length - 1;
      const r = this.el.getBoundingClientRect();
      const alvo = n ? limitar(-r.top / (this.el.offsetHeight - innerHeight)) * n : 0;
      this.pos = this.pos === null ? alvo : this.pos + (alvo - this.pos) * (1 - Math.pow(.001, dt || .016));
      const i = Math.round(this.pos), f = this.pos - i;
      // entra subindo da água, sai desfazendo-se no ar
      let sobe = i > 0 ? 1 - suave(f, -.5, -.12) : 0;
      if (i === 0) sobe = 1 - suave(1 - Math.max(0, r.top) / innerHeight, .35, .95);
      if (this.el.dataset.entrada !== undefined && i === 0) sobe = Math.max(sobe, Math.pow(1 - limitar(this.tempo / 1.7), 3));
      const alfa = i < n ? 1 - suave(f, .22, .48) : 1;
      if (i !== this.atual) {
        this.falas.forEach((x, m) => x.classList.toggle('is-atual', m === i));
        this.abas.forEach(b => +b.dataset.passo === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
        if (this.atual >= 0) { this.gota(.5, this.h + .1, .9); }
        this.atual = i;
      }
      const alturaCeu = this.A * this.h;
      this.falas[i].style.setProperty('--sobe', `${(sobe * alturaCeu).toFixed(1)}px`);
      this.falas[i].style.setProperty('--alfa', alfa.toFixed(3));
      this.falas[i].style.setProperty('--surge', (alfa * (1 - sobe)).toFixed(3));
      if (!this.ctx) return;

      const { gl, u } = this.ctx;
      const a = this.cores[Math.floor(this.pos)], b = this.cores[Math.ceil(this.pos)], m = suave(this.pos % 1, .2, .8);
      for (let c = 0; c < 4; c++) gl.uniform3fv(u[`c${c}`], a[c].map((v, j) => v + (b[c][j] - v) * m));
      gl.uniform2f(u.R, this.tela.width, this.tela.height);
      gl.uniform1f(u.T, this.tempo);
      gl.uniform4fv(u.astro, this.astro);
      gl.uniform3fv(u.astroCor, this.astroCor);
      gl.uniform1f(u.estrelas, this.estrelas);
      this.foco += ((this.el.dataset.foco ? 1 : 0) - this.foco) * (1 - Math.pow(.02, dt));
      gl.uniform1f(u.foco, this.foco);
      gl.uniform1f(u.H, this.h);
      // a água se acalma ao longo do palco
      const calma = n ? this.pos / n : 1;
      gl.uniform1f(u.agito, (+this.el.dataset.agito || .5) * (1 - .62 * calma) + sobe * .35);
      gl.uniform1f(u.alfa, alfa);
      gl.uniform1f(u.sobe, sobe * this.h);
      const g = new Float32Array(GOTAS * 4);
      this.gotas.forEach((q, j) => g.set([q.x, q.y, this.tempo - q.t, q.forca], j * 4));
      gl.uniform4fv(u.G, g);
      gl.bindTexture(gl.TEXTURE_2D, this.texturas[i]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }

  const estagios = [...document.querySelectorAll('.estagio')].map(el => new Estagio(el));
  let antes = 0, rodando = false;
  function laco(agora) {
    const dt = Math.min(.05, (agora - (antes || agora)) / 1000);
    antes = agora;
    estagios.forEach(e => e.quadro(dt));
    rodando = estagios.some(e => e.visivel);
    if (rodando) requestAnimationFrame(laco);
  }
  function acordar() { if (!rodando) { rodando = true; antes = 0; requestAnimationFrame(laco); } }

  let largura = innerWidth, altura = innerHeight, espera;
  addEventListener('resize', () => {
    // a barra do navegador do celular muda só a altura: não vale refazer tudo
    if (innerWidth === largura && Math.abs(innerHeight - altura) < 140) return;
    largura = innerWidth; altura = innerHeight;
    clearTimeout(espera);
    espera = setTimeout(() => estagios.forEach(e => e.medir()), 150);
  });
  const medir = () => { estagios.forEach(e => e.medir()); acordar(); };
  Promise.all(['400 90px Fraunces', 'italic 300 40px Fraunces'].map(f => document.fonts.load(f))).then(medir, medir);
})();
