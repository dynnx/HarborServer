import{jV as d,k7 as u}from"./hub-runtime-BQc3MsRI.js";function h(n){const o=new Set;for(const t of n)try{o.add(u(t))}catch{}return[...o]}async function y(n,o){return o.length?d(n(`Add from this address?

{addresses}

Harbor did not make it and has not checked it. Only go on if you trust the people behind it.`,{addresses:o.join(`
`)})):!0}const a=new Set(["all","multi","*","any"]),i=n=>(Array.isArray(n.lang)?n.lang:[n.lang]).map(o=>o.toLowerCase()),c=n=>n.split(/[-_]/)[0];function g(n){const o=new Set;for(const t of n)for(const r of i(t))r&&!a.has(r)&&o.add(c(r));return[...o]}function p(n,o,t){const r=o.toLowerCase().split(/\s+/).filter(Boolean);return n.filter(e=>{const f=i(e);if(t&&!f.some(s=>a.has(s)||c(s)===t))return!1;const l=`${e.name} ${e.id}`.toLowerCase();return r.every(s=>l.includes(s))})}export{h as a,y as c,p as f,g as l};
