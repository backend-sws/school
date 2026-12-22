import{c as b,r as x,j as e,H as g}from"./app-CHWEr_JF.js";import{G as k}from"./GurukulAdmitCard-BWb73UhB.js";import"./app-Bz7hDoLR.js";function j(s){const t=b.c(14),{exam:n,lmsClass:h,admitCards:c}=s;let o;t[0]===Symbol.for("react.memo_cache_sentinel")?(o=[],t[0]=o):o=t[0],x.useEffect(w,o);const u=`Admit Cards - ${h?.name} (${n?.name})`;let a;t[1]!==u?(a=e.jsx(g,{title:u}),t[1]=u,t[2]=a):a=t[2];let m;t[3]===Symbol.for("react.memo_cache_sentinel")?(m=e.jsx("style",{dangerouslySetInnerHTML:{__html:`
        @page {
          size: A4 portrait;
          margin: 8mm 10mm;
        }
        @media print {
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            color-adjust: exact !important;
          }
          html, body {
            height: auto !important;
            min-height: 0 !important;
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
          }
          .page-break { page-break-after: always; break-after: page; page-break-inside: avoid; break-inside: avoid; }
          .page-break:last-child { page-break-after: auto; break-after: auto; }
          #theme-root > div:last-child { display: none !important; }
          .printable-marksheet {
            box-shadow: none !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 auto !important;
          }
        }
      `}}),t[3]=m):m=t[3];let i;if(t[4]!==c||t[5]!==n){let p;t[7]!==n?(p=(d,f)=>e.jsx("div",{className:"page-break max-w-4xl mx-auto mb-10 print:mb-0",children:e.jsx(k,{institution:d.institution,student:d.student,exam:n,schedules:d.schedules})},d.student?.id||f),t[7]=n,t[8]=p):p=t[8],i=c.map(p),t[4]=c,t[5]=n,t[6]=i}else i=t[6];let r;t[9]!==i?(r=e.jsx("div",{className:"bg-white min-h-screen text-black print:bg-transparent p-4",children:i}),t[9]=i,t[10]=r):r=t[10];let l;return t[11]!==a||t[12]!==r?(l=e.jsxs(e.Fragment,{children:[a,m,r]}),t[11]=a,t[12]=r,t[13]=l):l=t[13],l}function w(){const s=setTimeout(_,600);return()=>clearTimeout(s)}function _(){window.print()}j.layout=s=>e.jsx(e.Fragment,{children:s});export{j as default};
