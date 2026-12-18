import{u as A,j as e,ep as K,r as u,eN as oe,kg as fe,R as xe,G7 as ye,aI as ve,G8 as we,N as ne,G9 as ie,Ga as ke,EB as je,X as Se,sJ as Ne,i6 as Te,Gb as V,b6 as X,d8 as Q,jg as _,hC as Re,hS as Ce,t1 as Ie,oD as Z,Gc as Be,cA as ee,zF as Me,cs as Ee,i1 as Pe,i2 as Ae,p1 as qe,ie as He,hY as ze,ic as Oe}from"./hub-runtime-BQc3MsRI.js";import{p as Ue,o as De}from"./image-utils-D0cUioQq.js";import{C as Le,I as _e,P as $e}from"./shared-DZle8MdA.js";import{O as We,t as Fe,s as Ge,p as Je,a as Ke}from"./connect-alqxkK9W.js";const le="harbor.manga.hiddenRows",Ye=[{key:"anilist",label:"Your AniList"}];let R=Ve();const G=new Set;function Ve(){try{const t=localStorage.getItem(le);return t?new Set(JSON.parse(t)):new Set}catch{return new Set}}function ce(){try{localStorage.setItem(le,JSON.stringify([...R]))}catch{}}function de(){for(const t of G)t()}function Xe(t){R.has(t)||(R=new Set(R),R.add(t),ce(),de())}function Qe(t){R.has(t)&&(R=new Set(R),R.delete(t),ce(),de())}function ue(){const[,t]=u.useReducer(r=>r+1,0);return u.useEffect(()=>(G.add(t),()=>{G.delete(t)}),[]),R}function It(){const t=ue(),r=A(),a=Ye.filter(o=>t.has(o.key));return a.length===0?null:e.jsxs("div",{className:"mt-6 flex flex-wrap items-center gap-2",children:[e.jsx("span",{className:"text-[12.5px] font-medium text-ink-subtle",children:r("Hidden sections")}),a.map(o=>e.jsxs("button",{type:"button",onClick:()=>Qe(o.key),className:"inline-flex items-center gap-1.5 rounded-full border border-edge-soft bg-elevated/40 px-3 py-1 text-[12.5px] font-medium text-ink-muted transition-colors hover:bg-elevated/70 hover:text-ink active:scale-95 motion-reduce:active:scale-100",children:[e.jsx(K,{size:13,strokeWidth:2.4}),r(o.label)]},o.key))]})}function Ze(t){try{return localStorage.getItem(t)!=="0"}catch{return!0}}function et({storageKey:t,title:r,leading:a,trailing:o,className:i,rootRef:n,hideKey:s,children:l}){const m=A(),[c,g]=u.useState(()=>Ze(t)),p=ue(),f=()=>{g(j=>{const x=!j;try{localStorage.setItem(t,x?"1":"0")}catch{}return x})};return s&&p.has(s)?null:e.jsxs("section",{ref:n,className:`flex flex-col gap-3 ${i??""}`,children:[e.jsxs("div",{className:"group/section flex flex-wrap items-center gap-x-3 gap-y-2",children:[e.jsxs("button",{type:"button",onClick:f,"aria-expanded":c,className:"group flex items-center gap-2.5 text-start active:scale-[0.99] motion-reduce:active:scale-100",children:[e.jsx(oe,{size:18,strokeWidth:2.4,className:`shrink-0 text-ink-subtle transition-transform duration-300 ease-out group-hover:text-ink-muted motion-reduce:transition-none ${c?"":"-rotate-90"}`}),a,e.jsx("h2",{className:"text-[18px] font-semibold tracking-tight text-ink",children:r})]}),o,s&&e.jsx("button",{type:"button",onClick:()=>Xe(s),"aria-label":m("Hide {title}",{title:r}),className:"ms-auto grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-subtle opacity-0 transition-[opacity,background-color,color] hover:bg-elevated/60 hover:text-ink focus-visible:opacity-100 group-hover/section:opacity-100 motion-reduce:transition-none",children:e.jsx(fe,{size:15,strokeWidth:2.2})})]}),e.jsx("div",{className:c?"":"hidden",children:e.jsx("div",{className:"flex flex-col gap-3 pt-0.5",children:l})})]})}function tt({items:t,onOpen:r,award:a=!1,art:o,scrollKey:i,min:n=144,alwaysActive:s=!1,releasePosters:l=!0}){return t&&t.length===0?null:e.jsx(xe,{min:n,shape:"portrait",scrollKey:i,alwaysActive:s||t===null,children:t===null?Array.from({length:8}).map((m,c)=>e.jsxs("div",{className:"w-full animate-pulse motion-reduce:animate-none",children:[e.jsx("div",{className:"aspect-[2/3] w-full rounded-xl bg-elevated/60"}),e.jsx("div",{className:"mt-2 h-3.5 w-4/5 rounded bg-elevated/50"})]},c)):t.map(m=>e.jsx(rt,{m,onOpen:r,award:a,art:o,releasePosters:l},m.id))})}const rt=u.memo(function({m:r,onOpen:a,award:o,art:i,releasePosters:n,ring:s=!0}){const l=ye(r,{open:()=>a(r)});return e.jsxs("button",{ref:l.ref,type:"button",onClick:()=>a(r),className:"group flex w-full flex-col gap-2 text-start",children:[e.jsxs("div",{className:"relative w-full transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0.24,1)] group-hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0",children:[e.jsx(ve,{src:r.cover,seed:r.id,ratio:"portrait",lazy:n?"release":!0,className:`${s?"harbor-card-ring ":""}rounded-xl shadow-[0_2px_8px_-2px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.06)] transition-[box-shadow] duration-300 group-hover:shadow-[0_24px_48px_-14px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)]`}),o&&i&&e.jsx("img",{src:i,alt:"",draggable:!1,className:"pointer-events-none absolute start-1.5 top-1.5 h-8 w-8 object-contain drop-shadow-[0_3px_9px_rgba(0,0,0,0.6)]"})]}),e.jsx("p",{className:"line-clamp-2 text-[13px] font-medium leading-snug text-ink",children:r.title})]})});function Bt({title:t,subtitle:r,art:a,award:o=!1,collapsibleKey:i,hideKey:n,scrollKey:s,items:l,load:m,loadStream:c,onOpen:g}){const[p,f]=u.useState(null),j=l??p,[x,S]=u.useState(!1),k=u.useRef(null);if(u.useEffect(()=>{const y=k.current;if(!y||x)return;if(typeof IntersectionObserver>"u"){S(!0);return}const b=new IntersectionObserver(M=>{M[0]?.isIntersecting&&S(!0)},{rootMargin:"1000px 0px"});b.observe(y);const B=window.setTimeout(()=>S(!0),8e3);return()=>{b.disconnect(),window.clearTimeout(B)}},[x]),u.useEffect(()=>{if(!x||l)return;let y=!1;return c?c(b=>{y||b.length===0||u.startTransition(()=>{f(B=>{const M=B??[],d=new Set(M.map(v=>v.id)),h=b.filter(v=>!d.has(v.id));return h.length?[...M,...h]:M})})}).catch(()=>{}).finally(()=>{y||f(b=>b??[])}):m&&m().then(b=>{y||u.startTransition(()=>f(b))}).catch(()=>{y||u.startTransition(()=>f([]))}),()=>{y=!0}},[x]),j&&j.length===0)return null;const N=a?e.jsx("img",{src:a,alt:"",draggable:!1,width:36,height:36,className:"h-9 w-9 shrink-0 object-contain drop-shadow-[0_3px_10px_rgba(0,0,0,0.5)]"}):o?e.jsx(we,{size:17,className:"shrink-0 text-accent",strokeWidth:2.2}):void 0,C=e.jsx(tt,{items:j,onOpen:g,award:o,art:a,scrollKey:s??`manga:${t}`});return i?e.jsx(et,{storageKey:i,rootRef:k,hideKey:n,title:t,leading:N,trailing:r?e.jsx("span",{className:"text-[13px] text-ink-subtle",children:r}):void 0,children:C}):e.jsxs("section",{ref:k,className:"flex flex-col gap-3",children:[e.jsxs("div",{className:"flex items-center gap-3",children:[N,e.jsxs("div",{className:"flex items-baseline gap-2.5",children:[e.jsx("h2",{className:"text-[18px] font-semibold tracking-tight text-ink",children:t}),r&&e.jsx("span",{className:"text-[13px] text-ink-subtle",children:r})]})]}),C]})}const D=18;function L({label:t,icon:r,onClick:a,active:o=!1,disabled:i=!1,shortcut:n,pressed:s,buttonRef:l,anchor:m=!1}){return e.jsx(ie,{label:t,side:"bottom",shortcut:n,children:e.jsx("button",{ref:l,type:"button","data-tv-nav-cell":!0,"data-studio-reader-anchor":m||void 0,"aria-label":t,"aria-pressed":s,disabled:i,onMouseDown:c=>c.preventDefault(),onClick:c=>{c.stopPropagation(),a()},className:`grid h-9 w-9 place-items-center rounded-full transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-95 disabled:pointer-events-none disabled:opacity-35 ${o?"bg-white/15 text-white":"text-white/80 hover:bg-white/10 hover:text-white"}`,children:r})})}function Mt({visible:t,title:r,subtitle:a,backLabel:o,onBack:i,actions:n,center:s}){return e.jsxs("header",{"data-tauri-drag-region":!0,"data-tv-nav-zone":"reader-top","data-hidden":t?void 0:"","aria-hidden":t?void 0:!0,inert:t?void 0:!0,onClick:l=>l.stopPropagation(),className:"studio-reader-chrome absolute inset-x-0 top-0 z-30 flex h-[calc(var(--studio-bar-h,44px)+48px)] items-start gap-2 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.72),rgba(0,0,0,0.38)_55%,transparent)] px-3 pt-[var(--studio-bar-h,44px)] text-white",children:[e.jsxs("div",{className:"flex min-w-0 flex-1 items-center gap-1.5",children:[e.jsx(L,{label:o,icon:e.jsx(ne,{size:D}),onClick:i}),s??e.jsxs("div",{className:"min-w-0","data-tauri-drag-region":!0,children:[e.jsx("div",{className:"truncate text-[13px] font-medium text-white/75","data-tauri-drag-region":!0,children:r}),a&&e.jsx("div",{className:"truncate text-[11px] text-white/45","data-tauri-drag-region":!0,children:a})]})]}),e.jsx("div",{className:"flex shrink-0 items-center gap-1",children:n})]})}function at({value:t,max:r,onChange:a,label:o,dir:i,disabled:n=!1,step:s=1,min:l=0,onCommit:m}){const c=Math.max(0,r-l),g=c>0?(Math.min(r,Math.max(l,t))-l)/c*100:0;return e.jsx("input",{type:"range",dir:i,"aria-label":o,className:"studio-reader-range",min:l,max:Math.max(l,r),step:s,value:Math.min(r,Math.max(l,t)),disabled:n||c<=0,style:{"--fill":`${g}%`},onChange:p=>a(Number(p.currentTarget.value)),onPointerUp:p=>m?.(Number(p.currentTarget.value)),onKeyUp:p=>m?.(Number(p.currentTarget.value)),onClick:p=>p.stopPropagation()})}function Et({visible:t,onPrev:r,onNext:a,prevDisabled:o,nextDisabled:i,prevLabel:n,nextLabel:s,slider:l,label:m,start:c,end:g,panelOpen:p=!1}){return e.jsx("footer",{"data-tv-nav-zone":"reader-bottom","data-hidden":t?void 0:"","aria-hidden":t?void 0:!0,inert:t?void 0:!0,onClick:f=>f.stopPropagation(),className:"studio-reader-chrome absolute inset-x-0 bottom-0 z-30 bg-[linear-gradient(to_top,rgba(0,0,0,0.78),rgba(0,0,0,0.4)_60%,transparent)] px-3 pt-8 text-white",style:{paddingBottom:"calc(0.625rem + var(--harbor-music-dock, 0px))"},children:e.jsxs("div",{className:`flex items-center gap-2 ${p?"min-[900px]:pe-[380px]":""}`,children:[e.jsx(L,{label:n,icon:e.jsx(ke,{size:D}),onClick:r,disabled:o}),c,e.jsxs("div",{className:"flex min-w-0 flex-1 flex-col items-stretch px-1",children:[l,e.jsx("div",{className:"mt-0.5 text-center text-[11px] tabular-nums text-white/60",children:m})]}),g,e.jsx(L,{label:s,icon:e.jsx(je,{size:D}),onClick:a,disabled:i})]})})}function pe(t,r,a,o){const i=u.useRef(r);i.current=r,u.useEffect(()=>{if(!t)return;const n=l=>{l.key==="Escape"&&(l.preventDefault(),l.stopPropagation(),i.current())},s=l=>{const m=a.current,c=l.target;!m||!c||m.contains(c)||c.closest?.("[data-studio-reader-anchor]")||c.closest?.("[role='listbox'], [role='menu'], [role='option']")||i.current()};return window.addEventListener("keydown",n,!0),o&&window.addEventListener("pointerdown",s,!0),()=>{window.removeEventListener("keydown",n,!0),window.removeEventListener("pointerdown",s,!0)}},[t,o,a])}function Pt({open:t,onClose:r,title:a,tabs:o,tab:i,onTab:n,children:s,style:l}){const m=A(),c=u.useRef(null);return pe(t,r,c,!1),t?e.jsxs("aside",{ref:c,"data-tv-nav-zone":"reader-panel","aria-label":a,onClick:g=>g.stopPropagation(),onMouseUp:g=>g.stopPropagation(),style:l,className:"studio-anim-fade-in absolute inset-y-0 end-0 z-40 flex w-[min(380px,100vw)] flex-col border-s border-edge bg-surface text-ink shadow-[0_0_60px_-20px_rgba(0,0,0,0.8)]",children:[e.jsxs("div",{className:"flex items-center justify-between px-5 pb-3 pt-4",children:[e.jsx("h2",{className:"text-[17px] font-semibold tracking-[-0.01em]",children:a}),e.jsx(ie,{label:m("Close panel"),side:"bottom",children:e.jsx("button",{type:"button","data-tv-nav-cell":!0,"aria-label":m("Close panel"),onClick:r,className:"grid h-8 w-8 place-items-center rounded-full text-ink-muted transition-colors duration-150 hover:bg-raised hover:text-ink",children:e.jsx(Se,{size:17})})})]}),e.jsx("div",{className:"px-5 pb-3",children:e.jsx(me,{options:o,value:i,onChange:n,label:a})}),e.jsx("div",{className:"min-h-0 flex-1 overflow-y-auto overscroll-contain px-3",style:{paddingBottom:"calc(1.5rem + var(--harbor-music-dock, 0px))"},children:s})]}):null}function At({active:t=!1,onClick:r,children:a,trailing:o,title:i}){return e.jsxs("div",{className:`group flex items-center gap-1 rounded-lg transition-colors duration-150 ${t?"bg-raised text-ink":"text-ink-muted hover:bg-elevated hover:text-ink"}`,children:[e.jsx("button",{type:"button","data-tv-nav-cell":!0,title:i,"data-current-chapter":t||void 0,"aria-current":t?"true":void 0,onClick:r,className:"min-w-0 flex-1 px-3 py-2 text-start text-[14px] leading-snug",children:a}),o]})}function qt({open:t,onClose:r,label:a,children:o,footer:i}){const n=u.useRef(null);return pe(t,r,n,!0),t?e.jsxs("div",{ref:n,role:"dialog","aria-label":a,"data-tv-nav-zone":"reader-flow",onClick:s=>s.stopPropagation(),onMouseUp:s=>s.stopPropagation(),className:"studio-anim-pop studio-reader-popover absolute end-3 top-14 z-50 flex max-h-[calc(100%-8.5rem-var(--harbor-music-dock,0px))] w-[min(352px,calc(100vw-1.5rem))] flex-col rounded-xl border border-edge bg-surface text-ink shadow-[0_24px_70px_-20px_rgba(0,0,0,0.85)]",children:[e.jsx("div",{className:"min-h-0 flex-1 space-y-3.5 overflow-y-auto overscroll-contain p-3.5",children:o}),i&&e.jsx("div",{className:"border-t border-edge p-2.5",children:i})]}):null}function me({options:t,value:r,onChange:a,label:o}){const i=Math.max(0,t.findIndex(s=>s.id===r)),n=t.some(s=>s.id===r);return e.jsxs("div",{role:"radiogroup","aria-label":o,className:"relative grid rounded-full bg-elevated p-[3px]",style:{gridTemplateColumns:`repeat(${t.length}, minmax(0, 1fr))`},children:[n&&e.jsx("span",{"aria-hidden":!0,className:"pointer-events-none absolute inset-y-[3px] start-[3px] rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.3)] transition-transform duration-[220ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none rtl:[--flow-dir:-1]",style:{width:`calc((100% - 6px) / ${t.length})`,transform:`translateX(calc(${i*100}% * var(--flow-dir, 1)))`}}),t.map(s=>{const l=s.id===r;return e.jsxs("button",{type:"button",role:"radio","aria-checked":l,"data-tv-nav-cell":!0,disabled:s.disabled,onClick:()=>a(s.id),className:`relative z-[1] flex h-7 min-w-0 items-center justify-center gap-1 truncate rounded-full px-2 text-[12.5px] font-medium transition-colors duration-150 disabled:opacity-35 ${l?"text-[#0f0f0f]":"text-ink-muted hover:text-ink"}`,children:[s.icon,e.jsx("span",{className:"truncate",children:s.label}),s.count!=null&&e.jsx("span",{className:`text-[11px] ${l?"text-black/50":"text-ink-subtle"}`,children:s.count})]},s.id)})]})}function ge({label:t,value:r,children:a}){return e.jsxs("div",{className:"space-y-1.5",children:[e.jsxs("div",{className:"flex items-baseline justify-between gap-3 px-0.5",children:[e.jsx("span",{className:"text-[13px] text-ink",children:t}),r!=null&&e.jsx("span",{className:"text-[12px] tabular-nums text-ink-muted",children:r})]}),a]})}function st({label:t,value:r,options:a,onChange:o}){return e.jsx(ge,{label:t,children:e.jsx(me,{options:a,value:r,onChange:o,label:t})})}function Ht({label:t,value:r,min:a,max:o,step:i,display:n,onChange:s}){return e.jsx(ge,{label:t,value:n,children:e.jsx("div",{className:"px-0.5",children:e.jsx(at,{value:r,min:a,max:o,step:i,onChange:s,label:t})})})}function zt({label:t,value:r,onChange:a}){const o=A();return e.jsx(st,{label:t,value:r?"on":"off",options:[{id:"on",label:o("On")},{id:"off",label:o("Off")}],onChange:i=>a(i==="on")})}function Ot({title:t,children:r}){return e.jsxs("section",{className:"space-y-3.5 border-t border-edge pt-3.5",children:[e.jsx("h3",{className:"px-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-subtle",children:t}),r]})}function Ut({keys:t}){return e.jsx("ul",{className:"space-y-1",children:t.map(r=>e.jsxs("li",{className:"flex items-center justify-between gap-3 rounded-md px-1 py-1 text-[13px] text-ink-muted",children:[e.jsx("span",{children:r.label}),e.jsx("span",{className:"flex shrink-0 gap-1",children:r.keys.map(a=>e.jsx("kbd",{className:"min-w-[22px] rounded-md border border-edge bg-elevated px-1.5 py-0.5 text-center font-sans text-[11.5px] text-ink",children:a},a))})]},r.label))})}function Dt({children:t,onClick:r,active:a=!1,icon:o}){return e.jsxs("button",{type:"button","data-tv-nav-cell":!0,"aria-pressed":a,onClick:r,className:`inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-medium transition-colors duration-150 ${a?"bg-white text-[#0f0f0f]":"bg-elevated text-ink-muted hover:bg-raised hover:text-ink"}`,children:[o,t]})}function Lt({onBack:t,backLabel:r,label:a,error:o}){return e.jsxs("div",{className:"studio-anim-fade-in fixed inset-0 z-[90] bg-black text-white",role:"status",children:[e.jsx("div",{className:"absolute inset-x-0 top-0 h-[var(--studio-bar-h,44px)]","data-tauri-drag-region":!0}),e.jsx("div",{className:"absolute start-3 top-[var(--studio-bar-h,44px)]",children:e.jsx(L,{label:r,icon:e.jsx(ne,{size:D}),onClick:t})}),e.jsx("div",{className:"grid h-full place-items-center","data-tauri-drag-region":!0,children:o??e.jsx("span",{"aria-label":a,className:"h-4 w-4 animate-spin rounded-full border-[1.5px] border-white/15 border-t-white/80 motion-reduce:animate-none"})})]})}const ot="harbor.ebook.reader.background.v1";function nt(t,r,a=ot){if(!r){t.removeItem(a);return}const o=t.getItem(a);t.removeItem(a);try{t.setItem(a,r)}catch(i){if(o!==null)try{t.setItem(a,o)}catch{}throw i}}const it="harbor-reader-backgrounds",P="backgrounds",lt=".authority";function he(t){return t+lt}let H=null;function z(){return typeof indexedDB<"u"}function Y(){return H||(H=new Promise((t,r)=>{const a=indexedDB.open(it,1);a.onupgradeneeded=()=>{const o=a.result;o.objectStoreNames.contains(P)||o.createObjectStore(P)},a.onsuccess=()=>t(a.result),a.onerror=()=>r(a.error??new Error("Could not open reader storage.")),a.onblocked=()=>r(new Error("Reader storage is blocked by another window."))}),H.catch(()=>{H=null})),H}async function ct(t){const r=await Y();return new Promise((a,o)=>{const i=r.transaction(P,"readonly"),n=i.objectStore(P).get(t);n.onsuccess=()=>a(typeof n.result=="string"?n.result:null),n.onerror=()=>o(n.error??new Error("Could not read reader storage.")),i.onabort=()=>o(i.error??new Error("Could not read reader storage."))})}async function J(t,r){const a=await Y();return new Promise((o,i)=>{const n=a.transaction(P,"readwrite");n.objectStore(P).put(r,t),n.oncomplete=()=>o(),n.onerror=()=>i(n.error??new Error("Could not save reader storage.")),n.onabort=()=>i(n.error??new Error("Could not save reader storage."))})}async function be(t){const r=await Y();return new Promise((a,o)=>{const i=r.transaction(P,"readwrite");i.objectStore(P).delete(t),i.oncomplete=()=>a(),i.onerror=()=>o(i.error??new Error("Could not clear reader storage.")),i.onabort=()=>o(i.error??new Error("Could not clear reader storage."))})}function dt(t){try{const r=localStorage.getItem(he(t));return r==="local"||r==="deleted"?r:null}catch{return null}}function E(t,r){try{const a=he(t);r?localStorage.setItem(a,r):localStorage.removeItem(a)}catch{}}function O(t){try{return localStorage.removeItem(t),!0}catch{return!1}}function $(t){try{const r=localStorage.getItem(t);return r?.startsWith("data:image/")?r:null}catch{return null}}async function ut(t){const r=dt(t);if(r==="deleted"){const a=O(t);if(z())try{await be(t)}catch{return null}return a&&E(t,null),null}if(r==="local"){const a=$(t);if(a){if(z())try{await J(t,a),E(t,null),O(t)}catch{}return a}E(t,null)}if(z())try{const a=await ct(t);if(a)return a;const o=$(t);if(o){try{await J(t,o)}catch{return o}return O(t),E(t,null),o}return null}catch{}return $(t)}async function pt(t,r){if(z())try{await J(t,r),E(t,null),O(t);return}catch{}nt(localStorage,r,t),E(t,"local")}async function mt(t){E(t,"deleted");const r=O(t);z()&&await be(t),r&&E(t,null)}const q={zoom:1,x:50,y:50};function _t(t,r){return{backgroundImage:`url(${JSON.stringify(t)})`,backgroundSize:"cover",backgroundPosition:"center",transform:`translate(${(r.x-50)*(r.zoom-1)}%, ${(r.y-50)*(r.zoom-1)}%) scale(${r.zoom})`,transformOrigin:"center"}}function I(t,r,a){return Math.min(a,Math.max(r,t))}function W(t,r){const a=typeof t=="number"?t:Number(t);return Number.isFinite(a)?a:r}function gt(t){try{const r=localStorage.getItem(t);if(!r)return q;const a=JSON.parse(r);return{zoom:I(W(a?.zoom,q.zoom),1,2.5),x:I(W(a?.x,q.x),0,100),y:I(W(a?.y,q.y),0,100)}}catch{return q}}function $t({imageKey:t,transformKey:r,idPrefix:a}){const o=A(),i=Ne(),[n,s]=u.useState(null),[l,m]=u.useState(()=>gt(r)),[c,g]=u.useState(!1),[p,f]=u.useState(null),j=u.useRef(null),x=u.useRef(!1),S=u.useRef(0);u.useEffect(()=>{const d=++S.current;let h=!0;return ut(t).then(v=>{h&&S.current===d&&s(v)}),()=>{h=!1}},[t]);const k=d=>{m(h=>{const v={...h,...typeof d=="function"?d(h):d};try{localStorage.setItem(r,JSON.stringify(v))}catch{}return v})},N=()=>{m(q);try{localStorage.removeItem(r)}catch{}},C=async d=>{S.current++;try{d?await pt(t,d):await mt(t),d||N(),s(d),f(null)}catch{f(o("Couldn't save that background. Reader background storage is full. Try a smaller image or clear cached data."))}},y=()=>{x.current||j.current?.click()},b=async d=>{if(!(!d||x.current)){x.current=!0,g(!0),f(null);try{const h=await Ue(d);if(!h?.startsWith("data:image/"))throw new Error("Invalid image");const v=new Image;v.src=h,await v.decode(),await C(await De(h))}catch{f(o("Couldn't read that image. Try a different file."))}finally{x.current=!1,g(!1)}}},B=()=>[{id:`${a}-background-change`,label:o("Change background"),disabled:x.current,run:y},...n?[{id:`${a}-background-resize`,label:o("Resize & move"),children:[{id:`${a}-background-zoom-in`,label:o("Zoom in"),group:"zoom",dismiss:"keep-open",repeatable:!0,run:()=>k(d=>({zoom:I(d.zoom+.1,1,2.5)}))},{id:`${a}-background-zoom-out`,label:o("Zoom out"),group:"zoom",dismiss:"keep-open",repeatable:!0,run:()=>k(d=>({zoom:I(d.zoom-.1,1,2.5)}))},{id:`${a}-background-move-left`,label:o("Move left"),group:"move",dismiss:"keep-open",repeatable:!0,run:()=>k(d=>({zoom:Math.max(d.zoom,1.1),x:I(d.x-20,0,100)}))},{id:`${a}-background-move-right`,label:o("Move right"),group:"move",dismiss:"keep-open",repeatable:!0,run:()=>k(d=>({zoom:Math.max(d.zoom,1.1),x:I(d.x+20,0,100)}))},{id:`${a}-background-move-up`,label:o("Move up"),group:"move",dismiss:"keep-open",repeatable:!0,run:()=>k(d=>({y:I(d.y-5,0,100)}))},{id:`${a}-background-move-down`,label:o("Move down"),group:"move",dismiss:"keep-open",repeatable:!0,run:()=>k(d=>({y:I(d.y+5,0,100)}))},{id:`${a}-background-reset-resize`,label:o("Reset size & position"),group:"reset",dismiss:"keep-open",repeatable:!0,run:N}]},{id:`${a}-background-reset`,label:o("Reset background"),disabled:x.current,run:()=>C(null)}]:[]];return{image:n,transform:l,updateTransform:k,actions:B,onContextMenu:d=>{const h=d.target;!(h instanceof Element)||h.closest("article, button, input, select, textarea, a, img, [data-reader-panel]")||i.open(d,{kind:"actions",id:`${a}-reader-background`,label:o("Background"),actions:B})},input:e.jsx("input",{ref:j,type:"file",accept:"image/*",className:"hidden",onChange:d=>{const h=d.currentTarget.files?.[0];d.currentTarget.value="",b(h)}}),error:p?e.jsx("p",{role:"alert",className:"text-sm text-red-400",children:p}):null,controls:e.jsxs("div",{className:"flex flex-wrap gap-2",children:[e.jsx("button",{type:"button",disabled:c,onClick:y,className:"rounded-xl border border-current/20 px-3 py-2 text-sm disabled:opacity-50",children:o(c?"Compressing…":"Change background")}),n&&e.jsx("button",{type:"button",disabled:c,onClick:()=>{C(null)},className:"rounded-xl border border-current/20 px-3 py-2 text-sm disabled:opacity-50",children:o("Reset background")})]})}}const te=String.raw`// Harbor manga source plugin, minimal annotated example.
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
`,ht=`{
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
`,bt=`{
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
`,ft=String.raw`# Harbor manga source plugin API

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
`;function F(t,r,a){try{const o=new Blob([r],{type:a}),i=URL.createObjectURL(o),n=document.createElement("a");n.href=i,n.download=t,document.body.appendChild(n),n.click(),n.remove(),window.setTimeout(()=>URL.revokeObjectURL(i),1e3)}catch{navigator.clipboard?.writeText(r)}}function U({n:t,title:r,body:a,ebook:o=!1}){return e.jsxs("div",{className:"flex gap-3.5",children:[e.jsx("span",{className:o?"grid h-7 w-7 shrink-0 place-items-center text-[13px] font-semibold text-ink-subtle":"grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent/15 text-[13px] font-bold text-accent",children:t}),e.jsxs("div",{className:"flex min-w-0 flex-col gap-0.5",children:[e.jsx("span",{className:o?"text-[15px] font-semibold text-ink":"text-[14.5px] font-semibold text-ink",children:r}),e.jsx("span",{className:"text-[13.5px] leading-relaxed text-ink-muted",children:a})]})]})}function re({code:t,ebook:r=!1}){return e.jsx("div",{className:r?"max-h-80 overflow-auto rounded-lg border border-edge-soft bg-canvas p-4":"max-h-80 overflow-auto rounded-xl bg-canvas p-4 ring-1 ring-edge-soft",children:e.jsx("pre",{className:"whitespace-pre text-[11.5px] leading-relaxed text-ink-muted",children:e.jsx("code",{children:t})})})}function xt(t){return t.replaceAll("MangaProvider","EBookProvider").replaceAll("MangaSummary","EBookSummary").replaceAll("MangaChapter","EBookChapter").replaceAll("MangaTag","EBookTag").replaceAll("MANGA_PAGE","EBOOK_PAGE").replaceAll("manga","ebook").replaceAll("Manga","eBook")}function yt(t){const r=xt(t).replace("Harbor ebook source plugin","Harbor eBook source plugin").replace("Covers and page images MUST be absolute http(s) or Harbor drops them.","Covers MUST be absolute http(s) or Harbor drops them.").replace(`async function getDoc(path) {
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
          views: a.querySelector(".views")?.text().replace(/\\s*views?$/i, "").trim() || undefined,`),a=r.indexOf("  async pageUrls(chapterId) {"),o=r.indexOf(`

  // Optional.`,a);if(a<0||o<0)return r;const i=`${r.slice(0,a)}  async content(chapterId) {
    const doc = await getDoc("/" + chapterId);
    // Select only real chapter blocks. querySelectorAll keeps DOM/source order;
    // never sort, reverse, or deduplicate prose (including Arabic/RTL text).
    const blocks = doc.querySelectorAll(
      ".chapter-content > p, .chapter-content > blockquote",
    );
    return blocks.map((node) => node.text().trim()).filter(Boolean).join("\\n\\n");
  },${r.slice(o)}`,n=i.indexOf("  // Optional."),s=i.indexOf(`
  },
};`,n);return n<0||s<0?i:`${i.slice(0,n)}  // Optional native filters. Declare only IDs the source implements.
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
  },${i.slice(s+5)}`}const vt=String.raw`# Harbor eBook source plugin API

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
compatibility.`;function Wt({kind:t="manga"}){const r=A(),[a,o]=u.useState(!1),[i,n]=u.useState(""),s=t==="ebook",l=s?yt(te):te,m=s?bt:ht,c=s?vt:ft,g=(p,f)=>{navigator.clipboard?.writeText(f),n(p),window.setTimeout(()=>n(""),1600)};return e.jsxs("div",{className:"flex flex-col gap-3",children:[e.jsx("p",{className:s?"mt-2 text-[15px] font-semibold text-ink":"mt-2 px-1 text-[12.5px] font-bold uppercase tracking-[0.12em] text-ink-subtle",children:r("Make your own source")}),e.jsxs("div",{className:s?"ebook-source-card":`transition-all ${a?"ring-edge":"hover:ring-edge"} ${Le}`,children:[e.jsxs("button",{type:"button","aria-expanded":a,onClick:()=>o(p=>!p),className:s?"flex w-full items-center gap-3 py-4 text-start":"flex w-full items-center gap-4 px-5 py-4 text-start active:scale-[0.99]",children:[e.jsx("span",{className:s?"ebook-source-icon":"grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-canvas text-ink-muted ring-1 ring-edge-soft",children:e.jsx(Te,{size:20})}),e.jsxs("span",{className:"flex min-w-0 flex-1 flex-col gap-0.5",children:[e.jsx("span",{className:s?"text-[15px] font-semibold text-ink":"text-[16px] font-semibold text-ink",children:r("Build a source plugin")}),e.jsx("span",{className:s?"text-[13px] leading-relaxed text-ink-muted":"truncate text-[13px] text-ink-muted",children:r(s?"Build a source for a library you are authorized to access.":"Write a scraper for any site, host it, and install it like any other plugin")})]}),e.jsx(oe,{size:20,className:`shrink-0 text-ink-subtle transition-transform ${a?"rotate-180":""}`})]}),a&&e.jsxs("div",{className:s?"flex flex-col gap-6 border-t border-edge-soft py-4":"flex flex-col gap-6 border-t border-edge-soft p-5",children:[e.jsxs("div",{className:"flex flex-col gap-4",children:[e.jsx(U,{ebook:s,n:1,title:r("Write one JavaScript file"),body:r("Implement the {provider} object: popular, search, detail, chapters, {contentMethod}, and optional tags. Nothing else.",{provider:s?"EBookProvider":"MangaProvider",contentMethod:s?"content":"pageUrls"})}),e.jsx(U,{ebook:s,n:2,title:r("Use the harbor bridge"),body:r(s?"Reach HTTP sources with harbor.http(url, opts), binary gRPC sources with harbor.grpc(url, protobufBytes, opts), and parse HTML with harbor.parseHtml(html). There is no fetch, DOM, or storage in the sandbox.":"Reach the network with harbor.http(url, opts) and parse HTML with harbor.parseHtml(html). There is no fetch, DOM, or storage in the sandbox.")}),e.jsx(U,{ebook:s,n:3,title:r("Host it with a repo.json"),body:r("Put your plugin file and a repo.json manifest on any static HTTPS host: GitHub Pages, a raw gist, an object store, your own server.")}),e.jsx(U,{ebook:s,n:4,title:r("Install it in Extensions"),body:r("Paste your repo.json URL into Extensions above, then install. That is how you bring any site's sources back.")})]}),e.jsxs("div",{className:"flex flex-col gap-2.5",children:[e.jsxs("div",{className:"flex items-center justify-between gap-3",children:[e.jsxs("span",{className:"inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-muted",children:[e.jsx(V,{size:15})," example.plugin.js"]}),e.jsxs("button",{type:"button",onClick:()=>g("plugin",l),className:s?"ebook-source-button":"inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[12.5px] font-medium text-ink-subtle transition-colors hover:text-ink",children:[i==="plugin"?e.jsx(X,{size:14,strokeWidth:2.6,className:s?"text-ink":"text-accent"}):e.jsx(Q,{size:13}),r(i==="plugin"?"Copied":"Copy")]})]}),e.jsx(re,{code:l,ebook:s})]}),e.jsxs("div",{className:"flex flex-col gap-2.5",children:[e.jsxs("div",{className:"flex items-center justify-between gap-3",children:[e.jsxs("span",{className:"inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-muted",children:[e.jsx(V,{size:15})," repo.json"]}),e.jsxs("button",{type:"button",onClick:()=>g("repo",m),className:s?"ebook-source-button":"inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[12.5px] font-medium text-ink-subtle transition-colors hover:text-ink",children:[i==="repo"?e.jsx(X,{size:14,strokeWidth:2.6,className:s?"text-ink":"text-accent"}):e.jsx(Q,{size:13}),r(i==="repo"?"Copied":"Copy")]})]}),e.jsx(re,{code:m,ebook:s}),s&&e.jsx("p",{className:"text-[12px] leading-relaxed text-ink-subtle",children:r("repo.json identifies and versions the plugin. Filtering, title cleanup, volumes, chapters, dates, and views are returned by example.plugin.js.")})]}),e.jsxs("div",{className:"flex flex-wrap gap-2.5",children:[e.jsxs("button",{type:"button",onClick:()=>F(`harbor-${t}-plugin-api.md`,c,"text/markdown"),className:s?"ebook-source-button ebook-source-button-primary":"inline-flex h-11 items-center gap-2 rounded-xl bg-accent px-5 text-[14px] font-semibold text-canvas transition-all hover:opacity-90 active:scale-95",children:[e.jsx(_,{size:17,strokeWidth:2.2}),r("Download full API reference")]}),e.jsxs("button",{type:"button",onClick:()=>F("example.plugin.js",l,"text/javascript"),className:s?"ebook-source-button":"inline-flex h-11 items-center gap-2 rounded-xl bg-raised px-5 text-[14px] font-semibold text-ink-muted ring-1 ring-edge-soft transition-all hover:text-ink active:scale-95",children:[e.jsx(_,{size:16}),"example.plugin.js"]}),e.jsxs("button",{type:"button",onClick:()=>F("repo.json",m,"application/json"),className:s?"ebook-source-button":"inline-flex h-11 items-center gap-2 rounded-xl bg-raised px-5 text-[14px] font-semibold text-ink-muted ring-1 ring-edge-soft transition-all hover:text-ink active:scale-95",children:[e.jsx(_,{size:16}),"repo.json"]})]}),e.jsx("p",{className:"text-[12.5px] leading-relaxed text-ink-subtle",children:r("Plugins run sandboxed in an isolated worker with no access to your files, accounts, or the rest of Harbor. What a plugin scrapes is between you and the site it targets. Only install plugins from repositories you trust.")})]})]})]})}const wt={komga:"http://192.168.1.20:25600",kavita:"http://192.168.1.20:5000",opds:"http://192.168.1.20:8080/opds"},kt={komga:"Your comics show up in Manga and your books in eBooks",kavita:"Your manga and comics show up in Manga and your books in eBooks",opds:"Any book or comic feed, from Calibre, Komga, Kavita and others"},ae={komga:"You can make a key in Komga under your account, API Keys.",kavita:"Your key is in Kavita under Settings, API Key.",opds:""};function se(t,r){const a=!r||qe().some(s=>s.id===t.id),o=!r||He().some(s=>s.id===t.id),i=!a||!!ze(t),n=!o||Oe(t);return i&&n}function jt({kind:t,editId:r,inputClass:a=_e,buttonClass:o=$e,onDone:i}){const n=A(),[s]=u.useState(()=>r?Ce(r):void 0),[l,m]=u.useState(s?.name??""),[c,g]=u.useState(s?.baseUrl??""),[p,f]=u.useState(s?.auth??(t==="opds"?"none":"key")),[j,x]=u.useState(s?.username??""),[S,k]=u.useState(""),[N,C]=u.useState(null),[y,b]=u.useState(null),B=!!s&&s.auth===p&&p!=="none",M=()=>({kind:t,name:l,address:c,auth:p,username:j,secret:S}),d=async w=>{if(!N){if(b(null),w&&s&&!S&&c.trim()===s.baseUrl&&p===s.auth&&(p!=="password"||j.trim()===s.username)){const T={...s,name:l.trim()||s.name};Ee(T,Pe(s.id)),se(T,!0)?i():b({ok:!1,text:n("Could not save this server")});return}C(w?"save":"test");try{const T=await Fe(M(),s?.id);w?se(Ge(T),!!s)?i():b({ok:!1,text:n("Could not save this server")}):b({ok:!0,text:n("Connected to {name}",{name:T.server.name})})}catch(T){b({ok:!1,text:n(Je(Ae(T),t,p),Ke(T,t))})}finally{C(null)}}},h=w=>T=>{w(T),b(null)},v=p==="password"?t==="opds"?"none":"key":"password";return e.jsxs("form",{className:"flex flex-col gap-2.5",onSubmit:w=>{w.preventDefault(),d(!0)},children:[e.jsx("input",{value:l,onChange:w=>m(w.target.value),placeholder:n("Name (optional)"),"aria-label":n("Name (optional)"),spellCheck:!1,className:a}),e.jsx("input",{value:c,onChange:w=>h(g)(w.target.value),placeholder:wt[t],"aria-label":n("Server address"),inputMode:"url",autoCapitalize:"off",autoCorrect:"off",spellCheck:!1,className:a}),p!=="none"&&e.jsxs("div",{className:"flex flex-col gap-2.5 rounded-xl border border-edge-soft bg-canvas/50 p-3",children:[e.jsxs("div",{className:"flex items-center gap-2 text-ink-muted",children:[e.jsx(Ie,{size:14}),e.jsx("span",{className:"text-[12.5px] font-semibold",children:n(p==="key"?"API key":"Sign in")})]}),p==="password"&&e.jsx("input",{value:j,onChange:w=>h(x)(w.target.value),placeholder:n(t==="komga"?"Email":"Username"),"aria-label":n(t==="komga"?"Email":"Username"),autoCapitalize:"off",autoCorrect:"off",spellCheck:!1,className:a}),e.jsx("input",{value:S,onChange:w=>h(k)(w.target.value),placeholder:n(B?"Leave empty to keep the saved one":p==="key"?"API key":"Password"),"aria-label":n(p==="key"?"API key":"Password"),type:"password",autoComplete:"off",className:a}),p==="key"&&ae[t]&&e.jsx("p",{className:"text-[12.5px] leading-relaxed text-ink-subtle",children:n(ae[t])})]}),t!=="kavita"&&e.jsx("button",{type:"button",onClick:()=>{f(v),k(""),b(null)},className:"self-start text-[13px] font-medium text-ink-subtle transition-colors hover:text-ink",children:n(v==="none"?"This feed needs no sign-in":v==="key"?"Use an API key instead":"This server needs a username and password")}),y&&e.jsxs("p",{role:"status",className:`flex items-center gap-1.5 text-[13px] font-medium ${y.ok?"text-accent":"text-danger"}`,children:[y.ok?e.jsx(Z,{size:15,className:"shrink-0"}):e.jsx(Be,{size:15,className:"shrink-0"}),y.text]}),e.jsxs("div",{className:"flex gap-2.5",children:[e.jsxs("button",{type:"button",onClick:()=>{d(!1)},disabled:N!==null,className:"flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-raised text-[14.5px] font-semibold text-ink-muted ring-1 ring-edge-soft transition-all hover:text-ink active:scale-[0.98] disabled:opacity-60 motion-reduce:active:scale-100",children:[N==="test"?e.jsx(ee,{size:16,className:"animate-spin motion-reduce:animate-none"}):e.jsx(Z,{size:16}),n("Test connection")]}),e.jsxs("button",{type:"submit",disabled:N!==null,className:`flex-1 ${o}`,children:[N==="save"?e.jsx(ee,{size:17,className:"animate-spin motion-reduce:animate-none"}):s?e.jsx(Me,{size:17,strokeWidth:2.2}):e.jsx(K,{size:17,strokeWidth:2.4}),n(s?"Save":"Add server")]})]})]})}const St=["komga","kavita","opds"];function Ft({cardClass:t,rowClass:r,iconClass:a,plusClass:o,inputClass:i,buttonClass:n}){const s=A(),[l,m]=u.useState(null);return St.map(c=>e.jsxs("div",{className:`transition-all ${l===c?"ring-edge":"hover:ring-edge"} ${t}`,children:[e.jsxs("button",{type:"button","aria-expanded":l===c,onClick:()=>m(g=>g===c?null:c),className:r,children:[e.jsx("span",{className:a,children:e.jsx(Re,{size:20,"aria-hidden":"true"})}),e.jsxs("span",{className:"flex min-w-0 flex-1 flex-col gap-0.5",children:[e.jsx("span",{className:"text-[16px] font-semibold text-ink",children:c==="opds"?s("OPDS feed"):We[c]}),e.jsx("span",{className:"truncate text-[13px] text-ink-muted",children:s(kt[c])})]}),e.jsx("span",{className:o,children:e.jsx(K,{size:18,strokeWidth:2.4,className:`transition-transform ${l===c?"rotate-45":""}`})})]}),l===c&&e.jsx("div",{className:"harbor-rise border-t border-edge-soft p-5",children:e.jsx(jt,{kind:c,inputClass:i,buttonClass:n,onDone:()=>m(null)})})]},c))}export{et as C,st as F,Bt as M,Ft as O,Wt as P,Dt as S,jt as a,Ut as b,ge as c,Ht as d,zt as e,Ot as f,Mt as g,L as h,Et as i,at as j,qt as k,Pt as l,At as m,Lt as n,tt as o,It as p,_t as r,$t as u};
