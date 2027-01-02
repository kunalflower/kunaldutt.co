import{t as e}from"./rolldown-runtime.CsN_8e7u.mjs";import{B as t,D as n,H as r,S as i,c as a,d as o,k as s,l as c,u as l,x as u,y as d}from"./react.C8VNnM2h.mjs";import{J as f,O as p,s as m}from"./framer.BcoC_MZ_.mjs";function h(e){let{dataUrl:t=v,style:n}=e,[s,c]=d(null),[l,f]=d(!1);u(()=>{let e=!0;return f(!1),fetch(t,{cache:`no-cache`}).then(e=>{if(!e.ok)throw Error(String(e.status));return e.json()}).then(t=>{e&&c({...t,sections:(t.sections||[]).filter(e=>e.web!==!1).map(e=>({...e,items:(e.items||[]).filter(e=>e.web!==!1)}))})}).catch(()=>{e&&f(!0)}),()=>{e=!1}},[t]);let p=i(null),m=i(null),h=i(null),b=i(null),w=i(1),E=i({sheetW:816,pageH:1056,totalH:1056}),[D,O]=d(0),[k,A]=d(`auto`),[j,M]=d(100),N=x[D];function P(){let e=h.current,t=b.current;if(!e||!t)return;e.style.setProperty(`--z`,`1`),e.querySelectorAll(`.kcv-push`).forEach(e=>{e.classList.remove(`kcv-push`),e.style.marginTop=``});let n=t.offsetHeight,r=t.offsetWidth,i=e.offsetWidth;e.style.setProperty(`--page-px`,n+`px`);let a=e.getBoundingClientRect().top,o=0,s=0,c=[];e.querySelectorAll(`.kcv-entry`).forEach(e=>{if(e.getBoundingClientRect().bottom-a+s<=o+n-r)return;let t=e.previousElementSibling?.classList.contains(`kcv-entry`)?e:e.closest(`section`),i=t.getBoundingClientRect().top-a+s;o+=n+C;let l=o+r-i,u=parseFloat(getComputedStyle(t).marginTop)||0;c.push([t,u+l]),s+=l}),c.forEach(([e,t])=>{e.classList.add(`kcv-push`),e.style.marginTop=t+`px`});let l=o+n;e.style.minHeight=l+`px`,E.current={sheetW:i,pageH:n,totalH:l}}function F(e=k){let t=p.current,n=m.current,r=h.current;if(!t||!n||!r)return;let{sheetW:i,pageH:a,totalH:o}=E.current,s=parseFloat(getComputedStyle(t).paddingLeft)||0,c=(t.clientWidth-s*2)/i,l=Math.min(c,(t.clientHeight-s*2)/a),u=e===`auto`?Math.min(c,1.5):e===`width`?c:e===`page`?l:Number(e)/100;if(!(u>0))return;let d=w.current,f=(t.scrollLeft+t.clientWidth/2-n.offsetLeft)/d,g=(t.scrollTop+t.clientHeight/2-s)/d;w.current=u,n.style.width=i*u+`px`,n.style.height=o*u+`px`,r.style.setProperty(`--z`,String(u)),t.scrollLeft=n.offsetLeft+f*u-t.clientWidth/2,t.scrollTop=t.scrollTop?g*u-t.clientHeight/2+s:0,M(Math.round(u*100))}T(()=>{let e=!0,t=()=>{e&&(P(),F())};return t(),document.fonts?.ready.then(t),()=>{e=!1}},[D,s,l]),u(()=>{let e=p.current;if(!e||typeof ResizeObserver>`u`)return;let t=new ResizeObserver(()=>F());return t.observe(e),()=>t.disconnect()},[k]),u(()=>{let e=document.title,t=()=>{document.title=`Kunal_Dutt_CV_`+(/* @__PURE__ */ new Date()).toLocaleDateString(`sv-SE`)},n=()=>{document.title=e};return r.addEventListener(`beforeprint`,t),r.addEventListener(`afterprint`,n),()=>{r.removeEventListener(`beforeprint`,t),r.removeEventListener(`afterprint`,n)}},[]);let I=e=>{A(e),F(e)},L=e=>{let t=e>0?S.find(e=>e>j):S.filter(e=>e<j).slice(-1)[0];t&&I(String(t))},R=(e,t)=>/*#__PURE__*/ o(`div`,{className:`kcv-entry`,children:[/*#__PURE__*/ a(`div`,{className:`kcv-date`,children:e.date}),/*#__PURE__*/ o(`div`,{children:[e.title&&/*#__PURE__*/ o(`div`,{children:[/*#__PURE__*/ a(`span`,{className:`kcv-title`,children:e.title}),e.org&&/*#__PURE__*/ o(`span`,{children:[`, `,e.org]})]}),e.description&&/*#__PURE__*/ a(`p`,{className:`kcv-desc`,children:e.description})]})]},t);return/*#__PURE__*/ o(`div`,{className:`kcv-root`,style:{...n,width:`100%`,height:`100%`},children:[/*#__PURE__*/ a(`style`,{children:g(N.w,N.h)}),/*#__PURE__*/ o(`div`,{className:`kcv-tools`,role:`group`,"aria-label":`CV controls`,children:[/*#__PURE__*/ o(`a`,{className:`kcv-name`,href:`/`,children:[`Kunal `,/*#__PURE__*/ a(`span`,{children:`Dutt`})]}),/*#__PURE__*/ a(`select`,{"aria-label":`Paper size`,value:D,onChange:e=>O(Number(e.target.value)),children:x.map((e,t)=>/*#__PURE__*/ a(`option`,{value:t,children:e.name},e.name))}),/*#__PURE__*/ o(`div`,{className:`kcv-group`,children:[/*#__PURE__*/ a(`button`,{type:`button`,"aria-label":`Zoom out`,disabled:j<=S[0],onClick:()=>L(-1),children:`−`}),/*#__PURE__*/ o(`select`,{"aria-label":`Zoom`,value:k,onChange:e=>I(e.target.value),children:[/*#__PURE__*/ a(`option`,{value:`auto`,children:`Auto`}),/*#__PURE__*/ a(`option`,{value:`width`,children:`Fit width`}),/*#__PURE__*/ a(`option`,{value:`page`,children:`Fit page`}),S.map(e=>/*#__PURE__*/ o(`option`,{value:e,children:[e,`%`]},e))]}),/*#__PURE__*/ a(`button`,{type:`button`,"aria-label":`Zoom in`,disabled:j>=S[S.length-1],onClick:()=>L(1),children:`+`})]}),/*#__PURE__*/ a(`a`,{className:`kcv-print`,href:y,download:`Kunal Dutt CV.pdf`,style:{textDecoration:`none`,display:`inline-flex`,alignItems:`center`},children:`Download PDF`})]}),/*#__PURE__*/ a(`div`,{className:`kcv-view`,ref:p,tabIndex:0,role:`region`,"aria-label":`Curriculum vitae`,children:/*#__PURE__*/ a(`div`,{className:`kcv-frame`,ref:m,children:/*#__PURE__*/ a(`main`,{className:`kcv-paper`,ref:h,children:s?/*#__PURE__*/ a(_,{cv:s,entry:R}):/*#__PURE__*/ a(`p`,{className:`kcv-note`,children:l?`The CV could not be loaded. Try refreshing.`:`Loading CV…`})})})}),/*#__PURE__*/ a(`div`,{className:`kcv-probe`,ref:b})]})}function g(e,t){return`
@page{size:${e} ${t};margin:${w}}
@font-face{font-family:"Jost CV";src:url("${b}") format("woff2");font-weight:100 900;font-style:normal;font-display:swap}
.kcv-root{-webkit-text-size-adjust:100%;text-size-adjust:100%;--sheet-w:${e};--sheet-h:${t};--ink:#1B2B45;--ink:color(display-p3 .11 .169 .267);--soft:#4E5D78;--blue:#91C2EE;--blue-dark:#466F9D;
  display:flex;flex-direction:column;overflow:hidden;box-sizing:border-box;
  background:var(--token-9fdb3344-18e9-42cb-9795-df4d7b19463f,#F2F1ED);
  font-family:"Jost CV",Futura,"Century Gothic",sans-serif;font-feature-settings:"ss01";color:var(--ink);
  -webkit-font-smoothing:antialiased}
.kcv-root *{box-sizing:border-box;min-width:0}
.kcv-tools{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;padding:10px max(16px,3vw);background:var(--blue);color:var(--ink)}
.kcv-name{font-size:20px;font-weight:500;margin-right:auto;color:inherit;text-decoration:none;letter-spacing:-.01em}
.kcv-name span{font-weight:300}
.kcv-group{display:flex;gap:6px}
.kcv-tools button,.kcv-tools select,.kcv-tools a.kcv-print{font:inherit;font-size:15px;color:inherit;height:40px;min-width:40px;padding:0 14px;border:0;border-radius:999px;background:rgba(255,255,255,.55);cursor:pointer}
.kcv-tools select{appearance:none;-webkit-appearance:none;padding-right:30px;
  background-image:linear-gradient(45deg,transparent 50%,currentColor 50%),linear-gradient(135deg,currentColor 50%,transparent 50%);
  background-position:right 16px center,right 11px center;background-size:5px 5px;background-repeat:no-repeat}
.kcv-tools button:disabled{opacity:.4;cursor:default}
.kcv-tools :focus-visible,.kcv-view:focus-visible{outline:2px solid var(--ink);outline-offset:2px}
.kcv-tools .kcv-print{background:var(--ink);color:#fff}
.kcv-view{flex:1;overflow:auto;padding:24px}
.kcv-frame{width:816px;margin:0 auto}
.kcv-paper{width:var(--sheet-w);min-height:var(--sheet-h);padding:${w};transform:scale(var(--z,1));transform-origin:0 0;
  color:var(--ink);font-size:14px;line-height:1.45;
  background-image:linear-gradient(to bottom,#fff 0 var(--page-px,1056px),transparent var(--page-px,1056px) 100%);
  background-size:100% calc(var(--page-px,1056px) + ${C}px);background-repeat:repeat-y;
  filter:drop-shadow(2px 4px 12px rgba(0,0,0,.08))}
.kcv-probe{position:absolute;visibility:hidden;pointer-events:none;height:var(--sheet-h);width:${w}}
.kcv-paper header{display:grid;grid-template-columns:1fr auto;align-items:end;gap:4px 24px;padding-bottom:14px;border-bottom:2px solid var(--blue);margin-bottom:22px}
.kcv-paper h1{margin:0;font-size:46px;line-height:1.05;font-weight:500;letter-spacing:-.02em}
.kcv-paper h1 span{font-weight:300}
.kcv-role{text-align:right;font-size:16px;line-height:1.25;max-width:9em}
.kcv-contact{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:4px 18px;color:var(--soft);margin-top:6px}
.kcv-paper a{color:inherit;text-decoration-color:var(--blue);text-underline-offset:2px}
.kcv-contact a:first-child{color:var(--ink)}
.kcv-summary{text-wrap:balance;margin:0 0 20px;font-size:15px;line-height:1.5}
.kcv-paper section{margin-top:20px}
.kcv-paper h2{margin:0 0 8px;font-size:16px;font-weight:600;color:var(--blue-dark)}
.kcv-note{font-weight:400;color:var(--soft);font-size:13px}
.kcv-entry{display:grid;grid-template-columns:1.35in minmax(0,1fr);gap:0 14px}
.kcv-entry + .kcv-entry{margin-top:9px}
.kcv-date{color:var(--soft);font-size:13px;padding-top:1px}
.kcv-title{font-weight:500}
.kcv-desc{text-wrap:pretty;margin:2px 0 0;color:color-mix(in srgb,var(--ink) 82%,#000)}
@media (max-width:600px){.kcv-view{padding:12px}.kcv-name{flex-basis:100%}}
@media print{
  html,body{background:#fff !important}
  body *:has(.kcv-root){height:auto !important;min-height:0 !important;max-height:none !important;overflow:visible !important;position:static !important;transform:none !important;contain:none !important}
  body *:not(:has(.kcv-root)):not(.kcv-root):not(.kcv-root *){display:none !important}
  .kcv-root{display:block;overflow:visible;background:#fff}
  .kcv-tools,.kcv-probe{display:none}
  .kcv-view{overflow:visible;padding:0}
  .kcv-frame{width:auto !important;height:auto !important}
  .kcv-paper{transform:none;width:auto;min-height:0 !important;padding:0;background:none;filter:none}
  .kcv-push{break-before:page;margin-top:0 !important}
  .kcv-paper a{text-decoration:none}
}`}function _({cv:e,entry:t}){let[n,...r]=String(e.name||``).split(` `),i=String(e.website||``).replace(/^https?:\/\//,``);return/*#__PURE__*/ o(l,{children:[/*#__PURE__*/ o(`header`,{children:[/*#__PURE__*/ o(`h1`,{children:[n,` `,/*#__PURE__*/ a(`span`,{children:r.join(` `)})]}),/*#__PURE__*/ a(`div`,{className:`kcv-role`,children:e.role}),/*#__PURE__*/ o(`div`,{className:`kcv-contact`,children:[i&&/*#__PURE__*/ a(`a`,{href:`https://`+i,children:i}),e.email&&/*#__PURE__*/ a(`span`,{children:e.email}),e.location&&/*#__PURE__*/ a(`span`,{children:e.location})]})]}),e.summary&&/*#__PURE__*/ a(`p`,{className:`kcv-summary`,children:e.summary}),(e.sections||[]).map((e,n)=>/*#__PURE__*/ o(`section`,{children:[/*#__PURE__*/ o(`h2`,{children:[e.title,e.note&&/*#__PURE__*/ o(`span`,{className:`kcv-note`,children:[` · `,e.note]})]}),(e.items||[]).map(t)]},n))]})}var v,y,b,x,S,C,w,T;function E(){return(E=e((()=>{t(),c(),n(),f(),v=`https://kunalflower.github.io/kunaldutt.co/data/cv.json`,y=`https://kunalflower.github.io/kunaldutt.co/cv/Kunal-Dutt-CV.pdf`,b=`https://kunalflower.github.io/kunaldutt.co/fonts/Jost-VF.woff2`,x=[{name:`Letter`,w:`8.5in`,h:`11in`},{name:`A4`,w:`210mm`,h:`297mm`},{name:`Legal`,w:`8.5in`,h:`14in`}],S=[50,67,75,90,100,125,150,200],C=24,w=`0.6in`,T=r===void 0?u:s,h.defaultProps={dataUrl:v},p(h,{dataUrl:{type:m.String,title:`Data URL`,defaultValue:v}})})))()}export{E as n,h as t};
//# sourceMappingURL=KunalCV.DTfpbJpO.mjs.map