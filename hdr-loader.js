'use strict';
// Optional generated registry: never overwrite existing HDR data during installation.
(() => {
 const run=()=>{const script=document.createElement('script');script.src='hdr.js';document.head.append(script);};
 if(window.SWEET_HDR_V1){run();return;}
 const data=document.createElement('script');data.src='assets/foglab-hdr-data.js';data.onload=run;data.onerror=run;document.head.append(data);
})();
