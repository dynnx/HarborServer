import{u as U,j as r,ea as ae,r as c,ex as X,jf as oe,R as se,Aa as ne,aG as ie,Ab as le,bf as ce,A1 as de,Ac as G,b4 as F,cT as J,iu as O}from"./hub-runtime-DvhwKE3j.js";import{p as ue,o as pe}from"./image-utils-D0cUioQq.js";const ge="rounded-2xl bg-elevated ring-1 ring-edge-soft shadow-[0_3px_16px_-8px_rgba(0,0,0,0.55)]",Le="h-12 w-full rounded-xl border border-edge bg-canvas px-4 text-[15px] text-ink outline-none transition-colors placeholder:text-ink-subtle focus:border-ink",ze="flex h-12 items-center justify-center gap-2 rounded-xl bg-accent text-[15px] font-semibold text-canvas transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-60",K="harbor.manga.hiddenRows",he=[{key:"anilist",label:"Your AniList"}];let w=me();const _=new Set;function me(){try{const e=localStorage.getItem(K);return e?new Set(JSON.parse(e)):new Set}catch{return new Set}}function Q(){try{localStorage.setItem(K,JSON.stringify([...w]))}catch{}}function Z(){for(const e of _)e()}function be(e){w.has(e)||(w=new Set(w),w.add(e),Q(),Z())}function fe(e){w.has(e)&&(w=new Set(w),w.delete(e),Q(),Z())}function ee(){const[,e]=c.useReducer(t=>t+1,0);return c.useEffect(()=>(_.add(e),()=>{_.delete(e)}),[]),w}function _e(){const e=ee(),t=U(),a=he.filter(o=>e.has(o.key));return a.length===0?null:r.jsxs("div",{className:"mt-6 flex flex-wrap items-center gap-2",children:[r.jsx("span",{className:"text-[12.5px] font-medium text-ink-subtle",children:t("Hidden sections")}),a.map(o=>r.jsxs("button",{type:"button",onClick:()=>fe(o.key),className:"inline-flex items-center gap-1.5 rounded-full border border-edge-soft bg-elevated/40 px-3 py-1 text-[12.5px] font-medium text-ink-muted transition-colors hover:bg-elevated/70 hover:text-ink active:scale-95 motion-reduce:active:scale-100",children:[r.jsx(ae,{size:13,strokeWidth:2.4}),t(o.label)]},o.key))]})}function xe(e){try{return localStorage.getItem(e)!=="0"}catch{return!0}}function ye({storageKey:e,title:t,leading:a,trailing:o,className:n,rootRef:i,hideKey:s,children:u}){const p=U(),[g,k]=c.useState(()=>xe(e)),v=ee(),m=()=>{k(T=>{const h=!T;try{localStorage.setItem(e,h?"1":"0")}catch{}return h})};return s&&v.has(s)?null:r.jsxs("section",{ref:i,className:`flex flex-col gap-3 ${n??""}`,children:[r.jsxs("div",{className:"group/section flex flex-wrap items-center gap-x-3 gap-y-2",children:[r.jsxs("button",{type:"button",onClick:m,"aria-expanded":g,className:"group flex items-center gap-2.5 text-start active:scale-[0.99] motion-reduce:active:scale-100",children:[r.jsx(X,{size:18,strokeWidth:2.4,className:`shrink-0 text-ink-subtle transition-transform duration-300 ease-out group-hover:text-ink-muted motion-reduce:transition-none ${g?"":"-rotate-90"}`}),a,r.jsx("h2",{className:"text-[18px] font-semibold tracking-tight text-ink",children:t})]}),o,s&&r.jsx("button",{type:"button",onClick:()=>be(s),"aria-label":p("Hide {title}",{title:t}),className:"ms-auto grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-subtle opacity-0 transition-[opacity,background-color,color] hover:bg-elevated/60 hover:text-ink focus-visible:opacity-100 group-hover/section:opacity-100 motion-reduce:transition-none",children:r.jsx(oe,{size:15,strokeWidth:2.2})})]}),r.jsx("div",{className:g?"":"hidden",children:r.jsx("div",{className:"flex flex-col gap-3 pt-0.5",children:u})})]})}function ve({items:e,onOpen:t,award:a=!1,art:o,scrollKey:n,min:i=144,alwaysActive:s=!1,releasePosters:u=!0}){return e&&e.length===0?null:r.jsx(se,{min:i,shape:"portrait",scrollKey:n,alwaysActive:s||e===null,children:e===null?Array.from({length:8}).map((p,g)=>r.jsxs("div",{className:"w-full animate-pulse motion-reduce:animate-none",children:[r.jsx("div",{className:"aspect-[2/3] w-full rounded-xl bg-elevated/60"}),r.jsx("div",{className:"mt-2 h-3.5 w-4/5 rounded bg-elevated/50"})]},g)):e.map(p=>r.jsx(we,{m:p,onOpen:t,award:a,art:o,releasePosters:u},p.id))})}const we=c.memo(function({m:t,onOpen:a,award:o,art:n,releasePosters:i,ring:s=!0}){const u=ne(t,{open:()=>a(t)});return r.jsxs("button",{ref:u.ref,type:"button",onClick:()=>a(t),className:"group flex w-full flex-col gap-2 text-start",children:[r.jsxs("div",{className:"relative w-full transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0.24,1)] group-hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0",children:[r.jsx(ie,{src:t.cover,seed:t.id,ratio:"portrait",lazy:i?"release":!0,className:`${s?"harbor-card-ring ":""}rounded-xl shadow-[0_2px_8px_-2px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.06)] transition-[box-shadow] duration-300 group-hover:shadow-[0_24px_48px_-14px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)]`}),o&&n&&r.jsx("img",{src:n,alt:"",draggable:!1,className:"pointer-events-none absolute start-1.5 top-1.5 h-8 w-8 object-contain drop-shadow-[0_3px_9px_rgba(0,0,0,0.6)]"})]}),r.jsx("p",{className:"line-clamp-2 text-[13px] font-medium leading-snug text-ink",children:t.title})]})});function $e({title:e,subtitle:t,art:a,award:o=!1,collapsibleKey:n,hideKey:i,scrollKey:s,items:u,load:p,loadStream:g,onOpen:k}){const[v,m]=c.useState(null),T=u??v,[h,I]=c.useState(!1),b=c.useRef(null);if(c.useEffect(()=>{const f=b.current;if(!f||h)return;if(typeof IntersectionObserver>"u"){I(!0);return}const x=new IntersectionObserver(M=>{M[0]?.isIntersecting&&I(!0)},{rootMargin:"1000px 0px"});x.observe(f);const N=window.setTimeout(()=>I(!0),8e3);return()=>{x.disconnect(),window.clearTimeout(N)}},[h]),c.useEffect(()=>{if(!h||u)return;let f=!1;return g?g(x=>{f||x.length===0||c.startTransition(()=>{m(N=>{const M=N??[],l=new Set(M.map(y=>y.id)),d=x.filter(y=>!l.has(y.id));return d.length?[...M,...d]:M})})}).catch(()=>{}).finally(()=>{f||m(x=>x??[])}):p&&p().then(x=>{f||c.startTransition(()=>m(x))}).catch(()=>{f||c.startTransition(()=>m([]))}),()=>{f=!0}},[h]),T&&T.length===0)return null;const C=a?r.jsx("img",{src:a,alt:"",draggable:!1,width:36,height:36,className:"h-9 w-9 shrink-0 object-contain drop-shadow-[0_3px_10px_rgba(0,0,0,0.5)]"}):o?r.jsx(le,{size:17,className:"shrink-0 text-accent",strokeWidth:2.2}):void 0,B=r.jsx(ve,{items:T,onOpen:k,award:o,art:a,scrollKey:s??`manga:${e}`});return n?r.jsx(ye,{storageKey:n,rootRef:b,hideKey:i,title:e,leading:C,trailing:t?r.jsx("span",{className:"text-[13px] text-ink-subtle",children:t}):void 0,children:B}):r.jsxs("section",{ref:b,className:"flex flex-col gap-3",children:[r.jsxs("div",{className:"flex items-center gap-3",children:[C,r.jsxs("div",{className:"flex items-baseline gap-2.5",children:[r.jsx("h2",{className:"text-[18px] font-semibold tracking-tight text-ink",children:e}),t&&r.jsx("span",{className:"text-[13px] text-ink-subtle",children:t})]})]}),B]})}const ke="harbor.ebook.reader.background.v1";function Se(e,t,a=ke){if(!t){e.removeItem(a);return}const o=e.getItem(a);e.removeItem(a);try{e.setItem(a,t)}catch(n){if(o!==null)try{e.setItem(a,o)}catch{}throw n}}const Te="harbor-reader-backgrounds",R="backgrounds",je=".authority";function te(e){return e+je}let A=null;function q(){return typeof indexedDB<"u"}function W(){return A||(A=new Promise((e,t)=>{const a=indexedDB.open(Te,1);a.onupgradeneeded=()=>{const o=a.result;o.objectStoreNames.contains(R)||o.createObjectStore(R)},a.onsuccess=()=>e(a.result),a.onerror=()=>t(a.error??new Error("Could not open reader storage.")),a.onblocked=()=>t(new Error("Reader storage is blocked by another window."))}),A.catch(()=>{A=null})),A}async function Re(e){const t=await W();return new Promise((a,o)=>{const n=t.transaction(R,"readonly"),i=n.objectStore(R).get(e);i.onsuccess=()=>a(typeof i.result=="string"?i.result:null),i.onerror=()=>o(i.error??new Error("Could not read reader storage.")),n.onabort=()=>o(n.error??new Error("Could not read reader storage."))})}async function $(e,t){const a=await W();return new Promise((o,n)=>{const i=a.transaction(R,"readwrite");i.objectStore(R).put(t,e),i.oncomplete=()=>o(),i.onerror=()=>n(i.error??new Error("Could not save reader storage.")),i.onabort=()=>n(i.error??new Error("Could not save reader storage."))})}async function re(e){const t=await W();return new Promise((a,o)=>{const n=t.transaction(R,"readwrite");n.objectStore(R).delete(e),n.oncomplete=()=>a(),n.onerror=()=>o(n.error??new Error("Could not clear reader storage.")),n.onabort=()=>o(n.error??new Error("Could not clear reader storage."))})}function Ie(e){try{const t=localStorage.getItem(te(e));return t==="local"||t==="deleted"?t:null}catch{return null}}function j(e,t){try{const a=te(e);t?localStorage.setItem(a,t):localStorage.removeItem(a)}catch{}}function P(e){try{return localStorage.removeItem(e),!0}catch{return!1}}function D(e){try{const t=localStorage.getItem(e);return t?.startsWith("data:image/")?t:null}catch{return null}}async function Be(e){const t=Ie(e);if(t==="deleted"){const a=P(e);if(q())try{await re(e)}catch{return null}return a&&j(e,null),null}if(t==="local"){const a=D(e);if(a){if(q())try{await $(e,a),j(e,null),P(e)}catch{}return a}j(e,null)}if(q())try{const a=await Re(e);if(a)return a;const o=D(e);if(o){try{await $(e,o)}catch{return o}return P(e),j(e,null),o}return null}catch{}return D(e)}async function Ne(e,t){if(q())try{await $(e,t),j(e,null),P(e);return}catch{}Se(localStorage,t,e),j(e,"local")}async function Me(e){j(e,"deleted");const t=P(e);q()&&await re(e),t&&j(e,null)}const E={zoom:1,x:50,y:50};function We(e,t){return{backgroundImage:`url(${JSON.stringify(e)})`,backgroundSize:"cover",backgroundPosition:"center",transform:`translate(${(t.x-50)*(t.zoom-1)}%, ${(t.y-50)*(t.zoom-1)}%) scale(${t.zoom})`,transformOrigin:"center"}}function S(e,t,a){return Math.min(a,Math.max(t,e))}function L(e,t){const a=typeof e=="number"?e:Number(e);return Number.isFinite(a)?a:t}function Ee(e){try{const t=localStorage.getItem(e);if(!t)return E;const a=JSON.parse(t);return{zoom:S(L(a?.zoom,E.zoom),1,2.5),x:S(L(a?.x,E.x),0,100),y:S(L(a?.y,E.y),0,100)}}catch{return E}}function Ge({imageKey:e,transformKey:t,idPrefix:a}){const o=U(),n=ce(),[i,s]=c.useState(null),[u,p]=c.useState(()=>Ee(t)),[g,k]=c.useState(!1),[v,m]=c.useState(null),T=c.useRef(null),h=c.useRef(!1),I=c.useRef(0);c.useEffect(()=>{const l=++I.current;let d=!0;return Be(e).then(y=>{d&&I.current===l&&s(y)}),()=>{d=!1}},[e]);const b=l=>{p(d=>{const y={...d,...typeof l=="function"?l(d):l};try{localStorage.setItem(t,JSON.stringify(y))}catch{}return y})},C=()=>{p(E);try{localStorage.removeItem(t)}catch{}},B=async l=>{I.current++;try{l?await Ne(e,l):await Me(e),l||C(),s(l),m(null)}catch{m(o("Couldn't save that background. Reader background storage is full. Try a smaller image or clear cached data."))}},f=()=>{h.current||T.current?.click()},x=async l=>{if(!(!l||h.current)){h.current=!0,k(!0),m(null);try{const d=await ue(l);if(!d?.startsWith("data:image/"))throw new Error("Invalid image");const y=new Image;y.src=d,await y.decode(),await B(await pe(d))}catch{m(o("Couldn't read that image. Try a different file."))}finally{h.current=!1,k(!1)}}},N=()=>[{id:`${a}-background-change`,label:o("Change background"),disabled:h.current,run:f},...i?[{id:`${a}-background-resize`,label:o("Resize & move"),children:[{id:`${a}-background-zoom-in`,label:o("Zoom in"),group:"zoom",dismiss:"keep-open",repeatable:!0,run:()=>b(l=>({zoom:S(l.zoom+.1,1,2.5)}))},{id:`${a}-background-zoom-out`,label:o("Zoom out"),group:"zoom",dismiss:"keep-open",repeatable:!0,run:()=>b(l=>({zoom:S(l.zoom-.1,1,2.5)}))},{id:`${a}-background-move-left`,label:o("Move left"),group:"move",dismiss:"keep-open",repeatable:!0,run:()=>b(l=>({zoom:Math.max(l.zoom,1.1),x:S(l.x-20,0,100)}))},{id:`${a}-background-move-right`,label:o("Move right"),group:"move",dismiss:"keep-open",repeatable:!0,run:()=>b(l=>({zoom:Math.max(l.zoom,1.1),x:S(l.x+20,0,100)}))},{id:`${a}-background-move-up`,label:o("Move up"),group:"move",dismiss:"keep-open",repeatable:!0,run:()=>b(l=>({y:S(l.y-5,0,100)}))},{id:`${a}-background-move-down`,label:o("Move down"),group:"move",dismiss:"keep-open",repeatable:!0,run:()=>b(l=>({y:S(l.y+5,0,100)}))},{id:`${a}-background-reset-resize`,label:o("Reset size & position"),group:"reset",dismiss:"keep-open",repeatable:!0,run:C}]},{id:`${a}-background-reset`,label:o("Reset background"),disabled:h.current,run:()=>B(null)}]:[]];return{image:i,transform:u,updateTransform:b,actions:N,onContextMenu:l=>{const d=l.target;!(d instanceof Element)||d.closest("article, button, input, select, textarea, a, img, [data-reader-panel]")||n.open(l,{kind:"actions",id:`${a}-reader-background`,label:o("Background"),actions:N})},input:r.jsx("input",{ref:T,type:"file",accept:"image/*",className:"hidden",onChange:l=>{const d=l.currentTarget.files?.[0];l.currentTarget.value="",x(d)}}),error:v?r.jsx("p",{role:"alert",className:"text-sm text-red-400",children:v}):null,controls:r.jsxs("div",{className:"flex flex-wrap gap-2",children:[r.jsx("button",{type:"button",disabled:g,onClick:f,className:"rounded-xl border border-current/20 px-3 py-2 text-sm disabled:opacity-50",children:o(g?"Compressing…":"Change background")}),i&&r.jsx("button",{type:"button",disabled:g,onClick:()=>{B(null)},className:"rounded-xl border border-current/20 px-3 py-2 text-sm disabled:opacity-50",children:o("Reset background")})]})}}const Y=String.raw`// Harbor manga source plugin, minimal annotated example.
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
`,Ce=`{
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
`,Ae=`{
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
`,qe=String.raw`# Harbor manga source plugin API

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
`;function z(e,t,a){try{const o=new Blob([t],{type:a}),n=URL.createObjectURL(o),i=document.createElement("a");i.href=n,i.download=e,document.body.appendChild(i),i.click(),i.remove(),window.setTimeout(()=>URL.revokeObjectURL(n),1e3)}catch{navigator.clipboard?.writeText(t)}}function H({n:e,title:t,body:a,ebook:o=!1}){return r.jsxs("div",{className:"flex gap-3.5",children:[r.jsx("span",{className:o?"grid h-7 w-7 shrink-0 place-items-center text-[13px] font-semibold text-ink-subtle":"grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent/15 text-[13px] font-bold text-accent",children:e}),r.jsxs("div",{className:"flex min-w-0 flex-col gap-0.5",children:[r.jsx("span",{className:o?"text-[15px] font-semibold text-ink":"text-[14.5px] font-semibold text-ink",children:t}),r.jsx("span",{className:"text-[13.5px] leading-relaxed text-ink-muted",children:a})]})]})}function V({code:e,ebook:t=!1}){return r.jsx("div",{className:t?"max-h-80 overflow-auto rounded-lg border border-edge-soft bg-canvas p-4":"max-h-80 overflow-auto rounded-xl bg-canvas p-4 ring-1 ring-edge-soft",children:r.jsx("pre",{className:"whitespace-pre text-[11.5px] leading-relaxed text-ink-muted",children:r.jsx("code",{children:e})})})}function Pe(e){return e.replaceAll("MangaProvider","EBookProvider").replaceAll("MangaSummary","EBookSummary").replaceAll("MangaChapter","EBookChapter").replaceAll("MangaTag","EBookTag").replaceAll("MANGA_PAGE","EBOOK_PAGE").replaceAll("manga","ebook").replaceAll("Manga","eBook")}function He(e){const t=Pe(e).replace("Harbor ebook source plugin","Harbor eBook source plugin").replace("Covers and page images MUST be absolute http(s) or Harbor drops them.","Covers MUST be absolute http(s) or Harbor drops them.").replace(`async function getDoc(path) {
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
          views: a.querySelector(".views")?.text().replace(/\\s*views?$/i, "").trim() || undefined,`),a=t.indexOf("  async pageUrls(chapterId) {"),o=t.indexOf(`

  // Optional.`,a);if(a<0||o<0)return t;const n=`${t.slice(0,a)}  async content(chapterId) {
    const doc = await getDoc("/" + chapterId);
    // Select only real chapter blocks. querySelectorAll keeps DOM/source order;
    // never sort, reverse, or deduplicate prose (including Arabic/RTL text).
    const blocks = doc.querySelectorAll(
      ".chapter-content > p, .chapter-content > blockquote",
    );
    return blocks.map((node) => node.text().trim()).filter(Boolean).join("\\n\\n");
  },${t.slice(o)}`,i=n.indexOf("  // Optional."),s=n.indexOf(`
  },
};`,i);return i<0||s<0?n:`${n.slice(0,i)}  // Optional native filters. Declare only IDs the source implements.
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
  },${n.slice(s+5)}`}const Ue=String.raw`# Harbor eBook source plugin API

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
compatibility.`;function Fe({kind:e="manga"}){const t=U(),[a,o]=c.useState(!1),[n,i]=c.useState(""),s=e==="ebook",u=s?He(Y):Y,p=s?Ae:Ce,g=s?Ue:qe,k=(v,m)=>{navigator.clipboard?.writeText(m),i(v),window.setTimeout(()=>i(""),1600)};return r.jsxs("div",{className:"flex flex-col gap-3",children:[r.jsx("p",{className:s?"mt-2 text-[15px] font-semibold text-ink":"mt-2 px-1 text-[12.5px] font-bold uppercase tracking-[0.12em] text-ink-subtle",children:t("Make your own source")}),r.jsxs("div",{className:s?"ebook-source-card":`transition-all ${a?"ring-edge":"hover:ring-edge"} ${ge}`,children:[r.jsxs("button",{type:"button","aria-expanded":a,onClick:()=>o(v=>!v),className:s?"flex w-full items-center gap-3 py-4 text-start":"flex w-full items-center gap-4 px-5 py-4 text-start active:scale-[0.99]",children:[r.jsx("span",{className:s?"ebook-source-icon":"grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-canvas text-ink-muted ring-1 ring-edge-soft",children:r.jsx(de,{size:20})}),r.jsxs("span",{className:"flex min-w-0 flex-1 flex-col gap-0.5",children:[r.jsx("span",{className:s?"text-[15px] font-semibold text-ink":"text-[16px] font-semibold text-ink",children:t("Build a source plugin")}),r.jsx("span",{className:s?"text-[13px] leading-relaxed text-ink-muted":"truncate text-[13px] text-ink-muted",children:t(s?"Build a source for a library you are authorized to access.":"Write a scraper for any site, host it, and install it like any other plugin")})]}),r.jsx(X,{size:20,className:`shrink-0 text-ink-subtle transition-transform ${a?"rotate-180":""}`})]}),a&&r.jsxs("div",{className:s?"flex flex-col gap-6 border-t border-edge-soft py-4":"flex flex-col gap-6 border-t border-edge-soft p-5",children:[r.jsxs("div",{className:"flex flex-col gap-4",children:[r.jsx(H,{ebook:s,n:1,title:t("Write one JavaScript file"),body:t("Implement the {provider} object: popular, search, detail, chapters, {contentMethod}, and optional tags. Nothing else.",{provider:s?"EBookProvider":"MangaProvider",contentMethod:s?"content":"pageUrls"})}),r.jsx(H,{ebook:s,n:2,title:t("Use the harbor bridge"),body:t(s?"Reach HTTP sources with harbor.http(url, opts), binary gRPC sources with harbor.grpc(url, protobufBytes, opts), and parse HTML with harbor.parseHtml(html). There is no fetch, DOM, or storage in the sandbox.":"Reach the network with harbor.http(url, opts) and parse HTML with harbor.parseHtml(html). There is no fetch, DOM, or storage in the sandbox.")}),r.jsx(H,{ebook:s,n:3,title:t("Host it with a repo.json"),body:t("Put your plugin file and a repo.json manifest on any static HTTPS host: GitHub Pages, a raw gist, an object store, your own server.")}),r.jsx(H,{ebook:s,n:4,title:t("Install it in Extensions"),body:t("Paste your repo.json URL into Extensions above, then install. That is how you bring any site's sources back.")})]}),r.jsxs("div",{className:"flex flex-col gap-2.5",children:[r.jsxs("div",{className:"flex items-center justify-between gap-3",children:[r.jsxs("span",{className:"inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-muted",children:[r.jsx(G,{size:15})," example.plugin.js"]}),r.jsxs("button",{type:"button",onClick:()=>k("plugin",u),className:s?"ebook-source-button":"inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[12.5px] font-medium text-ink-subtle transition-colors hover:text-ink",children:[n==="plugin"?r.jsx(F,{size:14,strokeWidth:2.6,className:s?"text-ink":"text-accent"}):r.jsx(J,{size:13}),t(n==="plugin"?"Copied":"Copy")]})]}),r.jsx(V,{code:u,ebook:s})]}),r.jsxs("div",{className:"flex flex-col gap-2.5",children:[r.jsxs("div",{className:"flex items-center justify-between gap-3",children:[r.jsxs("span",{className:"inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-muted",children:[r.jsx(G,{size:15})," repo.json"]}),r.jsxs("button",{type:"button",onClick:()=>k("repo",p),className:s?"ebook-source-button":"inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[12.5px] font-medium text-ink-subtle transition-colors hover:text-ink",children:[n==="repo"?r.jsx(F,{size:14,strokeWidth:2.6,className:s?"text-ink":"text-accent"}):r.jsx(J,{size:13}),t(n==="repo"?"Copied":"Copy")]})]}),r.jsx(V,{code:p,ebook:s}),s&&r.jsx("p",{className:"text-[12px] leading-relaxed text-ink-subtle",children:t("repo.json identifies and versions the plugin. Filtering, title cleanup, volumes, chapters, dates, and views are returned by example.plugin.js.")})]}),r.jsxs("div",{className:"flex flex-wrap gap-2.5",children:[r.jsxs("button",{type:"button",onClick:()=>z(`harbor-${e}-plugin-api.md`,g,"text/markdown"),className:s?"ebook-source-button ebook-source-button-primary":"inline-flex h-11 items-center gap-2 rounded-xl bg-accent px-5 text-[14px] font-semibold text-canvas transition-all hover:opacity-90 active:scale-95",children:[r.jsx(O,{size:17,strokeWidth:2.2}),t("Download full API reference")]}),r.jsxs("button",{type:"button",onClick:()=>z("example.plugin.js",u,"text/javascript"),className:s?"ebook-source-button":"inline-flex h-11 items-center gap-2 rounded-xl bg-raised px-5 text-[14px] font-semibold text-ink-muted ring-1 ring-edge-soft transition-all hover:text-ink active:scale-95",children:[r.jsx(O,{size:16}),"example.plugin.js"]}),r.jsxs("button",{type:"button",onClick:()=>z("repo.json",p,"application/json"),className:s?"ebook-source-button":"inline-flex h-11 items-center gap-2 rounded-xl bg-raised px-5 text-[14px] font-semibold text-ink-muted ring-1 ring-edge-soft transition-all hover:text-ink active:scale-95",children:[r.jsx(O,{size:16}),"repo.json"]})]}),r.jsx("p",{className:"text-[12.5px] leading-relaxed text-ink-subtle",children:t("Plugins run sandboxed in an isolated worker with no access to your files, accounts, or the rest of Harbor. What a plugin scrapes is between you and the site it targets. Only install plugins from repositories you trust.")})]})]})]})}export{ge as C,Le as I,$e as M,Fe as P,ze as a,ye as b,ve as c,_e as d,We as r,Ge as u};
