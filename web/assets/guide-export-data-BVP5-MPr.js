function o(l,t){const e=l.normalize("NFC").replace(/[<>:"/\\|?*\x00-\x1f]/g," ").replace(/\s+/g," ").replace(/[. ]+$/g,"").trim().slice(0,120)||"Guide";return`${/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(e)?`Guide - ${e}`:e}.${t}`}function n(l){const t=new DOMParser().parseFromString(l,"text/html");return t.querySelectorAll("script,style,button").forEach(e=>e.remove()),t.querySelectorAll("br").forEach(e=>e.replaceWith(`
`)),t.querySelectorAll("a[href]").forEach(e=>{const r=e.getAttribute("href");r&&/^https:\/\//.test(r)&&e.textContent?.trim()!==r&&e.append(` (${r})`)}),t.querySelectorAll("img").forEach(e=>e.replaceWith(`${e.alt?`[${e.alt}] `:""}${e.src}
`)),t.querySelectorAll("li").forEach(e=>e.prepend(e.parentElement?.tagName==="OL"?`${[...e.parentElement.children].indexOf(e)+1}. `:"• ")),t.querySelectorAll("td,th").forEach(e=>e.append("	")),t.querySelectorAll("p,div,pre,h1,h2,h3,h4,h5,h6,blockquote,ul,ol,li,table,tr,hr").forEach(e=>{e.before(`
`),e.after(`
`)}),(t.body.textContent??"").replace(/\u00a0/g," ").replace(/\n[\t ]*\n[\t ]*\n/g,`

`).trim()}function c({game:l,item:t,article:e}){const r=e.authors?.map(a=>a.name).join(", ")||t.author;return[e.title,l,r,t.url,t.source==="pcwiki"?"PCGamingWiki · CC BY-NC-SA 3.0 · https://creativecommons.org/licenses/by-nc-sa/3.0/":"Steam Community",...e.sections.map(a=>`${a.title}
${"─".repeat(Math.min(60,a.title.length))}

${n(a.html)}`)].filter(Boolean).join(`

`)+`
`}export{o as a,c as b,n as g};
