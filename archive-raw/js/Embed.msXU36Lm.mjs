import{t as e}from"./rolldown-runtime.CsN_8e7u.mjs";import{B as t,D as n,H as r,S as i,c as a,l as o,x as s,y as c}from"./react.C8VNnM2h.mjs";import{J as l,O as u,s as d}from"./framer.BcoC_MZ_.mjs";import{d as f,l as p,o as m,t as h}from"./OIjZRBmWDcIE2B6qgG1j.BN8-ftl7.mjs";function g(){return(g=e((()=>{h()})))()}function _({type:e,url:t,html:n,style:r={}}){return e===`url`&&t?/*#__PURE__*/ a(y,{url:t,style:r}):e===`html`&&n?/*#__PURE__*/ a(x,{html:n,style:r}):/*#__PURE__*/ a(v,{style:r})}function v({style:e}){return/*#__PURE__*/ a(`div`,{style:{minHeight:O(e),...f,overflow:`hidden`,...e},children:/*#__PURE__*/ a(`div`,{style:j,children:`To embed a website or widget, add it to the properties\xA0panel.`})})}function y({url:e,style:t}){let n=!t.height;/[a-z]+:\/\//.test(e)||(e=`https://`+e);let r=m(),[i,o]=c(r?void 0:!1);if(s(()=>{if(!r)return;let t=!0;o(void 0);async function n(){let n=await fetch(`https://api.framer.com/functions/check-iframe-url?url=`+encodeURIComponent(e));if(n.status==200){let{isBlocked:e}=await n.json();t&&o(e)}else{let e=await n.text();console.error(e),o(/* @__PURE__ */ Error(`This site can’t be reached.`))}}return n().catch(e=>{console.error(e),o(e)}),()=>{t=!1}},[e]),r&&n)return/*#__PURE__*/ a(D,{message:`URL embeds do not support auto height.`,style:t});if(!e.startsWith(`https://`))return/*#__PURE__*/ a(D,{message:`Unsupported protocol.`,style:t});if(i===void 0)return/*#__PURE__*/ a(E,{});if(i instanceof Error)return/*#__PURE__*/ a(D,{message:i.message,style:t});if(i===!0){let n=`Can’t embed ${e} due to its content security policy.`;return/*#__PURE__*/ a(D,{message:n,style:t})}return/*#__PURE__*/ a(`iframe`,{src:e,style:{...k,...t},loading:`lazy`,fetchPriority:r?`low`:`auto`,referrerPolicy:`no-referrer`,sandbox:b(r)})}function b(e){let t=[`allow-same-origin`,`allow-scripts`];return e||t.push(`allow-downloads`,`allow-forms`,`allow-modals`,`allow-orientation-lock`,`allow-pointer-lock`,`allow-popups`,`allow-popups-to-escape-sandbox`,`allow-presentation`,`allow-storage-access-by-user-activation`,`allow-top-navigation-by-user-activation`),t.join(` `)}function x({html:e,...t}){if(e.includes(`<\/script>`)){let n=e.includes(`</spline-viewer>`),r=e.includes(`<!-- framer-direct-embed -->`);return a(n||r?C:S,{html:e,...t})}return/*#__PURE__*/ a(w,{html:e,...t})}function S({html:e,style:t}){let n=i(),[o,l]=c(0);s(()=>{let e=n.current?.contentWindow;function t(t){if(t.source!==e)return;let n=t.data;if(typeof n!=`object`||!n)return;let r=n.embedHeight;typeof r==`number`&&l(r)}return r.addEventListener(`message`,t),e?.postMessage(`getEmbedHeight`,`*`),()=>{r.removeEventListener(`message`,t)}},[]);let u=`
<html>
    <head>
        <style>
            html, body {
                margin: 0;
                padding: 0;
            }

            body {
                display: flex;
                justify-content: center;
                align-items: center;
                min-height: 100vh;
            }

            :root {
                -webkit-font-smoothing: antialiased;
                -moz-osx-font-smoothing: grayscale;
            }

            * {
                box-sizing: border-box;
                -webkit-font-smoothing: inherit;
            }

            h1, h2, h3, h4, h5, h6, p, figure {
                margin: 0;
            }

            body, input, textarea, select, button {
                font-size: 12px;
                font-family: sans-serif;
            }
        </style>
    </head>
    <body>
        ${e}
        <script type="module">
            let height = 0

            function sendEmbedHeight() {
                window.parent.postMessage({
                    embedHeight: height
                }, "*")
            }

            const observer = new ResizeObserver((entries) => {
                if (entries.length !== 1) return
                const entry = entries[0]
                if (entry.target !== document.body) return

                height = entry.contentRect.height
                sendEmbedHeight()
            })

            observer.observe(document.body)

            window.addEventListener("message", (event) => {
                if (event.source !== window.parent) return
                if (event.data !== "getEmbedHeight") return
                sendEmbedHeight()
            })
        <\/script>
    <body>
</html>
`,d={...k,...t};return t.height||(d.height=o+`px`),/*#__PURE__*/ a(`iframe`,{ref:n,style:d,srcDoc:u})}function C({html:e,style:t}){let n=i();return s(()=>{let t=n.current;if(t)return t.innerHTML=e,T(t),()=>{t.innerHTML=``}},[e]),/*#__PURE__*/ a(`div`,{ref:n,style:{...A,...t}})}function w({html:e,style:t}){return/*#__PURE__*/ a(`div`,{style:{...A,...t},dangerouslySetInnerHTML:{__html:e}})}function T(e){if(e instanceof Element&&e.tagName===`SCRIPT`){let t=document.createElement(`script`);t.text=e.innerHTML;for(let{name:n,value:r}of e.attributes)t.setAttribute(n,r);e.parentElement.replaceChild(t,e)}else for(let t of e.childNodes)T(t)}function E(){return/*#__PURE__*/ a(`div`,{className:`framerInternalUI-componentPlaceholder`,style:{...p,overflow:`hidden`},children:/*#__PURE__*/ a(`div`,{style:j,children:`Loading…`})})}function D({message:e,style:t}){return/*#__PURE__*/ a(`div`,{className:`framerInternalUI-errorPlaceholder`,style:{minHeight:O(t),...p,overflow:`hidden`,...t},children:/*#__PURE__*/ a(`div`,{style:j,children:e})})}function O(e){if(!e.height)return 200}var k,A,j;function M(){return(M=e((()=>{t(),o(),n(),l(),g(),u(_,{type:{type:d.Enum,defaultValue:`url`,displaySegmentedControl:!0,options:[`url`,`html`],optionTitles:[`URL`,`HTML`]},url:{title:`URL`,type:d.String,description:`Some websites don’t support embedding.`,hidden(e){return e.type!==`url`}},html:{title:`HTML`,type:d.String,displayTextArea:!0,hidden(e){return e.type!==`html`}}}),k={width:`100%`,height:`100%`,border:`none`},A={width:`100%`,height:`100%`,display:`flex`,flexDirection:`column`,justifyContent:`center`,alignItems:`center`},j={textAlign:`center`,minWidth:140}})))()}export{M as n,_ as t};
//# sourceMappingURL=Embed.msXU36Lm.mjs.map