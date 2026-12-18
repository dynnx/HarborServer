let n=!1;const s=new Set;function t(e){if(n!==e){n=e;for(const i of s)i(e)}}function r(){return n}function o(e){return s.add(e),()=>s.delete(e)}export{t as a,o as s,r as v};
