// Draws a fake Neovim (moonfly colorscheme, neo-tree, mini.statusline) onto a canvas
// and types real code from Tian's repos into it.

const C = {
  bg: '#080808', fg: '#bdbdbd', grey: '#4e4e4e', grey2: '#626262', comment: '#949494',
  sel: '#1c1c1c', line: '#121212', blue: '#80a0ff', sky: '#74b2ff', turq: '#79dac8',
  emerald: '#36c692', green: '#8cc85f', khaki: '#c6c684', yellow: '#e3c78a',
  orange: '#de935f', red: '#ff5454', violet: '#cf87e8', purple: '#ae81ff', crimson: '#ff5189',
  status: '#1c1c1c', status2: '#303030',
};

const FILES = [
  {
    path: 'internal/middleware/rate_limiter.go', tree: 'middleware', name: 'rate_limiter.go', prefill: 21,
    code: `package middleware

import (
	"sync"
	"time"

	"github.com/gin-gonic/gin"
	"golang.org/x/time/rate"
)

type visitor struct {
	limiter  *rate.Limiter
	lastSeen time.Time
}

type ipRateLimiter struct {
	mu       sync.Mutex
	visitors map[string]*visitor
	limit    rate.Limit
	burst    int
}

func NewIPRateLimiter(limit rate.Limit, burst int) gin.HandlerFunc {
	rl := &ipRateLimiter{
		visitors: make(map[string]*visitor),
		limit:    limit,
		burst:    burst,
	}

	return func(ctx *gin.Context) {
		limiter := rl.getVisitorLimiter(ctx.ClientIP())
		if !limiter.Allow() {
			ctx.JSON(429, gin.H{"error": "too many requests"})
			ctx.Abort()
			return
		}
		ctx.Next()
	}
}`,
  },
  {
    path: 'internal/cache/in_memory_cache.go', tree: 'cache', name: 'in_memory_cache.go', prefill: 9,
    code: `package cache

import (
	"sync"
	"time"
)

type entry struct {
	value     []byte
	expiresAt time.Time
}

type InMemoryCache struct {
	mu    sync.RWMutex
	items map[string]entry
}

func (c *InMemoryCache) Get(key string) ([]byte, bool) {
	c.mu.RLock()
	defer c.mu.RUnlock()

	e, ok := c.items[key]
	if !ok || time.Now().After(e.expiresAt) {
		return nil, false
	}
	return e.value, true
}`,
  },
];

const TREE = [
  ['d', 0, 'um-calendar-backend-go'], ['d', 1, 'api'], ['d', 1, 'db'], ['o', 1, 'internal'],
  ['d', 2, 'cache', 'cache'], ['d', 2, 'handlers'], ['d', 2, 'logging'], ['d', 2, 'middleware', 'middleware'],
  ['d', 2, 'models'], ['d', 2, 'repo'], ['d', 2, 'scraper'], ['d', 2, 'services'],
  ['f', 1, 'Dockerfile'], ['f', 1, 'go.mod'], ['f', 1, 'go.sum'], ['f', 1, 'README.md'],
];

const KW = new Set('package import type struct func return if else defer go for range var const map chan interface select case switch break continue'.split(' '));
const TYPES = new Set('string int int64 bool byte error float64 any'.split(' '));
const BUILTIN = new Set('make nil true false len append new'.split(' '));

function tokenize(line) {
  const out = [];
  const re = /(\/\/.*$)|("(?:[^"\\]|\\.)*"?)|(\b\d+\b)|([A-Za-z_]\w*)|(\s+)|(.)/g;
  let m;
  while ((m = re.exec(line))) {
    const t = m[0];
    let c = C.fg;
    if (m[1]) c = C.comment;
    else if (m[2]) c = C.khaki;
    else if (m[3]) c = C.orange;
    else if (m[4]) {
      if (KW.has(t)) c = C.violet;
      else if (TYPES.has(t)) c = C.emerald;
      else if (BUILTIN.has(t)) c = C.crimson;
      else if (line[re.lastIndex] === '(') c = C.sky;
      else if (/^[A-Z]/.test(t)) c = C.emerald;
      else c = C.fg;
    } else if (m[6] && '{}()[]'.includes(t)) c = C.grey2;
    else if (m[6]) c = C.turq;
    out.push([t, c]);
  }
  return out;
}

export class Nvim {
  constructor(w = 1600, h = 1000) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = w; this.canvas.height = h;
    this.ctx = this.canvas.getContext('2d');
    this.W = w; this.H = h;
    this.fs = 22; this.lh = 31; this.cw = 13.2;
    this.fileIdx = 0;
    this.onKey = null;
    this.dirty = true;
    this.load(0);
  }

  load(i) {
    this.fileIdx = i % FILES.length;
    const f = FILES[this.fileIdx];
    this.file = f;
    this.target = f.code.replace(/\t/g, '    ');
    const lines = this.target.split('\n');
    this.typed = lines.slice(0, f.prefill).join('\n') + '\n';
    this.mode = 'NORMAL';
    this.cmd = '';
    this.phase = 'pause';
    this.wait = 1.2;
    this.scroll = 0;
    this.dirty = true;
  }

  update(dt) {
    this.blink = (this.blink || 0) + dt;
    if (Math.floor(this.blink * 2) !== this._b) { this._b = Math.floor(this.blink * 2); this.dirty = true; }
    this.wait -= dt;
    if (this.wait > 0) return;

    if (this.phase === 'pause') { this.phase = 'insert'; this.mode = 'INSERT'; this.cmd = '-- INSERT --'; this.wait = 0.4; this.dirty = true; return; }
    if (this.phase === 'insert') {
      if (this.typed.length >= this.target.length) {
        this.phase = 'esc'; this.mode = 'NORMAL'; this.cmd = ''; this.wait = 0.7; this.dirty = true; return;
      }
      let ch = this.target[this.typed.length];
      // indentation is auto-inserted by the editor, so type it in one go
      if (this.typed.endsWith('\n')) {
        const ind = this.target.slice(this.typed.length).match(/^ */)[0];
        if (ind) { this.typed += ind; this.dirty = true; this.wait = 0.05; return; }
      }
      this.typed += ch;
      this.onKey && this.onKey(ch);
      this.dirty = true;
      this.wait = ch === '\n' ? 0.22 + Math.random() * 0.25 : 0.035 + Math.random() * 0.09;
      if (Math.random() < 0.02) this.wait += 0.5;
      return;
    }
    if (this.phase === 'esc') { this.phase = 'write'; this.cmd = ':'; this.wait = 0.25; this.dirty = true; return; }
    if (this.phase === 'write') {
      if (this.cmd.length < 2) { this.cmd += 'w'; this.onKey && this.onKey('w'); this.wait = 0.3; this.dirty = true; return; }
      const n = this.target.split('\n').length;
      this.cmd = `"${this.file.path}" ${n}L, ${this.target.length}B written`;
      this.phase = 'test'; this.wait = 1.4; this.dirty = true; return;
    }
    if (this.phase === 'test') { this.cmd = ':!go test ./...'; this.phase = 'ok'; this.wait = 0.9; this.dirty = true; return; }
    if (this.phase === 'ok') { this.cmd = 'ok  	github.com/tianiste/um-calendar-backend-go/internal  0.214s'; this.phase = 'done'; this.wait = 3.2; this.dirty = true; return; }
    if (this.phase === 'done') this.load(this.fileIdx + 1);
  }

  draw() {
    if (!this.dirty) return false;
    this.dirty = false;
    const { ctx, W, H, lh, cw } = this;
    const fontN = `${this.fs}px "JetBrains Mono", monospace`;
    const fontB = `700 ${this.fs}px "JetBrains Mono", monospace`;
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
    ctx.textBaseline = 'middle';
    ctx.font = fontN;

    // neo-tree
    const treeW = 360;
    ctx.fillStyle = '#0e0e0e'; ctx.fillRect(0, 0, treeW, H - lh * 2);
    let y = lh * 0.9;
    ctx.fillStyle = C.grey2; ctx.fillText('  neo-tree  filesystem', 12, y);
    y += lh * 1.2;
    for (const [kind, depth, name, key] of TREE) {
      const x = 18 + depth * 26;
      const open = kind === 'o' || key === this.file.tree;
      ctx.fillStyle = kind === 'f' ? C.fg : C.blue;
      ctx.fillText((kind === 'f' ? '  ' : open ? '▾ ' : '▸ ') + name, x, y);
      y += lh;
      if (key === this.file.tree) {
        ctx.fillStyle = C.sel; ctx.fillRect(0, y - lh / 2, treeW, lh);
        ctx.fillStyle = C.turq; ctx.fillText('  ' + this.file.name, x + 26, y);
        y += lh;
      }
    }
    ctx.fillStyle = '#1a1a1a'; ctx.fillRect(treeW, 0, 2, H - lh * 2);

    // editor
    const lines = this.typed.split('\n');
    const rows = Math.floor((H - lh * 2.4) / lh);
    const cur = lines.length - 1;
    if (cur - this.scroll > rows - 4) this.scroll = cur - rows + 4;
    if (cur < this.scroll) this.scroll = 0;
    const ex = treeW + 16, gutter = 64;
    for (let r = 0; r < rows; r++) {
      const li = this.scroll + r;
      const yy = lh * 0.8 + r * lh;
      if (li > cur) { ctx.fillStyle = C.grey; ctx.fillText('~', ex, yy); continue; }
      if (li === cur) { ctx.fillStyle = C.line; ctx.fillRect(treeW + 2, yy - lh / 2, W - treeW, lh); }
      ctx.fillStyle = li === cur ? C.yellow : C.grey;
      const num = String(li + 1);
      ctx.fillText(num, ex + gutter - 18 - num.length * cw, yy);
      let x = ex + gutter;
      for (const [t, c] of tokenize(lines[li])) {
        ctx.fillStyle = c;
        ctx.font = c === C.violet ? fontB : fontN;
        ctx.fillText(t, x, yy);
        x += t.length * cw;
      }
      ctx.font = fontN;
      if (li === cur && this._b % 2 === 0) {
        ctx.fillStyle = C.fg;
        if (this.mode === 'INSERT') ctx.fillRect(x, yy - lh / 2 + 3, 3, lh - 6);
        else ctx.fillRect(x, yy - lh / 2 + 2, cw, lh - 4);
      }
    }

    // mini.statusline
    const sy = H - lh * 2;
    ctx.fillStyle = C.status; ctx.fillRect(0, sy, W, lh);
    const modeCol = this.mode === 'INSERT' ? C.emerald : C.blue;
    ctx.font = fontB;
    const mtxt = ` ${this.mode} `;
    ctx.fillStyle = modeCol; ctx.fillRect(0, sy, mtxt.length * cw + 8, lh);
    ctx.fillStyle = '#080808'; ctx.fillText(mtxt, 4, sy + lh / 2);
    ctx.font = fontN;
    let sx = mtxt.length * cw + 8;
    ctx.fillStyle = C.status2; ctx.fillRect(sx, sy, 190, lh);
    ctx.fillStyle = C.fg; ctx.fillText(' ⎇ main  +3 ~1', sx + 10, sy + lh / 2);
    sx += 206;
    ctx.fillStyle = C.comment; ctx.fillText(this.file.path + (this.phase === 'insert' || this.phase === 'esc' ? ' [+]' : ''), sx, sy + lh / 2);
    const right = `go  utf-8  ${cur + 1}:${lines[cur].length + 1}`;
    ctx.fillStyle = C.status2; ctx.fillRect(W - right.length * cw - 30, sy, right.length * cw + 30, lh);
    ctx.fillStyle = C.fg; ctx.fillText(right, W - right.length * cw - 16, sy + lh / 2);

    // command line
    ctx.fillStyle = this.cmd.startsWith('ok') ? C.green : this.cmd.startsWith('-- ') ? C.fg : C.fg;
    ctx.font = this.cmd.startsWith('-- ') ? fontB : fontN;
    ctx.fillText(this.cmd, 8, H - lh / 2 - 4);
    return true;
  }
}
