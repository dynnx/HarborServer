import{u as q,j as t,eh as G,r as c,eE as ae,ji as de,R as ue,C6 as pe,aE as ge,C7 as me,bc as he,Aw as be,C8 as Y,b1 as K,cZ as V,iy as D,he as fe,C9 as xe,rq as ye,Ca as X,Cb as ve,cp as Q,xW as ke,cg as we,Cc as Se,Cd as je,Ce as Te,Cf as Ne,Cg as Re,Ch as Ce}from"./hub-runtime-DOs6Wg68.js";import{p as Ie,o as Ee}from"./image-utils-D0cUioQq.js";import{O as Be,t as Me,s as Ae,p as Pe,a as qe}from"./connect-DwDt5xuv.js";const He="rounded-2xl bg-elevated ring-1 ring-edge-soft shadow-[0_3px_16px_-8px_rgba(0,0,0,0.55)]",Oe="h-12 w-full rounded-xl border border-edge bg-canvas px-4 text-[15px] text-ink outline-none transition-colors placeholder:text-ink-subtle focus:border-ink",Ue="flex h-12 items-center justify-center gap-2 rounded-xl bg-accent text-[15px] font-semibold text-canvas transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-60",se="harbor.manga.hiddenRows",ze=[{key:"anilist",label:"Your AniList"}];let R=De();const W=new Set;function De(){try{const e=localStorage.getItem(se);return e?new Set(JSON.parse(e)):new Set}catch{return new Set}}function oe(){try{localStorage.setItem(se,JSON.stringify([...R]))}catch{}}function ne(){for(const e of W)e()}function Le(e){R.has(e)||(R=new Set(R),R.add(e),oe(),ne())}function _e(e){R.has(e)&&(R=new Set(R),R.delete(e),oe(),ne())}function ie(){const[,e]=c.useReducer(r=>r+1,0);return c.useEffect(()=>(W.add(e),()=>{W.delete(e)}),[]),R}function bt(){const e=ie(),r=q(),a=ze.filter(n=>e.has(n.key));return a.length===0?null:t.jsxs("div",{className:"mt-6 flex flex-wrap items-center gap-2",children:[t.jsx("span",{className:"text-[12.5px] font-medium text-ink-subtle",children:r("Hidden sections")}),a.map(n=>t.jsxs("button",{type:"button",onClick:()=>_e(n.key),className:"inline-flex items-center gap-1.5 rounded-full border border-edge-soft bg-elevated/40 px-3 py-1 text-[12.5px] font-medium text-ink-muted transition-colors hover:bg-elevated/70 hover:text-ink active:scale-95 motion-reduce:active:scale-100",children:[t.jsx(G,{size:13,strokeWidth:2.4}),r(n.label)]},n.key))]})}function $e(e){try{return localStorage.getItem(e)!=="0"}catch{return!0}}function We({storageKey:e,title:r,leading:a,trailing:n,className:i,rootRef:o,hideKey:s,children:u}){const m=q(),[d,w]=c.useState(()=>$e(e)),p=ie(),x=()=>{w(S=>{const b=!S;try{localStorage.setItem(e,b?"1":"0")}catch{}return b})};return s&&p.has(s)?null:t.jsxs("section",{ref:o,className:`flex flex-col gap-3 ${i??""}`,children:[t.jsxs("div",{className:"group/section flex flex-wrap items-center gap-x-3 gap-y-2",children:[t.jsxs("button",{type:"button",onClick:x,"aria-expanded":d,className:"group flex items-center gap-2.5 text-start active:scale-[0.99] motion-reduce:active:scale-100",children:[t.jsx(ae,{size:18,strokeWidth:2.4,className:`shrink-0 text-ink-subtle transition-transform duration-300 ease-out group-hover:text-ink-muted motion-reduce:transition-none ${d?"":"-rotate-90"}`}),a,t.jsx("h2",{className:"text-[18px] font-semibold tracking-tight text-ink",children:r})]}),n,s&&t.jsx("button",{type:"button",onClick:()=>Le(s),"aria-label":m("Hide {title}",{title:r}),className:"ms-auto grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-subtle opacity-0 transition-[opacity,background-color,color] hover:bg-elevated/60 hover:text-ink focus-visible:opacity-100 group-hover/section:opacity-100 motion-reduce:transition-none",children:t.jsx(de,{size:15,strokeWidth:2.2})})]}),t.jsx("div",{className:d?"":"hidden",children:t.jsx("div",{className:"flex flex-col gap-3 pt-0.5",children:u})})]})}function Fe({items:e,onOpen:r,award:a=!1,art:n,scrollKey:i,min:o=144,alwaysActive:s=!1,releasePosters:u=!0}){return e&&e.length===0?null:t.jsx(ue,{min:o,shape:"portrait",scrollKey:i,alwaysActive:s||e===null,children:e===null?Array.from({length:8}).map((m,d)=>t.jsxs("div",{className:"w-full animate-pulse motion-reduce:animate-none",children:[t.jsx("div",{className:"aspect-[2/3] w-full rounded-xl bg-elevated/60"}),t.jsx("div",{className:"mt-2 h-3.5 w-4/5 rounded bg-elevated/50"})]},d)):e.map(m=>t.jsx(Ge,{m,onOpen:r,award:a,art:n,releasePosters:u},m.id))})}const Ge=c.memo(function({m:r,onOpen:a,award:n,art:i,releasePosters:o,ring:s=!0}){const u=pe(r,{open:()=>a(r)});return t.jsxs("button",{ref:u.ref,type:"button",onClick:()=>a(r),className:"group flex w-full flex-col gap-2 text-start",children:[t.jsxs("div",{className:"relative w-full transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0.24,1)] group-hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0",children:[t.jsx(ge,{src:r.cover,seed:r.id,ratio:"portrait",lazy:o?"release":!0,className:`${s?"harbor-card-ring ":""}rounded-xl shadow-[0_2px_8px_-2px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.06)] transition-[box-shadow] duration-300 group-hover:shadow-[0_24px_48px_-14px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)]`}),n&&i&&t.jsx("img",{src:i,alt:"",draggable:!1,className:"pointer-events-none absolute start-1.5 top-1.5 h-8 w-8 object-contain drop-shadow-[0_3px_9px_rgba(0,0,0,0.6)]"})]}),t.jsx("p",{className:"line-clamp-2 text-[13px] font-medium leading-snug text-ink",children:r.title})]})});function ft({title:e,subtitle:r,art:a,award:n=!1,collapsibleKey:i,hideKey:o,scrollKey:s,items:u,load:m,loadStream:d,onOpen:w}){const[p,x]=c.useState(null),S=u??p,[b,j]=c.useState(!1),k=c.useRef(null);if(c.useEffect(()=>{const f=k.current;if(!f||b)return;if(typeof IntersectionObserver>"u"){j(!0);return}const h=new IntersectionObserver(B=>{B[0]?.isIntersecting&&j(!0)},{rootMargin:"1000px 0px"});h.observe(f);const E=window.setTimeout(()=>j(!0),8e3);return()=>{h.disconnect(),window.clearTimeout(E)}},[b]),c.useEffect(()=>{if(!b||u)return;let f=!1;return d?d(h=>{f||h.length===0||c.startTransition(()=>{x(E=>{const B=E??[],l=new Set(B.map(y=>y.id)),g=h.filter(y=>!l.has(y.id));return g.length?[...B,...g]:B})})}).catch(()=>{}).finally(()=>{f||x(h=>h??[])}):m&&m().then(h=>{f||c.startTransition(()=>x(h))}).catch(()=>{f||c.startTransition(()=>x([]))}),()=>{f=!0}},[b]),S&&S.length===0)return null;const T=a?t.jsx("img",{src:a,alt:"",draggable:!1,width:36,height:36,className:"h-9 w-9 shrink-0 object-contain drop-shadow-[0_3px_10px_rgba(0,0,0,0.5)]"}):n?t.jsx(me,{size:17,className:"shrink-0 text-accent",strokeWidth:2.2}):void 0,C=t.jsx(Fe,{items:S,onOpen:w,award:n,art:a,scrollKey:s??`manga:${e}`});return i?t.jsx(We,{storageKey:i,rootRef:k,hideKey:o,title:e,leading:T,trailing:r?t.jsx("span",{className:"text-[13px] text-ink-subtle",children:r}):void 0,children:C}):t.jsxs("section",{ref:k,className:"flex flex-col gap-3",children:[t.jsxs("div",{className:"flex items-center gap-3",children:[T,t.jsxs("div",{className:"flex items-baseline gap-2.5",children:[t.jsx("h2",{className:"text-[18px] font-semibold tracking-tight text-ink",children:e}),r&&t.jsx("span",{className:"text-[13px] text-ink-subtle",children:r})]})]}),C]})}const Je="harbor.ebook.reader.background.v1";function Ye(e,r,a=Je){if(!r){e.removeItem(a);return}const n=e.getItem(a);e.removeItem(a);try{e.setItem(a,r)}catch(i){if(n!==null)try{e.setItem(a,n)}catch{}throw i}}const Ke="harbor-reader-backgrounds",A="backgrounds",Ve=".authority";function le(e){return e+Ve}let H=null;function O(){return typeof indexedDB<"u"}function J(){return H||(H=new Promise((e,r)=>{const a=indexedDB.open(Ke,1);a.onupgradeneeded=()=>{const n=a.result;n.objectStoreNames.contains(A)||n.createObjectStore(A)},a.onsuccess=()=>e(a.result),a.onerror=()=>r(a.error??new Error("Could not open reader storage.")),a.onblocked=()=>r(new Error("Reader storage is blocked by another window."))}),H.catch(()=>{H=null})),H}async function Xe(e){const r=await J();return new Promise((a,n)=>{const i=r.transaction(A,"readonly"),o=i.objectStore(A).get(e);o.onsuccess=()=>a(typeof o.result=="string"?o.result:null),o.onerror=()=>n(o.error??new Error("Could not read reader storage.")),i.onabort=()=>n(i.error??new Error("Could not read reader storage."))})}async function F(e,r){const a=await J();return new Promise((n,i)=>{const o=a.transaction(A,"readwrite");o.objectStore(A).put(r,e),o.oncomplete=()=>n(),o.onerror=()=>i(o.error??new Error("Could not save reader storage.")),o.onabort=()=>i(o.error??new Error("Could not save reader storage."))})}async function ce(e){const r=await J();return new Promise((a,n)=>{const i=r.transaction(A,"readwrite");i.objectStore(A).delete(e),i.oncomplete=()=>a(),i.onerror=()=>n(i.error??new Error("Could not clear reader storage.")),i.onabort=()=>n(i.error??new Error("Could not clear reader storage."))})}function Qe(e){try{const r=localStorage.getItem(le(e));return r==="local"||r==="deleted"?r:null}catch{return null}}function M(e,r){try{const a=le(e);r?localStorage.setItem(a,r):localStorage.removeItem(a)}catch{}}function U(e){try{return localStorage.removeItem(e),!0}catch{return!1}}function L(e){try{const r=localStorage.getItem(e);return r?.startsWith("data:image/")?r:null}catch{return null}}async function Ze(e){const r=Qe(e);if(r==="deleted"){const a=U(e);if(O())try{await ce(e)}catch{return null}return a&&M(e,null),null}if(r==="local"){const a=L(e);if(a){if(O())try{await F(e,a),M(e,null),U(e)}catch{}return a}M(e,null)}if(O())try{const a=await Xe(e);if(a)return a;const n=L(e);if(n){try{await F(e,n)}catch{return n}return U(e),M(e,null),n}return null}catch{}return L(e)}async function et(e,r){if(O())try{await F(e,r),M(e,null),U(e);return}catch{}Ye(localStorage,r,e),M(e,"local")}async function tt(e){M(e,"deleted");const r=U(e);O()&&await ce(e),r&&M(e,null)}const P={zoom:1,x:50,y:50};function xt(e,r){return{backgroundImage:`url(${JSON.stringify(e)})`,backgroundSize:"cover",backgroundPosition:"center",transform:`translate(${(r.x-50)*(r.zoom-1)}%, ${(r.y-50)*(r.zoom-1)}%) scale(${r.zoom})`,transformOrigin:"center"}}function I(e,r,a){return Math.min(a,Math.max(r,e))}function _(e,r){const a=typeof e=="number"?e:Number(e);return Number.isFinite(a)?a:r}function rt(e){try{const r=localStorage.getItem(e);if(!r)return P;const a=JSON.parse(r);return{zoom:I(_(a?.zoom,P.zoom),1,2.5),x:I(_(a?.x,P.x),0,100),y:I(_(a?.y,P.y),0,100)}}catch{return P}}function yt({imageKey:e,transformKey:r,idPrefix:a}){const n=q(),i=he(),[o,s]=c.useState(null),[u,m]=c.useState(()=>rt(r)),[d,w]=c.useState(!1),[p,x]=c.useState(null),S=c.useRef(null),b=c.useRef(!1),j=c.useRef(0);c.useEffect(()=>{const l=++j.current;let g=!0;return Ze(e).then(y=>{g&&j.current===l&&s(y)}),()=>{g=!1}},[e]);const k=l=>{m(g=>{const y={...g,...typeof l=="function"?l(g):l};try{localStorage.setItem(r,JSON.stringify(y))}catch{}return y})},T=()=>{m(P);try{localStorage.removeItem(r)}catch{}},C=async l=>{j.current++;try{l?await et(e,l):await tt(e),l||T(),s(l),x(null)}catch{x(n("Couldn't save that background. Reader background storage is full. Try a smaller image or clear cached data."))}},f=()=>{b.current||S.current?.click()},h=async l=>{if(!(!l||b.current)){b.current=!0,w(!0),x(null);try{const g=await Ie(l);if(!g?.startsWith("data:image/"))throw new Error("Invalid image");const y=new Image;y.src=g,await y.decode(),await C(await Ee(g))}catch{x(n("Couldn't read that image. Try a different file."))}finally{b.current=!1,w(!1)}}},E=()=>[{id:`${a}-background-change`,label:n("Change background"),disabled:b.current,run:f},...o?[{id:`${a}-background-resize`,label:n("Resize & move"),children:[{id:`${a}-background-zoom-in`,label:n("Zoom in"),group:"zoom",dismiss:"keep-open",repeatable:!0,run:()=>k(l=>({zoom:I(l.zoom+.1,1,2.5)}))},{id:`${a}-background-zoom-out`,label:n("Zoom out"),group:"zoom",dismiss:"keep-open",repeatable:!0,run:()=>k(l=>({zoom:I(l.zoom-.1,1,2.5)}))},{id:`${a}-background-move-left`,label:n("Move left"),group:"move",dismiss:"keep-open",repeatable:!0,run:()=>k(l=>({zoom:Math.max(l.zoom,1.1),x:I(l.x-20,0,100)}))},{id:`${a}-background-move-right`,label:n("Move right"),group:"move",dismiss:"keep-open",repeatable:!0,run:()=>k(l=>({zoom:Math.max(l.zoom,1.1),x:I(l.x+20,0,100)}))},{id:`${a}-background-move-up`,label:n("Move up"),group:"move",dismiss:"keep-open",repeatable:!0,run:()=>k(l=>({y:I(l.y-5,0,100)}))},{id:`${a}-background-move-down`,label:n("Move down"),group:"move",dismiss:"keep-open",repeatable:!0,run:()=>k(l=>({y:I(l.y+5,0,100)}))},{id:`${a}-background-reset-resize`,label:n("Reset size & position"),group:"reset",dismiss:"keep-open",repeatable:!0,run:T}]},{id:`${a}-background-reset`,label:n("Reset background"),disabled:b.current,run:()=>C(null)}]:[]];return{image:o,transform:u,updateTransform:k,actions:E,onContextMenu:l=>{const g=l.target;!(g instanceof Element)||g.closest("article, button, input, select, textarea, a, img, [data-reader-panel]")||i.open(l,{kind:"actions",id:`${a}-reader-background`,label:n("Background"),actions:E})},input:t.jsx("input",{ref:S,type:"file",accept:"image/*",className:"hidden",onChange:l=>{const g=l.currentTarget.files?.[0];l.currentTarget.value="",h(g)}}),error:p?t.jsx("p",{role:"alert",className:"text-sm text-red-400",children:p}):null,controls:t.jsxs("div",{className:"flex flex-wrap gap-2",children:[t.jsx("button",{type:"button",disabled:d,onClick:f,className:"rounded-xl border border-current/20 px-3 py-2 text-sm disabled:opacity-50",children:n(d?"Compressing…":"Change background")}),o&&t.jsx("button",{type:"button",disabled:d,onClick:()=>{C(null)},className:"rounded-xl border border-current/20 px-3 py-2 text-sm disabled:opacity-50",children:n("Reset background")})]})}}const Z=String.raw`// Harbor manga source plugin, minimal annotated example.
//
// This whole file runs as the body of a function that receives one argument named
// harbor. There is no DOM, no fetch, no storage. Reach the network only through
// harbor.http and parse HTML only through harbor.parseHtml.
//
// Replace BASE and the selectors with the real site you are targeting. The structure
// (five required methods + optional tags) is what matters.

const BASE = "https://example-manga-host.test";

async function getDoc(path) {
  const res = await harbor.http(BASE + path, { responseType: "text" });
  if (!res.ok) throw new Error("http " + res.status + " for " + path);
  return harbor.parseHtml(res.body);
}

// Covers and page images MUST be absolute http(s) or Harbor drops them.
function abs(url) {
  if (!url) return undefined;
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith("//")) return "https:" + url;
  if (url.startsWith("/")) return BASE + url;
  return BASE + "/" + url;
}

function cardToSummary(el) {
  const link = el.querySelector("a.cover");
  const img = el.querySelector("img");
  if (!link) return null;
  const href = link.attr("href") || "";
  return {
    // The id is opaque to Harbor and handed straight back to detail/chapters.
    id: href.replace(/^\/manga\//, "").replace(/\/$/, ""),
    title: (link.attr("title") || el.querySelector(".title")?.text() || "").trim(),
    cover: abs(img?.attr("data-src") || img?.attr("src")),
  };
}

const plugin = {
  // id must match the manifest id in repo.json.
  id: "example-source",
  name: "Example Source",

  // offset is an item offset (0, 48, 96, ...). tagId is set when the user filters.
  async popular(offset, tagId) {
    const page = Math.floor(offset / 48) + 1;
    const query = tagId ? "&genre=" + encodeURIComponent(tagId) : "";
    const doc = await getDoc("/browse?sort=popular&page=" + page + query);
    return doc.querySelectorAll(".grid .card").map(cardToSummary).filter(Boolean);
  },

  async search(query, offset, tagId) {
    const page = Math.floor(offset / 48) + 1;
    const tag = tagId ? "&genre=" + encodeURIComponent(tagId) : "";
    const doc = await getDoc("/search?q=" + encodeURIComponent(query) + "&page=" + page + tag);
    return doc.querySelectorAll(".grid .card").map(cardToSummary).filter(Boolean);
  },

  async detail(id) {
    const doc = await getDoc("/manga/" + id);
    const root = doc.querySelector(".series");
    if (!root) return null;
    return {
      id,
      title: root.querySelector("h1")?.text() || id,
      altTitle: root.querySelector(".alt-title")?.text(),
      cover: abs(root.querySelector("img.poster")?.attr("src")),
      description: root.querySelector(".summary")?.text(),
      status: root.querySelector(".status")?.text(),
      author: root.querySelector(".author")?.text(),
      lastChapter: root.querySelector(".chapter-list li a")?.text(),
    };
  },

  async chapters(id) {
    const doc = await getDoc("/manga/" + id + "/chapters");
    return doc
      .querySelectorAll(".chapter-list li a")
      .map((a) => {
        const href = a.attr("href") || "";
        return {
          // Encode what pageUrls will need (the chapter path) into the id.
          id: href.replace(/^\//, ""),
          chapter: a.attr("data-number") || null,
          title: a.querySelector(".name")?.text(),
          volume: a.attr("data-volume") || null,
          pages: 0,
          language: "en",
          publishAt: a.querySelector(".date")?.attr("datetime") || undefined,
        };
      })
      .filter((c) => c.id);
  },

  async pageUrls(chapterId) {
    // responseType json returns the parsed value directly (or null if invalid).
    const data = await harbor.http(BASE + "/api/" + chapterId + "/pages", { responseType: "json" });
    if (data && Array.isArray(data.images)) return data.images.map(abs).filter(Boolean);
    // Fallback: scrape the reader page. parseHtml cannot see <script> tags, so if the
    // list lived in a script you would regex res.body instead.
    const doc = await getDoc("/" + chapterId);
    return doc
      .querySelectorAll(".reader img")
      .map((img) => abs(img.attr("data-src") || img.attr("src")))
      .filter(Boolean);
  },

  // Optional. Defining tags() shows a genre filter and passes tagId back in.
  async tags() {
    const doc = await getDoc("/genres");
    return doc
      .querySelectorAll(".genre-list a")
      .map((a) => ({ id: (a.attr("href") || "").replace(/^\/genre\//, ""), name: a.text(), group: "Genre" }))
      .filter((t) => t.id && t.name);
  },
};
`,at=`{
  "name": "My Manga Repo",
  "plugins": [
    {
      "id": "example-source",
      "name": "Example Source",
      "version": "1.0.0",
      "lang": "en",
      "nsfw": false,
      "icon": "https://example-manga-host.test/icon.png",
      "entry": "example.plugin.js"
    }
  ]
}
`,st=`{
  "type": "ebook",
  "name": "My eBook Repo",
  "plugins": [
    {
      "id": "example-source",
      "name": "Example eBook Source",
      "version": "1.7.0",
      "lang": "en",
      "nsfw": false,
      "icon": "https://example-ebook-host.test/icon.png",
      "entry": "example.plugin.js"
    }
  ]
}
`,ot=String.raw`# Harbor manga source plugin API

Harbor ships zero sources and hosts nothing. Every source is a plugin you install from a
repo URL you paste in yourself. A plugin is one JavaScript file that runs in a locked-down
Web Worker: no DOM, no fetch, no storage, no Tauri. Its only link to the outside is the
"harbor" bridge Harbor injects. You implement one object, MangaProvider, and Harbor drives
it.

## 1. The MangaProvider interface

    type MangaProvider = {
      id: string;
      name: string;
      popular(offset: number, tagId?: string): Promise<MangaSummary[]>;
      search(query: string, offset: number, tagId?: string): Promise<MangaSummary[]>;
      detail(id: string): Promise<MangaSummary | null>;
      chapters(id: string): Promise<MangaChapter[]>;
      pageUrls(chapterId: string): Promise<string[]>;
      tags?(): Promise<MangaTag[]>;
    };

- offset is an item offset, not a page number. Page one is 0, page two is 48 (MANGA_PAGE).
  If your backend pages by number, divide by 48.
- tagId is set when the user filters by a tag. Defining tags() turns on that filter.
- id values are opaque to Harbor and handed straight back to detail, chapters, and
  pageUrls. Encode whatever you need into them (slug, numeric id, path).

## 2. Return shapes

    type MangaSummary = {
      id: string;             // required, your stable identifier
      title: string;          // required
      altTitle?: string;
      cover?: string;         // MUST be an absolute http(s) URL or it is dropped
      year?: number;
      status?: string;        // e.g. "ongoing" | "completed"
      description?: string;
      contentRating?: string;
      lastChapter?: string;
      author?: string;
    };

    type MangaChapter = {
      id: string;             // required
      chapter: string | null; // chapter number as a string, or null
      title?: string;
      volume?: string | null;
      pages: number;          // integer >= 0; 0 is fine if unknown
      language: string;       // ISO code, defaults to "en"
      group?: string;         // scanlation group
      publishAt?: string;     // date string
    };

    type MangaTag = { id: string; name: string; group?: string };

Harbor sanitizes everything you return. Hard rules:
- Summaries missing id or title are dropped. Chapters missing id are dropped.
- cover and every pageUrls entry must be absolute http(s). Resolve relative URLs yourself.
  Do not set chapter.downloaded.
- Result counts cap at: summaries 500, chapters 5000, page URLs 2000, tags 1000.

## 3. The host bridge (the "harbor" object)

    harbor.http(url, opts)     // mediated network request
    harbor.grpc(url, bytes, opts) // binary gRPC request
    harbor.parseHtml(html)     // parse HTML into a queryable tree
    harbor.register(provider)  // register your provider (alternative to a global)
    harbor.log(...args)        // debug log

harbor.http(url, opts) => Promise. opts (all optional):

    { method?: string,                             // default GET
      headers?: Record<string, string>,
      body?: string,                               // ignored on GET/HEAD
      responseType?: "text" | "json" | "base64",   // default text
      timeoutMs?: number }                         // clamped 1000..45000, default 20000

Returns:
- text / base64: { status, ok, headers, body }. base64 body is base64 bytes (binary).
- json: the already-parsed value, or null if the body was not valid JSON.

Host rules for harbor.http:
- http(s) only. Private, loopback, and link-local hosts are blocked.
- These request headers are stripped: host, cookie, authorization, origin, referer,
  content-length, connection, and anything starting with sec- or x-harbor. You can set
  user-agent.
- Cookies are never sent. The response body is capped at 8 MB.
- At most 6 in-flight harbor.http calls per plugin. Batch with care.

harbor.grpc(url, request, opts) sends one framed Protobuf request. request may be a
Uint8Array, ArrayBuffer, byte array, or base64 string. The plugin remains responsible for
encoding and decoding its source's Protobuf schema.

    { headers?: Record<string, string>,
      timeoutMs?: number,
      mode?: "grpc" | "grpc-web" } // default "grpc"

It returns { status, ok, headers, body, messages, trailers, grpcStatus, grpcMessage }.
body is the first response message as Uint8Array; messages contains every response frame,
so unary and server-streaming methods are supported. Harbor requests identity encoding and
rejects compressed, malformed, oversized, or incomplete frames. Standard binary gRPC is
for Tauri desktop/mobile; web deployments require a CORS-enabled binary gRPC-Web endpoint.
The same URL, 8 MB, timeout, header, and six-request concurrency protections apply.

harbor.parseHtml(html) => Promise<HDocument>. The host strips script, style, and iframe
tags before you see the tree, so you CANNOT read data hidden in a script tag this way. For
that, fetch as text and regex the raw body instead.

    const doc = await harbor.parseHtml(res.body);
    doc.querySelector(sel);     // HElement | null
    doc.querySelectorAll(sel);  // HElement[]
    el.text();                  // text content, collapsed and trimmed
    el.attr(name);              // attribute value, or null

Supported selectors: tag, #id, .class (stacked .a.b), *, [attr], [attr=v], [attr*=v],
[attr^=v], [attr$=v], [attr~=v], descendant (space), child (>), groups (a, b).
Not supported: sibling combinators (+ ~), pseudo-classes (:not, :nth-child), case-
insensitive attribute flags. Keep selectors simple.

## 4. The worker environment

Available: the harbor bridge, standard JS built-ins (Object, Array, JSON, Math, Date,
Promise, RegExp, Map, Set, and the rest), timers, TextEncoder/TextDecoder, atob/btoa, URL,
URLSearchParams, crypto, console (DevTools only).

Not available (removed or undefined): fetch, XMLHttpRequest, WebSocket, importScripts,
indexedDB, localStorage, Worker, self, globalThis, window, document, location, navigator,
postMessage. Do all networking through harbor.http and all parsing through harbor.parseHtml.

Per-method host timeouts: popular/search/detail 20s, chapters 25s, pageUrls 30s, tags 15s.
Exceed it and the worker is torn down and the call rejects.

## 5. Writing the file

Your file runs as the body of a function that receives harbor. Register your provider
either by declaring a top-level "plugin" object, or by calling harbor.register(...). If you
do both, harbor.register wins. The object must have id, name, and the five required
methods, or install fails with "plugin registered no provider".

Constraints: source under 2 MB; rely on no global except harbor and the built-ins; keep
methods idempotent and side-effect free (workers are warmed and respawned freely).

## 6. The repo / manifest format

A repo is a JSON file you host anywhere. Users paste its URL into Harbor.

    {
      "name": "My Manga Repo",
      "plugins": [
        {
          "id": "my-source",                 // must match your provider id
          "name": "My Source",
          "version": "1.0.0",
          "lang": "en",
          "nsfw": false,
          "icon": "https://example.com/icon.png",
          "entry": "my-source.plugin.js"      // absolute, or relative to the repo URL
        }
      ]
    }

- entry resolves with new URL(entry, repoUrl), so a filename next to repo.json works.
- Only id, name, and entry are required per plugin. Missing any of the three: skipped.
- The repo JSON and every plugin file go through the same host safety checks.

## 7. Hosting and adding

Serve repo.json and each plugin JS from any static HTTPS host (GitHub Pages,
raw.githubusercontent.com, an object store, your own server). The simplest layout is
repo.json and the plugin files side by side in one folder.

In Harbor: Manga > Set up a source > Extensions > paste your repo.json URL > Install. On
install Harbor fetches the source, hashes it (SHA-256), spins up a throwaway worker to
confirm it registers a valid provider, then stores it. Enabled plugins load on startup as
sources of kind "plugin", exactly like the built-in Suwayomi and local folder sources.

## 8. Debugging checklist

- "plugin registered no provider": no top-level plugin and no harbor.register call, or the
  object is missing id/name.
- A row is empty: items failed sanitization, usually a relative cover or page URL. Make
  them absolute http(s).
- A method never returns: you hit a method timeout, or the 6-concurrent harbor.http limit
  and later calls queued behind rejected ones.
- HTML data missing: it lived in a stripped tag (script/style/iframe). Regex the raw text
  body instead of parseHtml.
- ReferenceError on fetch/window/document: not available. Use harbor.http / harbor.parseHtml.
`;function $(e,r,a){try{const n=new Blob([r],{type:a}),i=URL.createObjectURL(n),o=document.createElement("a");o.href=i,o.download=e,document.body.appendChild(o),o.click(),o.remove(),window.setTimeout(()=>URL.revokeObjectURL(i),1e3)}catch{navigator.clipboard?.writeText(r)}}function z({n:e,title:r,body:a,ebook:n=!1}){return t.jsxs("div",{className:"flex gap-3.5",children:[t.jsx("span",{className:n?"grid h-7 w-7 shrink-0 place-items-center text-[13px] font-semibold text-ink-subtle":"grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent/15 text-[13px] font-bold text-accent",children:e}),t.jsxs("div",{className:"flex min-w-0 flex-col gap-0.5",children:[t.jsx("span",{className:n?"text-[15px] font-semibold text-ink":"text-[14.5px] font-semibold text-ink",children:r}),t.jsx("span",{className:"text-[13.5px] leading-relaxed text-ink-muted",children:a})]})]})}function ee({code:e,ebook:r=!1}){return t.jsx("div",{className:r?"max-h-80 overflow-auto rounded-lg border border-edge-soft bg-canvas p-4":"max-h-80 overflow-auto rounded-xl bg-canvas p-4 ring-1 ring-edge-soft",children:t.jsx("pre",{className:"whitespace-pre text-[11.5px] leading-relaxed text-ink-muted",children:t.jsx("code",{children:e})})})}function nt(e){return e.replaceAll("MangaProvider","EBookProvider").replaceAll("MangaSummary","EBookSummary").replaceAll("MangaChapter","EBookChapter").replaceAll("MangaTag","EBookTag").replaceAll("MANGA_PAGE","EBOOK_PAGE").replaceAll("manga","ebook").replaceAll("Manga","eBook")}function it(e){const r=nt(e).replace("Harbor ebook source plugin","Harbor eBook source plugin").replace("Covers and page images MUST be absolute http(s) or Harbor drops them.","Covers MUST be absolute http(s) or Harbor drops them.").replace(`async function getDoc(path) {
  const res = await harbor.http(BASE + path, { responseType: "text" });
  if (!res.ok) throw new Error("http " + res.status + " for " + path);
  return harbor.parseHtml(res.body);
}`,`async function getDoc(path) {
  const res = await harbor.http(BASE + path, { responseType: "text" });
  if (!res.ok) throw new Error("http " + res.status + " for " + path);
  return harbor.parseHtml(res.body);
}

// Binary gRPC source helper. Pass the raw Protobuf message—not a five-byte gRPC
// frame. Bundle the source's generated Protobuf encode/decode functions into this
// file, then use the decoded values in popular/search/detail/chapters/content.
async function grpcMessages(methodPath, requestBytes, decodeMessage) {
  const res = await harbor.grpc(BASE + methodPath, requestBytes, {
    mode: "grpc", // use "grpc-web" only for a gRPC-Web endpoint
    timeoutMs: 20000,
  });
  if (!res.ok) {
    throw new Error("gRPC " + (res.grpcStatus ?? res.status) + ": " + (res.grpcMessage || methodPath));
  }
  return res.messages.map(decodeMessage);
}`).replace("function cardToSummary(el) {",`function cleanTitle(value) {
  return (value || "")
    .replace(/[^\\p{L}\\p{N}'’]+/gu, " ")
    .replace(/\\s+(?:kol|كول)$/iu, "")
    .replace(/\\s+/g, " ")
    .trim();
}

function cardToSummary(el) {`).replace("function cardToSummary(el) {",`// Harbor passes only tag IDs declared by tags(). Translate reserved IDs
// to the real query parameters supported by the source.
function browseQuery(tagId) {
  const params = new URLSearchParams();
  if (tagId?.startsWith("status:")) params.set("status", tagId.slice(7));
  if (tagId?.startsWith("sort:")) params.set("sort", tagId.slice(5));
  const query = params.toString();
  return query ? "&" + query : "";
}

function cardToSummary(el) {`).replace(`    const query = tagId ? "&genre=" + encodeURIComponent(tagId) : "";
    const doc = await getDoc("/browse?sort=popular&page=" + page + query);`,`    const filters = browseQuery(tagId);
    const doc = await getDoc("/browse?page=" + page + filters);`).replace(`    const tag = tagId ? "&genre=" + encodeURIComponent(tagId) : "";
    const doc = await getDoc("/search?q=" + encodeURIComponent(query) + "&page=" + page + tag);`,`    const filters = browseQuery(tagId);
    const doc = await getDoc("/search?q=" + encodeURIComponent(query) + "&page=" + page + filters);`).replace('  const href = link.attr("href") || "";',`  const rawTitle = (link.attr("title") || el.querySelector(".title")?.text() || "").trim();
  const href = link.attr("href") || "";`).replace('    title: (link.attr("title") || el.querySelector(".title")?.text() || "").trim(),',"    title: cleanTitle(rawTitle),").replace("    title: cleanTitle(rawTitle),",`    title: cleanTitle(rawTitle),
    // Metadata hints are optional. Exact IDs beat title matching when the source has them.
    seriesTitle: el.attr("data-series-title") || undefined,
    altTitles: (el.attr("data-alt-titles") || "").split("|").filter(Boolean),
    isbn: el.attr("data-isbn") || undefined,
    googleBooksId: el.attr("data-google-books-id") || undefined,
    openLibraryId: el.attr("data-open-library-id") || undefined,
    wikidataId: el.attr("data-wikidata-id") || undefined,
    anilistId: Number(el.attr("data-anilist-id")) || undefined,`).replace('    cover: abs(img?.attr("data-src") || img?.attr("src")),',`    cover: abs(img?.attr("data-src") || img?.attr("src")),
    status: el.attr("data-status") || undefined,
    originalLanguage: el.attr("data-original-language") || undefined,
    genres: (el.attr("data-genres") || "").split("|").filter(Boolean),
    chapters: Number(el.attr("data-chapters")) || undefined,
    score: Number(el.attr("data-rating")) || undefined,
    trendingScore: Number(el.attr("data-trending-score")) || undefined,
    // Customize these selectors/markers for the site. Harbor drops true entries.
    isFanMade:
      !!el.querySelector("[data-edition='fan'], .fan-edition") ||
      /(?:fan[ -]?made|fan edition|نسخة\\s*الفان)/iu.test(rawTitle),`).replace('      title: root.querySelector("h1")?.text() || id,','      title: cleanTitle(root.querySelector("h1")?.text() || id),').replace('      title: cleanTitle(root.querySelector("h1")?.text() || id),',`      title: cleanTitle(root.querySelector("h1")?.text() || id),
      // Send every identifier the site exposes. Omit unknown values; never invent IDs.
      seriesTitle: root.querySelector(".series-title")?.text(),
      altTitles: root.querySelectorAll(".alt-title").map((node) => node.text()).filter(Boolean),
      isbn: root.attr("data-isbn") || undefined,
      googleBooksId: root.attr("data-google-books-id") || undefined,
      openLibraryId: root.attr("data-open-library-id") || undefined,
      wikidataId: root.attr("data-wikidata-id") || undefined,
      anilistId: Number(root.attr("data-anilist-id")) || undefined,`).replace('      lastChapter: root.querySelector(".chapter-list li a")?.text(),',`      chapters: Number(root.attr("data-chapters")) || undefined,
      volumes: Number(root.attr("data-volumes")) || undefined,
      originalLanguage: root.attr("data-original-language") || undefined,
      genres: root.querySelectorAll(".genres a").map((node) => node.text()).filter(Boolean),
      score: Number(root.attr("data-rating")) || undefined,
      trendingScore: Number(root.attr("data-trending-score")) || undefined,`).replace("  async chapters(id) {",`  // Flat shape: return the source's explicit volume on every chapter. "0" is a
  // valid first volume. Never derive a volume from words in the chapter title.
  // Harbor also accepts [{ volume: "0", chapters: [...] }, ...].
  async chapters(id) {`).replace(`.map((a) => {
        const href = a.attr("href") || "";`,`.map((a, position) => {
        const href = a.attr("href") || "";`).replace('          volume: a.attr("data-volume") || null,',`          // Keep the site's value stable: "0", "1", "2", and so on.
          volume: a.attr("data-volume") ?? undefined,
          // Optional exact source title, e.g. "المجلد الأول: طبيعة الشيطان لا تتغير".
          volumeTitle: a.attr("data-volume-title") || undefined,`).replace('          chapter: a.attr("data-number") || null,',`          chapter: a.attr("data-number") || undefined,
          // Zero-based reading position. Reverse newest-first source lists before mapping.
          position,`).replace('          publishAt: a.querySelector(".date")?.attr("datetime") || undefined,',`          publishAt: a.querySelector(".date")?.attr("datetime") || undefined,
          // Use a number or the source's text count, such as "1.2K".
          views: a.querySelector(".views")?.text().replace(/\\s*views?$/i, "").trim() || undefined,`),a=r.indexOf("  async pageUrls(chapterId) {"),n=r.indexOf(`

  // Optional.`,a);if(a<0||n<0)return r;const i=`${r.slice(0,a)}  async content(chapterId) {
    const doc = await getDoc("/" + chapterId);
    // Select only real chapter blocks. querySelectorAll keeps DOM/source order;
    // never sort, reverse, or deduplicate prose (including Arabic/RTL text).
    const blocks = doc.querySelectorAll(
      ".chapter-content > p, .chapter-content > blockquote",
    );
    return blocks.map((node) => node.text().trim()).filter(Boolean).join("\\n\\n");
  },${r.slice(n)}`,o=i.indexOf("  // Optional."),s=i.indexOf(`
  },
};`,o);return o<0||s<0?i:`${i.slice(0,o)}  // Optional native filters. Declare only IDs the source implements.
  // Unsupported filters fall back to Harbor-side metadata filtering/sorting.
  async tags() {
    return [
      { id: "status:ongoing", name: "Ongoing", group: "Status" },
      { id: "status:completed", name: "Completed", group: "Status" },
      { id: "status:hiatus", name: "Hiatus", group: "Status" },
      { id: "sort:popular", name: "Popular", group: "Sort" },
      { id: "sort:chapters", name: "Chapters", group: "Sort" },
      { id: "sort:rating", name: "Rating", group: "Sort" },
    ];
  },${i.slice(s+5)}`}const lt=String.raw`# Harbor eBook source plugin API

An eBook plugin is one JavaScript file running in Harbor's isolated worker. It has no DOM,
fetch, storage, files, or Tauri access. Networking and HTML parsing go through harbor.

    type EBookProvider = {
      id: string;
      name: string;
      popular(offset: number, tagId?: string): Promise<EBookSummary[]>;
      search(query: string, offset: number, tagId?: string): Promise<EBookSummary[]>;
      detail(id: string): Promise<EBookSummary | null>;
      chapters(id: string): Promise<Array<EBookChapter | EBookVolume>>;
      content(chapterId: string): Promise<string | { text?: string; images?: string[] }>;
      tags?(): Promise<EBookTag[]>;
    };

    type EBookChapter = {
      id: string;
      chapter?: string;
      title?: string;
      position?: number;
      volume?: string;
      volumeTitle?: string;
      publishAt?: string;
      views?: number | string;
    };

    type EBookVolume = {
      volume: string;
      volumeTitle?: string;
      chapters: EBookChapter[];
    };

    type EBookSummary = {
      id: string;
      title: string;
      seriesTitle?: string;
      altTitle?: string;
      altTitles?: string[];
      author?: string;
      authors?: string[];
      anilistId?: number;
      googleBooksId?: string;
      openLibraryId?: string;
      wikidataId?: string;
      isbn?: string;
      cover?: string;
      internalCover?: string;
      description?: string;
      year?: number;
      status?: string;
      originalLanguage?: string;
      genres?: string[];
      chapters?: number;
      volumes?: number;
      score?: number;
      trendingScore?: number;
      siteUrl?: string;
      isFanMade?: boolean;
    };

EBookSummary requires id and title. It may include altTitle, cover, internalCover, year, status,
description, author or authors, genres, chapters, volumes, siteUrl, and isFanMade. Cover,
internalCover, and siteUrl must be absolute HTTP(S) URLs. Set isFanMade: true from the source site's own
edition badge or metadata and Harbor will discard that entry. If a site only marks fan
editions in titles, detect that site's marker in the plugin and set isFanMade rather than
making Harbor guess. Return the canonical title; Harbor also normalizes punctuation used
as word separators and removes trailing source branding such as "kol"/"كول" before
metadata matching.

status should use a stable source value such as ongoing, completed, or hiatus.
originalLanguage accepts a language name or ISO-style code such as zh, ko, or ja. score
is the source rating, while trendingScore is an optional numeric signal used for
Harbor-side Trending sorting. Return chapters on summaries when the source exposes a
total chapter count.

## Browse filters and tags

    type EBookTag = { id: string; name: string; group?: string };

tags() declares the native filters a source backend actually supports. Harbor forwards a
tagId to popular(offset, tagId) or search(query, offset, tagId) only when tags() includes
that exact ID. Unsupported controls safely fall back to filtering and sorting the metadata
already returned by the source.

Reserved eBook filter IDs:

    status:ongoing
    status:completed
    status:hiatus
    sort:popular
    sort:chapters
    sort:rating

Name and Trending currently use Harbor-side sorting. Return only the reserved IDs your
backend truly implements; tags() may be omitted entirely. Harbor passes at most one native
tag per call. Translate status:* and sort:* into the source's real query parameters—do not
treat them as genre slugs.

Before Harbor renders a source result, it resolves metadata in this order:

1. anilistId, when supplied by the source.
2. AniList exact normalized title, seriesTitle, and alternate-title matching.
3. googleBooksId or isbn, then Google Books exact title and alternate-title matching.
4. openLibraryId or isbn, then Open Library exact title and alternate-title matching.
5. wikidataId, then Wikidata exact label and alias matching.

Return identifiers only when they are explicitly present in the source. anilistId is the
numeric AniList media ID. openLibraryId is the work ID with or without the /works/ prefix.
googleBooksId is the Google Books volume ID and wikidataId is a Q-prefixed Wikidata item ID.
isbn accepts ISBN-10 or ISBN-13; separators are allowed. seriesTitle groups separate books
or volumes under one canonical work. altTitle accepts one alias; altTitles accepts all
known language/native aliases. Better source hints mean fewer metadata requests and avoid
wrong matches. Harbor preserves the source id and chapter route while replacing display
metadata with the resolved canonical record. If no metadata provider matches, Harbor
shows the clean source record unchanged.

EBookChapter requires id. chapter is the chapter number or source label. position is the
zero-based reading position, where lower values are earlier. Supply position for every
chapter or omit it from every chapter. When every chapter has a position, Harbor uses that
exact order. Without positions, Harbor sorts numbered chapters numerically, followed by
unnumbered chapters in natural title order. views accepts a number or the source's text
count. publishAt accepts the source's date string.

Return volume data in one of these two forms:

    // Flat: repeat the explicit source volume on every chapter.
    [{
      id: "v0-c1",
      volume: "0",
      volumeTitle: "Volume One: The Beginning",
      chapter: "1",
      position: 0,
      title: "Chapter 1",
      views: 1200
    }]

    // Nested: put each source volume around its chapters.
    [{
      volume: "0",
      volumeTitle: "Volume One: The Beginning",
      chapters: [{ id: "v0-c1", chapter: "1", position: 0, title: "Chapter 1", views: "1.2K" }]
    }]

Volume "0" is valid. Keep volume identifiers stable and return every source volume,
including volumes with one chapter or more than 1000 chapters. Do not derive volume data
from chapter titles. Omit volume only when the source has no volume structure. Do not
return volume headers as fake chapters. volumeTitle is optional and must contain the
source's real volume name. Harbor displays it in the volume picker; volumes without a
title keep the generated Volume N label.

Harbor groups chapters by the supplied volume and sorts numbered volumes numerically.
content() returns readable text, or an object containing text and/or absolute HTTP(S)
image URLs. Return chapter blocks in their original source order. querySelectorAll returns
nodes in DOM order, so map them directly and join them without sort(), reverse(), Set-based
deduplication, or direction-dependent reordering. This rule also applies to decoded repeated
fields and streamed messages from binary gRPC sources. Harbor handles RTL presentation; a
plugin must not reverse Arabic text or paragraph order.

Select the narrowest real chapter container and its content blocks rather than reading the
whole page. Do not hardcode randomized decoy class names. harbor.parseHtml removes script,
style, and iframe nodes and omits elements hidden by explicit stylesheet rules using
display, visibility, content-visibility, large negative text indentation, or off-screen
positioning before the plugin receives the tree. The plugin must still exclude visible
navigation, adverts, donation widgets, comments, and other non-chapter blocks with precise
selectors.

Use harbor.http(url, opts), harbor.grpc(url, protobufBytes, opts) for binary gRPC, and
harbor.parseHtml(html) for selector parsing.
harbor.http supports method, headers, body, responseType (text, json, or base64), and
timeoutMs. Private, loopback, and link-local hosts are blocked; cookies and sensitive
headers are stripped. harbor.parseHtml exposes querySelector, querySelectorAll, text(),
and attr(name). Script, style, and iframe nodes are removed.

## Binary gRPC transport

Use the full RPC method URL, such as
https://source.example/package.Service/ListBooks. request is one raw Protobuf message;
Harbor adds the five-byte gRPC frame. The plugin must bundle the source's generated or
handwritten Protobuf encoder and decoder because Harbor cannot infer a source's schema.

    type GrpcOptions = {
      headers?: Record<string, string>;
      timeoutMs?: number;             // clamped to 1,000-45,000 ms
      mode?: "grpc" | "grpc-web";     // defaults to "grpc"
    };

    type GrpcResult = {
      status: number;                 // HTTP status
      ok: boolean;                    // HTTP success and successful gRPC status
      headers: Record<string, string>;
      body: Uint8Array;               // first decoded gRPC frame payload
      messages: Uint8Array[];         // every payload, in server order
      trailers: Record<string, string>;
      grpcStatus?: number;
      grpcMessage?: string;
    };

    const request = BookListRequest.encode({ offset: 0, limit: 48 }).finish();
    const result = await harbor.grpc(
      "https://source.example/books.BookService/ListBooks",
      request,
      { mode: "grpc", timeoutMs: 20000 },
    );
    if (!result.ok) throw new Error(result.grpcMessage || "gRPC " + result.grpcStatus);
    const books = result.messages.map((bytes) => BookListReply.decode(bytes));

request accepts Uint8Array, ArrayBuffer, a byte array, or base64. body and messages are
Uint8Array values inside the plugin. Unary calls normally return one message; server
streaming returns every message in messages. Harbor currently requests identity encoding
and rejects compressed, malformed, incomplete, or responses larger than 8 MB. Native
Tauri builds use binary gRPC. Browser builds require a CORS-enabled binary gRPC-Web
endpoint and mode: "grpc-web"; browsers cannot call an ordinary HTTP/2 gRPC endpoint.
Transport failures reject the Promise. A server gRPC error resolves with ok: false and
grpcStatus/grpcMessage when supplied by the endpoint.

The same six in-flight request limit, URL protection, header filtering, and timeouts used
by harbor.http apply to harbor.grpc. Authorization, cookies, private/loopback hosts, and
tracker hosts remain blocked. repo.json needs no transport field: it only identifies and
versions the plugin, while example.plugin.js chooses harbor.http or harbor.grpc.

Register a top-level plugin object or call harbor.register(provider). Host repo.json and
the plugin file on HTTPS, then paste the manifest URL into eBook > Sources > Extensions.

    {
      "type": "ebook",
      "name": "My eBook Repo",
      "plugins": [{
      "id": "my-source",
      "name": "My Source",
      "version": "1.7.0",
        "lang": "en",
        "nsfw": false,
        "entry": "my-source.plugin.js"
      }]
    }

The provider id must match the manifest id. repo.json contains installation metadata
only. Return book metadata hints, volumes, chapters, dates, and views from
example.plugin.js. Source files are
limited to 2 MB. Harbor validates popular, search, detail, chapters, and content during
installation. Existing image-based plugins using pageUrls remain supported for
compatibility.`;function vt({kind:e="manga"}){const r=q(),[a,n]=c.useState(!1),[i,o]=c.useState(""),s=e==="ebook",u=s?it(Z):Z,m=s?st:at,d=s?lt:ot,w=(p,x)=>{navigator.clipboard?.writeText(x),o(p),window.setTimeout(()=>o(""),1600)};return t.jsxs("div",{className:"flex flex-col gap-3",children:[t.jsx("p",{className:s?"mt-2 text-[15px] font-semibold text-ink":"mt-2 px-1 text-[12.5px] font-bold uppercase tracking-[0.12em] text-ink-subtle",children:r("Make your own source")}),t.jsxs("div",{className:s?"ebook-source-card":`transition-all ${a?"ring-edge":"hover:ring-edge"} ${He}`,children:[t.jsxs("button",{type:"button","aria-expanded":a,onClick:()=>n(p=>!p),className:s?"flex w-full items-center gap-3 py-4 text-start":"flex w-full items-center gap-4 px-5 py-4 text-start active:scale-[0.99]",children:[t.jsx("span",{className:s?"ebook-source-icon":"grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-canvas text-ink-muted ring-1 ring-edge-soft",children:t.jsx(be,{size:20})}),t.jsxs("span",{className:"flex min-w-0 flex-1 flex-col gap-0.5",children:[t.jsx("span",{className:s?"text-[15px] font-semibold text-ink":"text-[16px] font-semibold text-ink",children:r("Build a source plugin")}),t.jsx("span",{className:s?"text-[13px] leading-relaxed text-ink-muted":"truncate text-[13px] text-ink-muted",children:r(s?"Build a source for a library you are authorized to access.":"Write a scraper for any site, host it, and install it like any other plugin")})]}),t.jsx(ae,{size:20,className:`shrink-0 text-ink-subtle transition-transform ${a?"rotate-180":""}`})]}),a&&t.jsxs("div",{className:s?"flex flex-col gap-6 border-t border-edge-soft py-4":"flex flex-col gap-6 border-t border-edge-soft p-5",children:[t.jsxs("div",{className:"flex flex-col gap-4",children:[t.jsx(z,{ebook:s,n:1,title:r("Write one JavaScript file"),body:r("Implement the {provider} object: popular, search, detail, chapters, {contentMethod}, and optional tags. Nothing else.",{provider:s?"EBookProvider":"MangaProvider",contentMethod:s?"content":"pageUrls"})}),t.jsx(z,{ebook:s,n:2,title:r("Use the harbor bridge"),body:r(s?"Reach HTTP sources with harbor.http(url, opts), binary gRPC sources with harbor.grpc(url, protobufBytes, opts), and parse HTML with harbor.parseHtml(html). There is no fetch, DOM, or storage in the sandbox.":"Reach the network with harbor.http(url, opts) and parse HTML with harbor.parseHtml(html). There is no fetch, DOM, or storage in the sandbox.")}),t.jsx(z,{ebook:s,n:3,title:r("Host it with a repo.json"),body:r("Put your plugin file and a repo.json manifest on any static HTTPS host: GitHub Pages, a raw gist, an object store, your own server.")}),t.jsx(z,{ebook:s,n:4,title:r("Install it in Extensions"),body:r("Paste your repo.json URL into Extensions above, then install. That is how you bring any site's sources back.")})]}),t.jsxs("div",{className:"flex flex-col gap-2.5",children:[t.jsxs("div",{className:"flex items-center justify-between gap-3",children:[t.jsxs("span",{className:"inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-muted",children:[t.jsx(Y,{size:15})," example.plugin.js"]}),t.jsxs("button",{type:"button",onClick:()=>w("plugin",u),className:s?"ebook-source-button":"inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[12.5px] font-medium text-ink-subtle transition-colors hover:text-ink",children:[i==="plugin"?t.jsx(K,{size:14,strokeWidth:2.6,className:s?"text-ink":"text-accent"}):t.jsx(V,{size:13}),r(i==="plugin"?"Copied":"Copy")]})]}),t.jsx(ee,{code:u,ebook:s})]}),t.jsxs("div",{className:"flex flex-col gap-2.5",children:[t.jsxs("div",{className:"flex items-center justify-between gap-3",children:[t.jsxs("span",{className:"inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-muted",children:[t.jsx(Y,{size:15})," repo.json"]}),t.jsxs("button",{type:"button",onClick:()=>w("repo",m),className:s?"ebook-source-button":"inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[12.5px] font-medium text-ink-subtle transition-colors hover:text-ink",children:[i==="repo"?t.jsx(K,{size:14,strokeWidth:2.6,className:s?"text-ink":"text-accent"}):t.jsx(V,{size:13}),r(i==="repo"?"Copied":"Copy")]})]}),t.jsx(ee,{code:m,ebook:s}),s&&t.jsx("p",{className:"text-[12px] leading-relaxed text-ink-subtle",children:r("repo.json identifies and versions the plugin. Filtering, title cleanup, volumes, chapters, dates, and views are returned by example.plugin.js.")})]}),t.jsxs("div",{className:"flex flex-wrap gap-2.5",children:[t.jsxs("button",{type:"button",onClick:()=>$(`harbor-${e}-plugin-api.md`,d,"text/markdown"),className:s?"ebook-source-button ebook-source-button-primary":"inline-flex h-11 items-center gap-2 rounded-xl bg-accent px-5 text-[14px] font-semibold text-canvas transition-all hover:opacity-90 active:scale-95",children:[t.jsx(D,{size:17,strokeWidth:2.2}),r("Download full API reference")]}),t.jsxs("button",{type:"button",onClick:()=>$("example.plugin.js",u,"text/javascript"),className:s?"ebook-source-button":"inline-flex h-11 items-center gap-2 rounded-xl bg-raised px-5 text-[14px] font-semibold text-ink-muted ring-1 ring-edge-soft transition-all hover:text-ink active:scale-95",children:[t.jsx(D,{size:16}),"example.plugin.js"]}),t.jsxs("button",{type:"button",onClick:()=>$("repo.json",m,"application/json"),className:s?"ebook-source-button":"inline-flex h-11 items-center gap-2 rounded-xl bg-raised px-5 text-[14px] font-semibold text-ink-muted ring-1 ring-edge-soft transition-all hover:text-ink active:scale-95",children:[t.jsx(D,{size:16}),"repo.json"]})]}),t.jsx("p",{className:"text-[12.5px] leading-relaxed text-ink-subtle",children:r("Plugins run sandboxed in an isolated worker with no access to your files, accounts, or the rest of Harbor. What a plugin scrapes is between you and the site it targets. Only install plugins from repositories you trust.")})]})]})]})}const ct={komga:"http://192.168.1.20:25600",kavita:"http://192.168.1.20:5000",opds:"http://192.168.1.20:8080/opds"},dt={komga:"Your comics show up in Manga and your books in eBooks",kavita:"Your manga and comics show up in Manga and your books in eBooks",opds:"Any book or comic feed, from Calibre, Komga, Kavita and others"},te={komga:"You can make a key in Komga under your account, API Keys.",kavita:"Your key is in Kavita under Settings, API Key.",opds:""};function re(e,r){const a=!r||Te().some(s=>s.id===e.id),n=!r||Ne().some(s=>s.id===e.id),i=!a||!!Re(e),o=!n||Ce(e);return i&&o}function ut({kind:e,editId:r,inputClass:a=Oe,buttonClass:n=Ue,onDone:i}){const o=q(),[s]=c.useState(()=>r?xe(r):void 0),[u,m]=c.useState(s?.name??""),[d,w]=c.useState(s?.baseUrl??""),[p,x]=c.useState(s?.auth??(e==="opds"?"none":"key")),[S,b]=c.useState(s?.username??""),[j,k]=c.useState(""),[T,C]=c.useState(null),[f,h]=c.useState(null),E=!!s&&s.auth===p&&p!=="none",B=()=>({kind:e,name:u,address:d,auth:p,username:S,secret:j}),l=async v=>{if(!T){if(h(null),v&&s&&!j&&d.trim()===s.baseUrl&&p===s.auth&&(p!=="password"||S.trim()===s.username)){const N={...s,name:u.trim()||s.name};we(N,Se(s.id)),re(N,!0)?i():h({ok:!1,text:o("Could not save this server")});return}C(v?"save":"test");try{const N=await Me(B(),s?.id);v?re(Ae(N),!!s)?i():h({ok:!1,text:o("Could not save this server")}):h({ok:!0,text:o("Connected to {name}",{name:N.server.name})})}catch(N){h({ok:!1,text:o(Pe(je(N),e,p),qe(N,e))})}finally{C(null)}}},g=v=>N=>{v(N),h(null)},y=p==="password"?e==="opds"?"none":"key":"password";return t.jsxs("form",{className:"flex flex-col gap-2.5",onSubmit:v=>{v.preventDefault(),l(!0)},children:[t.jsx("input",{value:u,onChange:v=>m(v.target.value),placeholder:o("Name (optional)"),"aria-label":o("Name (optional)"),spellCheck:!1,className:a}),t.jsx("input",{value:d,onChange:v=>g(w)(v.target.value),placeholder:ct[e],"aria-label":o("Server address"),inputMode:"url",autoCapitalize:"off",autoCorrect:"off",spellCheck:!1,className:a}),p!=="none"&&t.jsxs("div",{className:"flex flex-col gap-2.5 rounded-xl border border-edge-soft bg-canvas/50 p-3",children:[t.jsxs("div",{className:"flex items-center gap-2 text-ink-muted",children:[t.jsx(ye,{size:14}),t.jsx("span",{className:"text-[12.5px] font-semibold",children:o(p==="key"?"API key":"Sign in")})]}),p==="password"&&t.jsx("input",{value:S,onChange:v=>g(b)(v.target.value),placeholder:o(e==="komga"?"Email":"Username"),"aria-label":o(e==="komga"?"Email":"Username"),autoCapitalize:"off",autoCorrect:"off",spellCheck:!1,className:a}),t.jsx("input",{value:j,onChange:v=>g(k)(v.target.value),placeholder:o(E?"Leave empty to keep the saved one":p==="key"?"API key":"Password"),"aria-label":o(p==="key"?"API key":"Password"),type:"password",autoComplete:"off",className:a}),p==="key"&&te[e]&&t.jsx("p",{className:"text-[12.5px] leading-relaxed text-ink-subtle",children:o(te[e])})]}),e!=="kavita"&&t.jsx("button",{type:"button",onClick:()=>{x(y),k(""),h(null)},className:"self-start text-[13px] font-medium text-ink-subtle transition-colors hover:text-ink",children:o(y==="none"?"This feed needs no sign-in":y==="key"?"Use an API key instead":"This server needs a username and password")}),f&&t.jsxs("p",{role:"status",className:`flex items-center gap-1.5 text-[13px] font-medium ${f.ok?"text-accent":"text-danger"}`,children:[f.ok?t.jsx(X,{size:15,className:"shrink-0"}):t.jsx(ve,{size:15,className:"shrink-0"}),f.text]}),t.jsxs("div",{className:"flex gap-2.5",children:[t.jsxs("button",{type:"button",onClick:()=>{l(!1)},disabled:T!==null,className:"flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-raised text-[14.5px] font-semibold text-ink-muted ring-1 ring-edge-soft transition-all hover:text-ink active:scale-[0.98] disabled:opacity-60 motion-reduce:active:scale-100",children:[T==="test"?t.jsx(Q,{size:16,className:"animate-spin motion-reduce:animate-none"}):t.jsx(X,{size:16}),o("Test connection")]}),t.jsxs("button",{type:"submit",disabled:T!==null,className:`flex-1 ${n}`,children:[T==="save"?t.jsx(Q,{size:17,className:"animate-spin motion-reduce:animate-none"}):s?t.jsx(ke,{size:17,strokeWidth:2.2}):t.jsx(G,{size:17,strokeWidth:2.4}),o(s?"Save":"Add server")]})]})]})}const pt=["komga","kavita","opds"];function kt({cardClass:e,rowClass:r,iconClass:a,plusClass:n,inputClass:i,buttonClass:o}){const s=q(),[u,m]=c.useState(null);return pt.map(d=>t.jsxs("div",{className:`transition-all ${u===d?"ring-edge":"hover:ring-edge"} ${e}`,children:[t.jsxs("button",{type:"button","aria-expanded":u===d,onClick:()=>m(w=>w===d?null:d),className:r,children:[t.jsx("span",{className:a,children:t.jsx(fe,{size:20,"aria-hidden":"true"})}),t.jsxs("span",{className:"flex min-w-0 flex-1 flex-col gap-0.5",children:[t.jsx("span",{className:"text-[16px] font-semibold text-ink",children:d==="opds"?s("OPDS feed"):Be[d]}),t.jsx("span",{className:"truncate text-[13px] text-ink-muted",children:s(dt[d])})]}),t.jsx("span",{className:n,children:t.jsx(G,{size:18,strokeWidth:2.4,className:`transition-transform ${u===d?"rotate-45":""}`})})]}),u===d&&t.jsx("div",{className:"harbor-rise border-t border-edge-soft p-5",children:t.jsx(ut,{kind:d,inputClass:i,buttonClass:o,onDone:()=>m(null)})})]},d))}export{He as C,Oe as I,ft as M,kt as O,vt as P,ut as a,Ue as b,We as c,Fe as d,bt as e,xt as r,yt as u};
