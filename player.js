/* jawrab player — JP
   مشغل كامل: تحكم مخصص، جودات، ترجمة، إعلانات VAST، شاشة عائمة، قفل، تحميل... */
(function(){
if(window.JP) return;

var CORS_PROXY='https://calm-frost-26fb.jawrab.workers.dev/?url=';
var REPORT_URL='https://formspree.io/f/maqkwjqv';

/* ───────────── CSS ───────────── */
var CSS=`
#jp{position:fixed;inset:0;z-index:300;background:#0d0f1f;display:none;color:#fff;direction:rtl;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
#jp.on{display:block}
#jp *{-webkit-tap-highlight-color:transparent}
#jp button{font-family:inherit;color:inherit;border:none;background:none;cursor:pointer}
.jp-main{position:absolute;inset:0;overflow-y:auto;-webkit-overflow-scrolling:touch}
.jp-wrap{position:relative;width:100%;background:#000;aspect-ratio:16/9;max-height:70vh;overflow:hidden;direction:ltr;touch-action:manipulation;user-select:none;-webkit-user-select:none}
.jp-wrap video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000}
.jp-wrap.fs{position:fixed;inset:0;width:100vw;height:100vh;max-height:none;aspect-ratio:auto!important;z-index:2147483000}
.jp-wrap.stretch video{object-fit:fill}

/* top bar */
.jp-top{position:absolute;top:0;left:0;right:0;display:flex;align-items:center;gap:8px;padding:8px 10px;background:linear-gradient(rgba(0,0,0,.75),transparent);z-index:20;transition:opacity .3s;direction:ltr}
.jp-tt{flex:1;font-size:.85em;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;direction:rtl;text-align:right}
.jp-ib{width:36px;height:36px;border-radius:50%;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;font-size:.9em;flex-shrink:0}
.jp-ib:active{background:rgba(255,255,255,.25)}
.jp-wrap.fs .jp-top{display:none}

/* controls */
.jp-ctrl{position:absolute;left:0;right:0;bottom:0;padding:0 12px 30px;background:linear-gradient(to top,rgba(0,0,0,.75),transparent);z-index:20;transition:opacity .3s;padding-top:28px}
.jp-row{display:flex;align-items:center;justify-content:space-between}
.jp-time{font-size:.98em;font-weight:600;background:rgba(0,0,0,.4);padding:5px 12px;border-radius:14px;text-shadow:0 1px 2px #000}
.jp-btns{display:flex;gap:10px;align-items:center}
.jp-cb{width:46px;height:46px;border-radius:50%;background:rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center;font-size:1.2em;font-weight:700}
.jp-cb:active{background:rgba(255,255,255,.32);transform:scale(.92)}
.jp-cb span{font-size:.62em}
.jp-wrap.hide .jp-ctrl,.jp-wrap.hide .jp-top,.jp-wrap.hide .jp-fsbar{opacity:0;pointer-events:none}
.jp-wrap.fs .jp-ctrl{padding-bottom:calc(32px + env(safe-area-inset-bottom))}
/* المساحات الفارغة في الشريط العلوي والسفلي لا تبتلع اللمس: تبقى مساحة حرة للنقر (إيقاف/تشغيل، نقر مزدوج) */
.jp-top,.jp-ctrl{pointer-events:none}
.jp-top button,.jp-ctrl button,.jp-ctrl .jp-time{pointer-events:auto}
.jp-wrap.hide .jp-top button,.jp-wrap.hide .jp-ctrl button,.jp-wrap.hide .jp-ctrl .jp-time{pointer-events:none}
/* أزرار أصغر عندما يكون ارتفاع المشغّل قصيراً */
.jp-wrap.sm .jp-top{padding:4px 8px}
.jp-wrap.sm .jp-ib{width:30px;height:30px;font-size:.8em}
.jp-wrap.sm .jp-ctrl{padding:10px 10px 20px}
.jp-wrap.sm .jp-cb{width:38px;height:38px;font-size:1.02em}
.jp-wrap.sm .jp-time{padding:3px 10px;font-size:.88em}
.jp-wrap.sm .jp-btns{gap:8px}

/* progress */
.jp-prog{position:absolute;left:0;right:0;bottom:0;height:9px;background:rgba(255,255,255,.2);z-index:21;transition:height .35s cubic-bezier(.4,0,.2,1)}
.jp-wrap.hide .jp-prog{height:3px}
.jp-wrap .jp-prog.act{height:13px;transition-duration:.15s}
.jp-bar{height:100%;width:0;background:#ff375f;position:relative}
.jp-bar::after{content:"";position:absolute;right:-6px;top:50%;width:13px;height:13px;border-radius:50%;background:#ff375f;transform:translateY(-50%) scale(0);transition:transform .15s}
.jp-prog.act .jp-bar::after{transform:translateY(-50%) scale(1)}
.jp-touch{position:absolute;left:0;right:0;bottom:0;height:30px;z-index:22;touch-action:none}
.jp-tp{position:absolute;bottom:calc(100% + 12px);transform:translateX(-50%);background:rgba(0,0,0,.75);padding:4px 10px;border-radius:12px;font-size:.8em;opacity:0;pointer-events:none;white-space:nowrap}
.jp-pl{position:absolute;bottom:100%;width:2px;height:16px;background:#fff;transform:translateX(-50%);opacity:0}
.jp-prog.act .jp-tp,.jp-prog.act .jp-pl{opacity:1}

/* indicators */
.jp-pulse{position:absolute;top:50%;left:50%;width:80px;height:80px;margin:-40px 0 0 -40px;border-radius:50%;background:rgba(255,255,255,.28);pointer-events:none;display:none;z-index:15}
.jp-pulse.go{display:block;animation:jpP .6s ease-out forwards}
@keyframes jpP{from{transform:scale(.7);opacity:.9}to{transform:scale(1.6);opacity:0}}
.jp-jump{position:absolute;top:50%;margin-top:-18px;background:rgba(0,0,0,.65);padding:7px 14px;border-radius:20px;font-weight:700;font-size:.85em;opacity:0;pointer-events:none;z-index:15}
.jp-jf{right:18px}.jp-jb{left:18px}
.jp-jump.go{animation:jpJ .8s}
@keyframes jpJ{0%,100%{opacity:0;transform:scale(.85)}40%,60%{opacity:.95;transform:scale(1.05)}}
.jp-badge{position:absolute;top:18%;left:50%;transform:translateX(-50%);background:rgba(0,0,0,.65);border:1px solid rgba(255,255,255,.2);padding:7px 18px;border-radius:24px;font-weight:800;display:none;z-index:15}
.jp-badge i{color:#ff375f;margin-left:6px}
.jp-err{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,.78);padding:16px 24px;border-radius:12px;text-align:center;display:none;z-index:30;direction:rtl}
.jp-err i{font-size:2em;color:#ffeb3b;margin-bottom:8px;display:block}
.jp-spin{position:absolute;top:50%;left:50%;width:42px;height:42px;margin:-21px 0 0 -21px;border:4px solid rgba(255,255,255,.25);border-top-color:#ff375f;border-radius:50%;animation:jpS 1s linear infinite;display:none;z-index:14;pointer-events:none}
@keyframes jpS{to{transform:rotate(360deg)}}

/* subtitles */
.jp-sub{position:absolute;left:5%;right:5%;bottom:14%;text-align:center;pointer-events:none;z-index:12;display:none;direction:rtl}
.jp-sub span{display:inline-block;color:var(--sc,#fff);font-family:var(--sf,system-ui,sans-serif);font-size:var(--ss,16px);font-weight:700;line-height:1.5;text-shadow:var(--sh,0 2px 8px #000);padding:3px 10px;white-space:pre-line;max-width:100%}
.jp-wrap.fs .jp-sub{font-size:1.6em;bottom:16%}
.jp-wrap.fs .jp-sub span{font-size:calc(var(--ss,16px)*1.5)}

/* fullscreen extras bar */
.jp-fsbar{display:none;position:absolute;top:0;left:0;right:0;z-index:25;padding:calc(env(safe-area-inset-top) + 8px) 10px 6px;align-items:flex-start;gap:6px;transition:opacity .3s}
.jp-wrap.fs .jp-fsbar{display:flex}
.jp-fsx{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;flex:1}
.jp-fsx::-webkit-scrollbar{display:none}
.jp-pill{flex-shrink:0;background:rgba(255,255,255,.14);padding:7px 13px;border-radius:20px;font-size:.78em;font-weight:600;text-shadow:0 1px 3px #000;white-space:nowrap;display:inline-flex;gap:5px;align-items:center;transition:opacity .2s,transform .2s,max-width .2s,padding .2s}
.jp-pill:active{background:rgba(255,255,255,.3)}
.jp-pill.on{background:rgba(255,55,95,.4)}
.jp-fsx .jp-pill{max-width:0;padding-left:0;padding-right:0;opacity:0;transform:scale(.7);overflow:hidden;pointer-events:none}
.jp-fsx.open .jp-pill{max-width:160px;padding-left:13px;padding-right:13px;opacity:1;transform:none;pointer-events:auto}
#fsMore{font-size:1.1em;padding:8px 12px}

/* ads */
.jp-ad{position:absolute;inset:0;background:#000;z-index:40;display:none;align-items:center;justify-content:center;cursor:pointer}
.jp-ad.on{display:flex}
.jp-ad video{width:100%;height:100%;object-fit:contain;pointer-events:none}
.jp-ad::before,.jp-ad::after{content:"";position:absolute;left:0;right:0;pointer-events:none;z-index:1}
.jp-ad::before{top:0;height:84px;background:linear-gradient(rgba(0,0,0,.62),transparent)}
.jp-ad::after{bottom:0;height:120px;background:linear-gradient(transparent,rgba(0,0,0,.72))}
.jp-adtop{position:absolute;top:12px;left:14px;right:14px;z-index:2;display:flex;align-items:center;justify-content:space-between;direction:rtl;pointer-events:none}
.jp-adl{display:inline-flex;align-items:center;gap:7px;background:rgba(255,255,255,.14);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.18);color:#fff;padding:5px 12px 5px 11px;border-radius:99px;font-size:.72em;font-weight:700;letter-spacing:.2px}
.jp-adl i{width:7px;height:7px;border-radius:50%;background:#ffb020;box-shadow:0 0 0 0 rgba(255,176,32,.7);animation:jpAdDot 1.6s infinite}
@keyframes jpAdDot{70%{box-shadow:0 0 0 7px rgba(255,176,32,0)}100%{box-shadow:0 0 0 0 rgba(255,176,32,0)}}
.jp-adt{background:rgba(0,0,0,.45);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:#e8eaf2;padding:5px 11px;border-radius:99px;font-size:.72em;font-variant-numeric:tabular-nums;direction:ltr}
.jp-adt:empty{display:none}
.jp-adc{position:absolute;bottom:22px;right:14px;z-index:2;background:rgba(255,255,255,.12);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.14);color:#dfe3ef;padding:8px 14px;border-radius:99px;font-size:.76em;direction:rtl}
.jp-adc:empty{display:none}
.jp-ads{position:absolute;bottom:22px;right:14px;z-index:3;display:none;align-items:center;gap:9px;direction:rtl;background:rgba(255,255,255,.94)!important;color:#0b1020!important;border:0!important;padding:9px 18px;border-radius:99px;font:inherit;font-size:.82em;font-weight:800;box-shadow:0 8px 24px rgba(0,0,0,.45);cursor:pointer;transition:transform .15s,background .2s,opacity .2s}
.jp-ads.on{display:inline-flex;animation:jpAdIn .35s cubic-bezier(.2,.9,.3,1.2)}
.jp-ads:active{transform:scale(.95)}
.jp-ads.wait{background:rgba(255,255,255,.14)!important;color:#fff!important;border:1px solid rgba(255,255,255,.2)!important;box-shadow:none;cursor:default;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
.jp-ads.wait .fa-forward-step{display:none}
.jp-ads .rg{display:none;width:20px;height:20px;position:relative}
.jp-ads.wait .rg{display:block}
.jp-ads .rg svg{width:20px;height:20px;transform:rotate(-90deg)}
.jp-ads .rg circle{fill:none;stroke-width:3}
.jp-ads .rg .t{stroke:rgba(255,255,255,.25)}
.jp-ads .rg .r{stroke:#fff;stroke-linecap:round;stroke-dasharray:50.3;stroke-dashoffset:0;transition:stroke-dashoffset 1s linear}
@keyframes jpAdIn{from{opacity:0;transform:translateY(10px) scale(.92)}to{opacity:1;transform:none}}
.jp-cta{position:absolute;bottom:22px;left:14px;z-index:3;display:none;align-items:center;gap:8px;direction:rtl;background:linear-gradient(135deg,#ff4757,#ff2d6f)!important;color:#fff;border:0!important;border-radius:99px;padding:10px 20px;font:inherit;font-size:.85em;font-weight:800;box-shadow:0 8px 26px rgba(255,45,111,.45);cursor:pointer}
.jp-cta.on{display:inline-flex;animation:jpCta 2.2s ease-in-out infinite}
.jp-cta::after{content:"\\f060";font-family:"Font Awesome 6 Free","Font Awesome 5 Free";font-weight:900;font-size:.85em}
@keyframes jpCta{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
.jp-adp{position:absolute;left:0;right:0;bottom:0;height:3px;background:rgba(255,255,255,.18);z-index:3;direction:ltr}
.jp-adp b{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffb020,#ff4757);border-radius:0 3px 3px 0;transition:width .25s linear}
.jp-wrap.sm .jp-adtop{top:8px;left:8px;right:8px}.jp-wrap.sm .jp-ads,.jp-wrap.sm .jp-adc{bottom:12px;right:8px;padding:6px 12px;font-size:.7em}.jp-wrap.sm .jp-cta{bottom:12px;left:8px;padding:7px 14px;font-size:.72em}

/* lock */
.jp-lock{position:absolute;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.01);touch-action:none}
.jp-lock.on{display:flex}
.jp-lh{position:absolute;top:30%;background:rgba(0,0,0,.75);padding:9px 18px;border-radius:20px;font-size:.82em;opacity:0;transition:opacity .3s;pointer-events:none;direction:rtl}
.jp-lh.on{opacity:1}
.jp-unl{background:rgba(255,55,95,.94)!important;padding:13px 26px;border-radius:30px;font-weight:700;display:none;box-shadow:0 4px 20px rgba(0,0,0,.5)}
.jp-unl.on{display:block}

/* autoplay next */
.jp-next{position:absolute;inset:0;background:rgba(0,0,0,.78);z-index:50;display:none;flex-direction:column;align-items:center;justify-content:center;gap:12px;direction:rtl}
.jp-next.on{display:flex}
.jp-ring{position:relative;width:72px;height:72px;display:flex;align-items:center;justify-content:center}
.jp-ring svg{position:absolute;inset:0;transform:rotate(-90deg)}
.jp-ring .t{fill:none;stroke:rgba(255,255,255,.18);stroke-width:5}
.jp-ring .r{fill:none;stroke:#ff375f;stroke-width:5;stroke-dasharray:201;stroke-dashoffset:0;transition:stroke-dashoffset 1s linear;stroke-linecap:round}
.jp-ring span{font-size:1.6em;font-weight:800;position:relative}
.jp-nb{display:flex;gap:10px}
.jp-nb button{padding:9px 20px;border-radius:12px;background:rgba(255,255,255,.14);font-size:.88em}
.jp-nb button.p{background:rgba(255,55,95,.25);border:1px solid #ff375f!important;color:#ff375f;font-weight:700}
#jpNL{font-size:.88em;color:#ddd;text-align:center;padding:0 16px}

/* below the wrap */
.jp-wrap{z-index:2}
.jp-pbg{position:absolute;top:0;left:0;right:0;height:620px;background-size:cover;background-position:center top;opacity:.6;filter:blur(4px);-webkit-mask-image:linear-gradient(#000 0%,#000 30%,transparent 100%);mask-image:linear-gradient(#000 0%,#000 30%,transparent 100%);pointer-events:none;z-index:0}
.jp-bar2,.jp-slot{position:relative;z-index:1}
.jp-bar2{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;padding:14px 14px 6px;max-width:900px;margin:auto}
.jp-bar2::-webkit-scrollbar{display:none}
.jp-bar2 .jp-pill{flex-direction:column;justify-content:center;gap:6px;padding:11px 2px 9px;border-radius:14px;font-size:.72em;font-weight:600;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.09);color:#dce3f0;text-shadow:none;min-width:0}
.jp-bar2 .jp-pill i{font-size:1.45em;line-height:1}
.jp-bar2 .jp-pill:active{background:rgba(255,255,255,.18)}
.jp-bar2 .jp-pill.on{background:rgba(255,55,95,.22);border-color:rgba(255,55,95,.5);color:#ff7a93}
.jp-slot{padding:6px 14px 40px;max-width:900px;margin:auto}

/* embed */
#jp.embed #jpClose,#jp.embed #jpMin,#jp.embed .jp-bar2,#jp.embed .jp-slot,#jp.embed .jp-pbg{display:none!important}
#jp.embed .jp-wrap{position:fixed;inset:0;width:100%;height:100%;max-height:none;aspect-ratio:auto}
/* mini */
#jp.mini{inset:auto;top:0;left:0;width:0;height:0;overflow:visible;background:transparent}
#jp.mini .jp-main{position:static;overflow:visible}
#jp.mini .jp-pbg,#jp.mini .jp-bar2,#jp.mini .jp-slot,#jp.mini .jp-top,#jp.mini .jp-ctrl,#jp.mini .jp-fsbar,#jp.mini .jp-sub,#jp.mini .jp-jump{display:none!important}
#jp.mini .jp-wrap{position:fixed;left:12px;top:calc(100vh - 230px);width:240px;height:135px;max-height:none;aspect-ratio:auto;border-radius:14px;z-index:2147483000;box-shadow:0 12px 40px rgba(0,0,0,.85),0 0 0 1px rgba(255,255,255,.12);cursor:grab;touch-action:none}
#jp.mini .jp-prog{height:3px}
.jp-mb{display:none;position:absolute;inset:0;z-index:30;background:rgba(0,0,0,.4);align-items:center;justify-content:space-around;opacity:0;transition:opacity .2s}
#jp.mini .jp-mb{display:flex}
#jp.mini .jp-mb.show{opacity:1}
.jp-mb button{width:38px;height:38px;border-radius:50%;background:rgba(0,0,0,.6);font-size:.9em;pointer-events:none}
#jp.mini .jp-mb.show button{pointer-events:auto}
.jp-mb #mbC{background:rgba(180,20,20,.8)}

/* glass modal */
.jp-modal{position:fixed;inset:0;z-index:2147483600;background:rgba(0,0,0,.5);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:14px;direction:rtl;animation:jpF .2s}
@keyframes jpF{from{opacity:0}to{opacity:1}}
.jp-box{background:rgba(10,14,34,.9);backdrop-filter:blur(30px) saturate(1.8);border:1px solid rgba(255,255,255,.13);border-radius:20px;width:100%;max-width:380px;max-height:84vh;display:flex;flex-direction:column;box-shadow:0 20px 60px rgba(0,0,0,.7);overflow:hidden}
.jp-bh{display:flex;align-items:center;justify-content:space-between;padding:13px 16px;border-bottom:1px solid rgba(255,255,255,.08);font-weight:700;font-size:.92em}
.jp-bh i{color:#ff4757;margin-left:6px}
.jp-x{width:30px;height:30px;border-radius:50%;background:rgba(255,255,255,.09)}
.jp-bb{padding:12px 14px 16px;overflow-y:auto;display:flex;flex-direction:column;gap:8px}
.jp-opt{display:flex;align-items:center;gap:10px;width:100%;text-align:right;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08)!important;padding:12px 14px;border-radius:12px;font-size:.88em;font-weight:600}
.jp-opt:active{background:rgba(255,255,255,.14)}
.jp-opt.on{background:rgba(255,55,95,.2);border-color:rgba(255,55,95,.5)!important;color:#ff375f}
.jp-opt .v{margin-right:auto;font-size:.8em;color:#aaa;font-weight:500}
.jp-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.jp-grid .jp-opt{justify-content:center;padding:12px 4px}
.jp-line{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:.85em}
.jp-line .ct{display:flex;align-items:center;gap:8px}
.jp-line .ct button{width:32px;height:32px;border-radius:50%;background:rgba(255,255,255,.12);font-size:1.1em}
.jp-line .ct b{min-width:44px;text-align:center}
.jp-sel{background:rgba(255,255,255,.1);color:#fff;border:none;border-radius:8px;padding:6px 8px;font-size:.82em;max-width:170px;outline:none}
.jp-sel option{background:#1a1a2e}
.jp-cols{display:flex;gap:8px}
.jp-cols i{width:26px;height:26px;border-radius:50%;border:2px solid rgba(255,255,255,.25);cursor:pointer;display:block}
.jp-cols i.on{border-color:#fff;transform:scale(1.2)}
.jp-pg{height:8px;background:rgba(255,255,255,.1);border-radius:6px;overflow:hidden}
.jp-pg div{height:100%;width:0;background:linear-gradient(90deg,#ff4757,#ff375f);transition:width .3s}
.jp-st{font-size:.8em;color:#ccc;text-align:center;min-height:1.2em}
.jp-dlc{position:fixed;top:90px;left:14px;width:60px;height:60px;border-radius:50%;background:conic-gradient(#ff4757 var(--p,0%),rgba(255,255,255,.14) 0);z-index:2147483640;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 20px rgba(0,0,0,.6);cursor:grab;touch-action:none;user-select:none}
.jp-dlc:before{content:"";position:absolute;inset:4px;border-radius:50%;background:#1a1a2e}
.jp-dlc{transition:opacity .18s,transform .18s}.jp-dlc.hid{opacity:0;transform:scale(.3);pointer-events:none}.jp-dlc.pop{animation:jpPop .35s cubic-bezier(.2,.9,.3,1.4)}@keyframes jpPop{0%{transform:scale(.3)}100%{transform:scale(1)}}
.jp-dlc .n{position:relative;font-weight:800;font-size:.72em;color:#fff}
.jp-dlt{position:fixed;left:50%;bottom:34px;width:64px;height:64px;margin-left:-32px;border-radius:50%;background:rgba(30,30,45,.92);border:2px solid rgba(255,255,255,.25);color:#fff;display:grid;place-items:center;font-size:1.3em;z-index:2147483639;opacity:0;transform:translateY(30px) scale(.8);transition:all .2s;pointer-events:none}
.jp-dlt.on{opacity:1;transform:none}.jp-dlt.hot{transform:scale(1.25);background:#ff4757;border-color:#ff4757}
#jpToast{position:fixed;bottom:90px;left:50%;transform:translateX(-50%);background:rgba(14,18,38,.97);padding:9px 20px;border-radius:22px;font-size:.82em;z-index:2147483647;border:1px solid rgba(255,255,255,.1);opacity:0;transition:opacity .25s;pointer-events:none;direction:rtl;white-space:nowrap;color:#fff;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
#jpToast.on{opacity:1}
#jpToast.top{bottom:auto;top:calc(12px + env(safe-area-inset-top));font-size:.72em;padding:6px 14px;max-width:88%;white-space:normal;text-align:center;line-height:1.5}
.jp-yt{position:absolute;inset:0;overflow:hidden;background:#000;display:none;pointer-events:none}
.jp-yt iframe{position:absolute;left:0;top:-60px;width:100%;height:calc(100% + 120px);border:0;pointer-events:none}
.jp-wrap.ytcc .jp-yt iframe{top:-60px;height:calc(100% + 60px)}
.jp-wrap.yt .jp-yt{display:block}.jp-wrap.yt #jpVid{visibility:hidden}
.jp-wrap.nat{background:transparent!important}.jp-wrap.nat #jpVid{visibility:hidden}
#jp.np{background:none!important}
#jp.np::before{content:"";position:absolute;inset:0;background:#0d0f1f;pointer-events:none;clip-path:polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,var(--hx,0px) var(--hy,0px),var(--hx,0px) calc(var(--hy,0px) + var(--hh,0px)),calc(var(--hx,0px) + var(--hw,0px)) calc(var(--hy,0px) + var(--hh,0px)),calc(var(--hx,0px) + var(--hw,0px)) var(--hy,0px),var(--hx,0px) var(--hy,0px))}
html.dznp,html.dznp body{background:transparent!important}html.dznp body>*:not(#jp){visibility:hidden!important}
`;

/* ───────────── DOM ───────────── */
var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);

var st2=document.createElement('style');st2.textContent=`
.jp-bar2{grid-template-columns:repeat(6,1fr)!important;gap:6px!important}
.jp-note{position:fixed;top:12px;left:50%;width:min(92vw,420px);transform:translate(-50%,-130%);z-index:2147483646;display:flex;gap:12px;align-items:flex-start;padding:14px;border-radius:18px;background:rgba(18,20,42,.96);backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,.14);box-shadow:0 14px 40px rgba(0,0,0,.6);direction:rtl;color:#fff;transition:transform .4s cubic-bezier(.2,.9,.3,1.1)}
.jp-note.on{transform:translate(-50%,0)}
.jp-note .ic{width:38px;height:38px;border-radius:50%;background:rgba(46,213,115,.18);color:#2ed573;display:grid;place-items:center;flex:none}
.jp-note .tx{flex:1;min-width:0}.jp-note .tx b{display:block;font-size:.92em}.jp-note .tx>span{display:block;font-size:.78em;color:#a5abc4;margin-top:2px;word-break:break-word}
.jp-note .bt{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}.jp-note .bt button{background:rgba(255,255,255,.1);border-radius:12px;padding:7px 12px;font-size:.78em;font-weight:700;color:#fff}.jp-note .bt button:first-child{background:#ff4757}
.jp-note .x{width:28px;height:28px;border-radius:50%;background:rgba(255,255,255,.08);color:#ccc;flex:none}
.jp-snap{position:absolute;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;pointer-events:none;background:rgba(0,0,0,.18);animation:jpF .15s}
.jp-snap>div{display:flex;align-items:center;gap:11px;padding:13px 22px;border-radius:99px;background:rgba(10,12,24,.78);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.18);color:#fff;font-weight:600;font-size:.92em;box-shadow:0 10px 30px rgba(0,0,0,.45);animation:jpSnIn .28s cubic-bezier(.2,.9,.3,1.25)}
.jp-snap i{font-size:1.15em;color:#ff4757;animation:jpSnP .8s ease-in-out infinite}
@keyframes jpSnIn{from{opacity:0;transform:scale(.8) translateY(10px)}to{opacity:1;transform:none}}
@keyframes jpSnP{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.25);opacity:.6}}
@media (orientation:landscape){.jp-shot{max-height:42vh}}
.jp-flash{position:absolute;inset:0;background:#fff;z-index:40;pointer-events:none;animation:jpFl .45s ease-out both}@keyframes jpFl{0%{opacity:.85}100%{opacity:0}}
.jp-cm{display:none;padding:2px 14px 0;max-width:900px;margin:auto;position:relative;z-index:1}
#jp.mini .jp-cm,#jp.embed .jp-cm{display:none!important}
.jp-cmw{position:relative;width:100%;min-height:68px;border-radius:16px;background:linear-gradient(135deg,rgba(255,255,255,.09),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.09);overflow:hidden;cursor:pointer}
.jp-cmi{display:flex;gap:10px;align-items:center;padding:11px 12px;direction:rtl;animation:cmIn .55s cubic-bezier(.2,.9,.3,1) both}
.jp-cmi.out{animation:cmOut .3s ease-in both;position:absolute;inset:0}
.jp-cmi.empty{color:#9aa0b8;font-size:.82em;justify-content:center;gap:8px;min-height:44px}
@keyframes cmIn{from{opacity:0;transform:translateY(22px) scale(.97);filter:blur(5px)}to{opacity:1;transform:none;filter:none}}
@keyframes cmOut{to{opacity:0;transform:translateY(-18px) scale(.98);filter:blur(4px)}}
.jp-cav{width:38px;height:38px;border-radius:50%;background:#ff4757;display:grid;place-items:center;font-weight:800;overflow:hidden;flex:none;font-size:.9em}
.jp-cav img{width:100%;height:100%;object-fit:cover}
.jp-cb2{flex:1;min-width:0}
.jp-cn{font-size:.78em;color:#aab0c8;display:flex;gap:6px;align-items:center}
.jp-cn b{color:#fff;max-width:45%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.jp-ct{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:.88em;line-height:1.5;color:#eef1fa;word-break:break-word}
.jp-tc{background:rgba(255,71,87,.18);color:#ff8a96;border-radius:10px;padding:1px 8px;font-size:.9em;font-weight:700}
.jp-lk{display:flex;flex-direction:column;align-items:center;gap:2px;font-size:.72em;color:#aab0c8;flex:none;min-width:34px;padding:4px}
.jp-lk i{font-size:1.25em}.jp-lk.on{color:#ff4757}.jp-lk.on i{animation:cmPop .35s}
@keyframes cmPop{40%{transform:scale(1.5)}}
.jp-th{width:44px;height:44px;border-radius:9px;object-fit:cover;flex:none}
.jp-dots{position:absolute;bottom:5px;left:0;right:0;display:flex;gap:4px;justify-content:center;pointer-events:none}
.jp-dots i{width:4px;height:4px;border-radius:2px;background:rgba(255,255,255,.25);transition:all .3s}.jp-dots i.on{width:14px;background:#ff4757}
.jp-ca{display:flex;gap:12px;margin-top:5px}.jp-ca button{font-size:.74em;color:#8f93aa;display:inline-flex;gap:5px;align-items:center}.jp-ca button:active{color:#fff}
.jp-rp{margin-right:34px;padding-right:10px;border-right:2px solid rgba(255,255,255,.1)}
.jp-ref{display:flex;gap:10px;align-items:center;margin-top:7px;padding:6px;border-radius:12px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.08);cursor:pointer}
.jp-ref img{width:34px;height:50px;border-radius:7px;object-fit:cover;background:#222;flex:none}.jp-ref div{flex:1;min-width:0}.jp-ref b{display:block;font-size:.82em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.jp-ref span{font-size:.7em;color:#9aa0b8}.jp-ref>i{color:#667;font-size:.8em}
.jp-si{width:100%;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);border-radius:12px;color:#fff;padding:9px 12px;font:inherit;font-size:.86em;margin-bottom:6px;direction:rtl}
.jp-sr{max-height:190px;overflow-y:auto;display:flex;flex-direction:column;gap:6px;margin-bottom:8px}
.jp-sri{display:flex;gap:10px;align-items:center;padding:6px;border-radius:12px;background:rgba(255,255,255,.06);cursor:pointer}.jp-sri img{width:32px;height:46px;border-radius:6px;object-fit:cover}.jp-sri b{display:block;font-size:.82em}.jp-sri span{font-size:.7em;color:#9aa0b8}
.jp-cl{max-height:40vh!important}
.jp-cl{display:flex;flex-direction:column;gap:10px;max-height:46vh;overflow-y:auto;padding:2px}
.jp-ci{display:flex;gap:10px;align-items:flex-start}
.jp-ci .jp-ct{-webkit-line-clamp:unset;display:block}
.jp-ci img.shot{display:block;margin-top:6px;max-width:100%;max-height:150px;border-radius:10px;cursor:pointer}
.jp-cmf{display:flex;gap:8px;align-items:flex-end;border-top:1px solid rgba(255,255,255,.08);padding-top:10px}
.jp-cmf textarea{flex:1;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);border-radius:14px;color:#fff;padding:9px 12px;resize:none;font:inherit;font-size:.88em;max-height:90px;direction:rtl}
.jp-sd{width:40px;height:40px;border-radius:50%;background:#ff4757;color:#fff;flex:none}
.jp-sc{display:inline-flex;gap:6px;align-items:center;font-size:.76em;padding:5px 10px;border-radius:14px;background:rgba(255,255,255,.08);color:#cfd4e6}
.jp-sc.on{background:rgba(255,71,87,.2);color:#ff8a96}
.jp-shot{width:100%;border-radius:14px;display:block;background:#000;max-height:34vh;object-fit:contain}
.jp-sg{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.jp-sg button{display:flex;flex-direction:column;gap:5px;align-items:center;padding:11px 2px;border-radius:14px;background:rgba(255,255,255,.07);font-size:.74em;font-weight:600;color:#fff}
.jp-sg button i{font-size:1.2em;color:#ff4757}
`;document.head.appendChild(st2);

var root=document.createElement('div');root.id='jp';
root.innerHTML=`
<div class="jp-main" id="jpMain">
 <div class="jp-wrap" id="jpWrap">
  <video id="jpVid" playsinline webkit-playsinline></video>
  <div class="jp-yt" id="jpYT"></div>
  <div class="jp-spin" id="jpSpin"></div>
  <div class="jp-sub" id="jpSub"><span id="jpSubT"></span></div>
  <div class="jp-pulse" id="jpPulse"></div>
  <div class="jp-jump jp-jf" id="jpJF">+10s</div>
  <div class="jp-jump jp-jb" id="jpJB">-10s</div>
  <div class="jp-badge" id="jpBadge"><i class="fas fa-forward"></i>2×</div>
  <div class="jp-top" id="jpTop">
    <button class="jp-ib" id="jpClose" title="إغلاق"><i class="fas fa-times"></i></button>
    <div class="jp-tt" id="jpTT"></div>
    <button class="jp-ib" id="jpMin" title="تصغير"><i class="fas fa-chevron-down"></i></button>
  </div>
  <div class="jp-fsbar" id="jpFsBar">
    <button class="jp-pill" id="fsMore"><i class="fas fa-ellipsis-vertical"></i></button>
    <div class="jp-fsx" id="fsX">
      <button class="jp-pill" data-a="heart"><i class="far fa-heart"></i><span>أضف</span></button>
      <button class="jp-pill" data-a="lock"><i class="fas fa-lock"></i>قفل</button>
      <button class="jp-pill" data-a="loop"><i class="fas fa-redo"></i><span>تكرار</span></button>
      <button class="jp-pill" data-a="speed"><i class="fas fa-gauge-high"></i><span id="fsSp">السرعة</span></button>
      <button class="jp-pill" data-a="qual" id="fsQ" style="display:none"><i class="fas fa-layer-group"></i>الجودة</button>
      <button class="jp-pill" data-a="audio" id="fsAU" style="display:none"><i class="fas fa-language"></i>الصوت</button>
      <button class="jp-pill" data-a="sub" id="fsS" style="display:none"><i class="fas fa-closed-captioning"></i>ترجمة</button>
      <button class="jp-pill" data-a="dl"><i class="fas fa-download"></i>تحميل</button>
      <button class="jp-pill" data-a="shot"><i class="fas fa-camera"></i>لقطة</button>
   <button class="jp-pill" data-a="share"><i class="fas fa-share-nodes"></i>مشاركة</button>
      <button class="jp-pill" data-a="report"><i class="fas fa-flag"></i>إبلاغ</button>
    </div>
  </div>
  <div class="jp-ctrl" id="jpCtrl"><div class="jp-row">
    <span class="jp-time" id="jpTime">00:00 / 00:00</span>
    <div class="jp-btns">
      <button class="jp-cb" id="jpMute"><i class="fas fa-volume-up"></i></button>
      <button class="jp-cb" id="jpQ" style="display:none"><span id="jpQL">HD</span></button>
      <button class="jp-cb" id="jpAU" style="display:none"><i class="fas fa-language"></i></button>
      <button class="jp-cb" id="jpCC" style="display:none"><i class="fas fa-closed-captioning"></i></button>
      <button class="jp-cb" id="jpStr" style="display:none"><i class="fas fa-expand-alt"></i></button>
      <button class="jp-cb" id="jpFs"><i class="fas fa-expand"></i></button>
    </div></div></div>
  <div class="jp-prog" id="jpProg"><div class="jp-bar" id="jpBar"></div><div class="jp-tp" id="jpTP">00:00</div><div class="jp-pl" id="jpPL"></div></div>
  <div class="jp-touch" id="jpTouch"></div>
  <div class="jp-err" id="jpErr"><i class="fas fa-triangle-exclamation"></i><div>تعذر تشغيل الفيديو</div></div>
  <div class="jp-ad" id="jpAd"><video id="jpAdV" playsinline webkit-playsinline></video><div class="jp-adtop"><span class="jp-adl"><i></i>إعلان</span><span class="jp-adt" id="jpAdT"></span></div><div class="jp-adc" id="jpAdC"></div><button class="jp-cta" id="jpAdCta"></button><button class="jp-ads" id="jpAdS"><span class="rg"><svg viewBox="0 0 20 20"><circle class="t" cx="10" cy="10" r="8"/><circle class="r" id="jpAdR" cx="10" cy="10" r="8"/></svg></span><span id="jpAdSt">تخطي الإعلان</span><i class="fas fa-forward-step"></i></button><div class="jp-adp"><b id="jpAdPB"></b></div></div>
  <div class="jp-lock" id="jpLock"><div class="jp-lh" id="jpLH">الشاشة مقفلة — انقر لإظهار زر الفتح</div><button class="jp-unl" id="jpUnl"><i class="fas fa-lock-open"></i> فتح الشاشة</button></div>
  <div class="jp-next" id="jpNext"><div class="jp-ring"><svg viewBox="0 0 72 72"><circle class="t" cx="36" cy="36" r="32"/><circle class="r" id="jpRing" cx="36" cy="36" r="32"/></svg><span id="jpNum">5</span></div><div id="jpNL"></div><div class="jp-nb"><button id="jpNC">إلغاء</button><button class="p" id="jpNP">تشغيل الآن</button></div></div>
  <div class="jp-mb" id="jpMB"><button id="mbX"><i class="fas fa-expand-alt"></i></button><button id="mbP"><i class="fas fa-pause"></i></button><button id="mbC"><i class="fas fa-times"></i></button></div>
 </div>
 <div class="jp-pbg" id="jpIBG"></div>
 <div class="jp-bar2">
   <button class="jp-pill" data-a="heart"><i class="far fa-heart"></i><span>المفضلة</span></button>
   <button class="jp-pill" data-a="dl"><i class="fas fa-download"></i>تحميل</button>
   <button class="jp-pill" data-a="shot"><i class="fas fa-camera"></i>لقطة</button>
   <button class="jp-pill" data-a="share"><i class="fas fa-share-nodes"></i>مشاركة</button>
   <button class="jp-pill" data-a="report"><i class="fas fa-flag"></i>إبلاغ</button>
   <button class="jp-pill" data-a="more"><i class="fas fa-bars"></i>المزيد</button>
 </div>
 <div class="jp-cm" id="jpCm"></div>
 <div class="jp-slot" id="jpSlot"></div>
</div>`;
document.body.appendChild(root);
var toastEl=document.createElement('div');toastEl.id='jpToast';document.body.appendChild(toastEl);

/* ───────────── helpers ───────────── */
var $=function(s,r){return (r||document).querySelector(s)};
var wrap=$('#jpWrap'),vid=$('#jpVid'),adV=$('#jpAdV');
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var fmt=function(s){if(!isFinite(s)||s<0)return'00:00';var h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=Math.floor(s%60),p=function(n){return String(n).padStart(2,'0')};return(h?h+':':'')+p(m)+':'+p(x)};
var LS={get:function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
var tT;function toast(m,top){var host=isFs()?wrap:document.body;if(toastEl.parentNode!==host)host.appendChild(toastEl);toastEl.textContent=m;toastEl.classList.toggle('top',!!top);toastEl.classList.add('on');clearTimeout(tT);tT=setTimeout(function(){toastEl.classList.remove('on')},2400)}
function loadScript(src){return new Promise(function(res,rej){var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s)})}

/* ───────────── state ───────────── */
var S={open:false,mini:false,opts:null,quals:[],qi:0,hls:null,curUrl:'',cues:[],subText:'',subOn:true,subOff:0,subRaf:0,locked:false,
  ad:{cfg:null,busy:false,fired:{},count:0},pT:0,ctrlT:0,modal:null,speed:1,fsOpen:false,nextT:0};
var subStyle=LS.get('jp_substyle',{size:16,font:'system',shadow:'black',color:'white'});

/* ───────────── YouTube (IFrame API) — يُحاكي عنصر video لتعمل كل الأزرار ───────────── */
var Y={p:null,ready:false,st:-1,dur:0,iv:0,on:false};
var YTP=['paused','duration','currentTime','playbackRate','muted','volume','videoWidth','play','pause'];
function ytApi(){
  if(window.YT&&window.YT.Player)return Promise.resolve();
  return new Promise(function(res,rej){
    var prev=window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady=function(){try{prev&&prev()}catch(e){}res()};
    if(!document.querySelector('script[src*="youtube.com/iframe_api"]'))loadScript('https://www.youtube.com/iframe_api').catch(rej);
    setTimeout(function(){window.YT&&window.YT.Player?res():rej()},10000);
  });
}
function ytShim(){
  var d=function(n,o){o.configurable=true;Object.defineProperty(vid,n,o)};
  d('paused',{get:function(){return Y.st!==1}});
  d('duration',{get:function(){return Y.dur||NaN}});
  d('videoWidth',{get:function(){return 0}});
  d('currentTime',{get:function(){try{return Y.ready?Y.p.getCurrentTime()||0:0}catch(e){return 0}},set:function(v){try{Y.p.seekTo(v,true)}catch(e){}}});
  d('playbackRate',{get:function(){try{return Y.p.getPlaybackRate()||1}catch(e){return 1}},set:function(v){try{Y.p.setPlaybackRate(v)}catch(e){}}});
  d('muted',{get:function(){try{return Y.p.isMuted()}catch(e){return false}},set:function(v){try{v?Y.p.mute():Y.p.unMute()}catch(e){}setTimeout(function(){vid.dispatchEvent(new Event('volumechange'))},50)}});
  d('volume',{get:function(){try{return Y.p.getVolume()/100}catch(e){return 1}},set:function(v){try{Y.p.setVolume(v*100)}catch(e){}setTimeout(function(){vid.dispatchEvent(new Event('volumechange'))},50)}});
  d('play',{value:function(){try{Y.p.playVideo()}catch(e){}return Promise.resolve()}});
  d('pause',{value:function(){try{Y.p.pauseVideo()}catch(e){}}});
}
function ytAudioAr(p){
  var n=0;(function t(){
    if(n++>8)return;
    try{
      var tr=p.getAvailableAudioTracks&&p.getAvailableAudioTracks();
      if(!tr||!tr.length){setTimeout(t,800);return}
      var ar=tr.find(function(x){return (x.languageCode&&x.languageCode.indexOf('ar')===0)||x.id==='ar'||(x.displayName&&/arab|عرب/i.test(x.displayName))});
      if(ar&&p.setAudioTrack)p.setAudioTrack(ar.id);
    }catch(e){setTimeout(t,800)}
  })();
}
function ytStart(id,t0){
  ytStop(true);
  Y.on=true;wrap.classList.add('yt');ytShim();
  $('#jpSpin').style.display='block';$('#jpErr').style.display='none';
  var box=$('#jpYT');box.innerHTML='<div id="jpYTp"></div>';
  ytApi().then(function(){
    if(!Y.on)return;
    Y.p=new YT.Player('jpYTp',{videoId:id,playerVars:{autoplay:1,controls:0,modestbranding:1,rel:0,playsinline:1,hl:'ar',cc_load_policy:0,cc_lang_pref:'ar',iv_load_policy:3,disablekb:1,fs:0,start:t0||0,origin:location.origin||location.href.split('/').slice(0,3).join('/')},events:{
      onReady:function(e){Y.ready=true;Y.dur=e.target.getDuration()||0;try{e.target.playVideo()}catch(x){}ytAudioAr(e.target);if(TRS||(S.opts&&S.opts.kind==='trailer'))ytCaptions(e.target)},
      onError:function(){showErr()},
      onStateChange:function(e){
        var c=e.data;Y.st=c;
        if(c===1){Y.dur=e.target.getDuration()||Y.dur;$('#jpSpin').style.display='none';vid.dispatchEvent(new Event('play'));vid.dispatchEvent(new Event('playing'));ytAudioAr(e.target)}
        else if(c===2)vid.dispatchEvent(new Event('pause'));
        else if(c===3)$('#jpSpin').style.display='block';
        else if(c===0){
          if(vid.loop){try{e.target.seekTo(0,true);e.target.playVideo()}catch(x){}}
          else vid.dispatchEvent(new Event('ended'));
        }
      }}});
    Y.iv=setInterval(function(){if(Y.ready&&Y.st===1){Y.dur=(Y.p.getDuration&&Y.p.getDuration())||Y.dur;vid.dispatchEvent(new Event('timeupdate'))}},250);
  }).catch(function(){showErr()});
}
function ytStop(keep){
  clearInterval(Y.iv);
  if(Y.p){try{Y.p.destroy()}catch(e){}}
  Y.p=null;Y.ready=false;Y.st=-1;Y.dur=0;
  if(!Y.on&&!keep)return;
  Y.on=false;wrap.classList.remove('yt');
  YTP.forEach(function(n){try{delete vid[n]}catch(e){}});
  $('#jpYT').innerHTML='';
}

/* ───────────── المحرك الأصلي (تطبيق DZ): Media3/ExoPlayer خلف الواجهة، والواجهة نفسها هنا — يُحاكي عنصر video ───────────── */
var N={on:false,iv:0,raf:0,paused:true,dur:0,pos:0,ready:false,sig:'',tr:[],trSig:'',vw:0,ended:false,tried:false,rate:1,muted:false,vol:null};
function npAvail(){return !!(window.DZ&&typeof window.DZ.np_open==='function')}
function npForce(){try{return localStorage.getItem('dz_native')==='1'}catch(e){return false}}
function npShim(){
  var d=function(n,o){o.configurable=true;Object.defineProperty(vid,n,o)};
  var vc=function(){setTimeout(function(){vid.dispatchEvent(new Event('volumechange'))},50)};
  d('paused',{get:function(){return N.paused}});
  d('duration',{get:function(){return N.dur||NaN}});
  d('videoWidth',{get:function(){return N.vw||0}});
  d('currentTime',{get:function(){return N.pos},set:function(v){N.pos=v;try{DZ.np_seek(Math.round(v*1000))}catch(e){}}});
  d('playbackRate',{get:function(){return N.rate},set:function(v){N.rate=v;try{DZ.np_speed(v)}catch(e){}}});
  d('muted',{get:function(){return N.muted},set:function(v){N.muted=!!v;try{DZ.np_vol(v?0:(N.vol==null?1:N.vol))}catch(e){}vc()}});
  d('volume',{get:function(){return N.vol==null?1:N.vol},set:function(v){N.vol=v;if(!N.muted){try{DZ.np_vol(v)}catch(e){}}vc()}});
  d('play',{value:function(){try{DZ.np_play()}catch(e){}return Promise.resolve()}});
  d('pause',{value:function(){try{DZ.np_pause()}catch(e){}}});
}
function npStart(url,t0){
  npStop(true);
  try{vid.pause();vid.removeAttribute('src');vid.load()}catch(e){}
  N.on=true;N.ready=false;N.paused=true;N.ended=false;N.dur=0;N.pos=t0||0;N.tr=[];N.trSig='';N.sig='';N.vw=0;N.rate=1;N.muted=false;N.vol=null;
  wrap.classList.add('nat');document.getElementById('jp').classList.add('np');document.documentElement.classList.add('dznp');
  npShim();
  $('#jpSpin').style.display='block';$('#jpErr').style.display='none';
  try{DZ.np_open(url,Math.round((t0||0)*1000))}catch(e){npStop();showErr();return}
  N.iv=setInterval(npPoll,250);npRect();
}
function npRect(){
  if(!N.on)return;
  var r=wrap.getBoundingClientRect(),sig=[r.left,r.top,r.width,r.height].map(Math.round).join(',');
  if(sig!==N.sig){
    N.sig=sig;var j=document.getElementById('jp');
    j.style.setProperty('--hx',r.left+'px');j.style.setProperty('--hy',r.top+'px');j.style.setProperty('--hw',r.width+'px');j.style.setProperty('--hh',r.height+'px');
    try{DZ.np_rect(r.left,r.top,r.width,r.height)}catch(e){}
  }
  N.raf=requestAnimationFrame(npRect);
}
function npPoll(){
  if(!N.on)return;
  var s;try{s=JSON.parse(DZ.np_state())}catch(e){return}
  if(!s||s.p===undefined)return;
  N.pos=s.p/1000;N.vw=s.w||0;
  if(s.d>0&&Math.abs(s.d/1000-N.dur)>.5){N.dur=s.d/1000;vid.dispatchEvent(new Event('durationchange'))}
  if(s.err){clearInterval(N.iv);$('#jpSpin').style.display='none';var d=$('#jpErr div');if(d)d.textContent='تعذر التشغيل بالمشغّل الأصلي: '+s.err;$('#jpErr').style.display='block';return}
  if(s.st===3&&!N.ready){N.ready=true;vid.dispatchEvent(new Event('loadedmetadata'))}
  $('#jpSpin').style.display=(s.st===2||s.st===1)?'block':'none';
  var pl=!!s.pl;
  if(pl&&N.paused){N.paused=false;vid.dispatchEvent(new Event('play'));vid.dispatchEvent(new Event('playing'))}
  else if(!pl&&!N.paused&&s.st===3){N.paused=true;vid.dispatchEvent(new Event('pause'))}
  if(s.st===4){if(!N.ended){N.ended=true;N.paused=true;vid.dispatchEvent(new Event('ended'))}}else N.ended=false;
  if(pl)vid.dispatchEvent(new Event('timeupdate'));
  var tr=(s.tr||[]).filter(function(t){return t.ok}),sg=JSON.stringify(tr.map(function(t){return [t.i,t.sel]}));
  if(sg!==N.trSig){N.trSig=sg;N.tr=tr;syncAudUI();autoAudio()}
}
function npStop(keep){
  clearInterval(N.iv);cancelAnimationFrame(N.raf);
  if(!N.on&&!keep)return;
  var was=N.on;N.on=false;
  if(was){try{DZ.np_stop()}catch(e){}}
  wrap.classList.remove('nat');var j=document.getElementById('jp');if(j)j.classList.remove('np');document.documentElement.classList.remove('dznp');
  YTP.forEach(function(n){try{delete vid[n]}catch(e){}});
}

/* ───────────── تبديل التريلر مكان الفيلم ───────────── */
var TRS=null;
function swapAnim(){try{wrap.animate([{transform:'scale(.9)',opacity:.4,borderRadius:'28px'},{transform:'scale(1)',opacity:1,borderRadius:'0px'}],{duration:380,easing:'cubic-bezier(.2,.9,.3,1.1)'})}catch(e){}}
function ytCaptions(pl){
  var n=0;(function t(){
    if(!Y.on||Y.p!==pl||n++>10)return;
    try{
      pl.loadModule('captions');
      var tl=pl.getOption('captions','tracklist')||[];
      if(!tl.length){setTimeout(t,700);return}
      var ar=tl.filter(function(x){return String(x.languageCode||'').indexOf('ar')===0})[0];
      if(ar){pl.setOption('captions','track',{languageCode:ar.languageCode});wrap.classList.add('ytcc')}
      else pl.unloadModule('captions');
    }catch(e){setTimeout(t,700)}
  })();
}
function trailerOn(key){
  if(!S.open||(S.opts&&S.opts.yt)||TRS)return false;
  TRS={t:vid.currentTime||0,was:!vid.paused,qi:S.qi,url:S.curUrl,sub:S.subText};
  try{vid.pause()}catch(e){}
  setSubs('');
  destroyHls();ytStart(key,0);swapAnim();return true;
}
function trailerOff(){
  if(!TRS)return;var s=TRS;TRS=null;
  ytStop();wrap.classList.remove('ytcc');var q=S.quals[s.qi]||S.quals[0];
  if(s.sub)setSubs(s.sub);
  swapAnim();
  if(q)loadSource(q,s.t,s.was);
}
/* ───────────── open / close ───────────── */
function configure(o){if(o&&o.vast){S.ad.cfg=o.vast;geoInit()}}

function open(o){
  S.opts=o;TRS=null;N.tried=false;
  ytStop();npStop();
  if(!S.open){
    S.open=true;root.classList.add('on');document.body.classList.add('lock');
    if(!o.embed)try{history.pushState({jp:1},'')}catch(e){}
  }
  if(S.mini)exitMini();
  cancelNext();closeModal();
  S.ad.fired={};S.ad.count=0;S.subOff=0;S.pT=Date.now();
  $('#jpTT').textContent=o.title||'';
  root.classList.toggle('embed',!!o.embed);
  var bg=o.backdrop||o.poster||'';
  $('#jpIBG').style.backgroundImage=bg?'url("'+bg+'")':'none';
  vid.poster=o.backdrop||o.poster||'';
  var slot=$('#jpSlot');slot.innerHTML='';if(o.slot)slot.appendChild(o.slot);
  $('#jpMain').scrollTop=0;
  $('#jpErr').style.display='none';
  S.quals=(o.quals||[]).slice();
  S.qi=autoQuality(S.quals);
  setSubs(o.subtitle||'');
  syncHeart();syncQualUI();syncLoop();try{cmInit()}catch(e){}
  vid.loop=false;vid.playbackRate=1;S.speed=1;updSpeedLbl();
  applySubStyle();
  var lk=!o.yt&&repKey(o.rep),LM=lk&&fMeta()[lk];
  if(LM&&!o.localTried){
    o.localTried=true;var prev=o.resolve,oq=o.quals,useV=LM.v!==false;
    if(useV)o.fallback=async function(){return prev?await prev():{quals:oq,refresh:o.refresh}};
    o.resolve=async function(){
      var su=LM.sub?await subLocal(lk):'';
      if(useV){
        var u=await localUrl(lk);
        if(u)return{quals:[{label:'الملف المحمّل',url:u,local:true}],local:true,subtitle:su};
        o.fallback=null;
      }
      var r=prev?await prev():{quals:oq,refresh:o.refresh};
      if(r&&su)r.subtitle=su;return r;
    };
  }
  var first=function(){startMain()};
  var go=function(){(S.geoP||Promise.resolve()).then(function(){var ac=adCfg();if(!o.yt&&ac&&adAllowed()){showAd(first,'pre',tagsAt(ac,'pre'))}else first()})};
  if(o.resolve){
    $('#jpSpin').style.display='block';
    Promise.resolve(o.resolve()).then(function(r){
      if(S.opts!==o||!S.open)return;
      if(!r||!r.quals||!r.quals.length){showErr();return}
      o.quals=r.quals;if(r.refresh)o.refresh=r.refresh;
      S.quals=r.quals.slice();S.qi=r.local?0:autoQuality(S.quals);syncQualUI();if(r.subtitle)setSubs(r.subtitle);go();
    }).catch(function(){if(S.opts===o&&S.open)showErr()});
    return;
  }
  go();
}
function startMain(){
  if(S.opts&&S.opts.yt){ytStart(S.opts.yt,0);return}
  var q=S.quals[S.qi];if(!q){showErr();return}
  loadSource(q,(S.opts&&S.opts.startAt)||0,true);
}
function close(){
  var oc=S.opts&&S.opts.onClose;
  try{if(S.opts&&S.opts.onProgress&&vid.duration&&vid.currentTime>1&&!S.ad.busy)S.opts.onProgress(vid.currentTime,vid.duration)}catch(e){}
  cancelNext();closeModal();stopAd();TRS=null;try{cmStop()}catch(e){}
  try{vid.pause()}catch(e){}
  ytStop();npStop();engReset();
  destroyHls();vid.removeAttribute('src');vid.load();
  cancelAnimationFrame(S.subRaf);S.cues=[];
  if(isFs())exitFs();
  unlock();
  root.classList.remove('on','mini','embed');S.open=false;S.mini=false;
  if(DLS.length)showDlCircle();
  window.dispatchEvent(new Event('jp-close'));
  document.body.classList.remove('lock');
  wrap.removeAttribute('style');
  if(oc)try{oc()}catch(e){}
}

/* ───────────── source / hls / quality ───────────── */
function isHls(u){return /\.m3u8(\?|$)/i.test(u)||/m3u8/i.test(u)}
try{if(vid.audioTracks&&vid.audioTracks.addEventListener)vid.audioTracks.addEventListener('addtrack',function(){autoAudio()})}catch(e){}
function destroyHls(){if(S.hls){try{S.hls.destroy()}catch(e){}S.hls=null}}
async function loadSource(q,t0,ap){
  destroyHls();engReset();S.audDone=false;S.audN=0;syncAudUI();$('#jpErr').style.display='none';$('#jpSpin').style.display='block';
  var url=(q.altTried&&q.alt)?q.alt:q.url;
  if(url)S.curUrl=url;
  if(url&&npAvail()&&npForce()&&!N.on){npStart(url,t0||0);return}
  if(url&&isHls(url)&&!vid.canPlayType('application/vnd.apple.mpegurl')){
    try{if(!window.Hls)await loadScript('https://cdn.jsdelivr.net/npm/hls.js@1')}catch(e){}
    if(window.Hls&&window.Hls.isSupported()){
      var h=S.hls=new window.Hls();
      h.loadSource(url);h.attachMedia(vid);
      h.on(window.Hls.Events.MANIFEST_PARSED,function(){buildLevels(h);autoAudio()});
      if(window.Hls.Events.AUDIO_TRACKS_UPDATED)h.on(window.Hls.Events.AUDIO_TRACKS_UPDATED,function(){autoAudio()});
      h.on(window.Hls.Events.ERROR,function(e,d){if(d&&d.fatal)showErr()});
    }else vid.src=url;
  }else vid.src=url;
  if(t0)vid.addEventListener('loadedmetadata',function(){vid.currentTime=t0},{once:true});
  if(ap)vid.play().catch(function(){vid.muted=true;vid.play().catch(function(){})});
  if(url&&!isHls(url))setTimeout(function(){try{engProbe(new URL(url,location.href).href)}catch(e){}},1200);
}
function buildLevels(h){
  if(S.quals.length>1||!h.levels||h.levels.length<2)return;
  var lv=h.levels.map(function(l,i){return {label:l.height?l.height+'p':'جودة '+(i+1),level:i,h:l.height||0}}).sort(function(a,b){return b.h-a.h});
  S.quals=[{label:'تلقائي',level:-1}].concat(lv);S.qi=0;h.currentLevel=-1;syncQualUI();
}
function autoQuality(qs){
  if(qs.length<2)return 0;
  var order=[1080,720,480,360,240],target=720,c=navigator.connection;
  if(c){var mb=c.downlink,t=c.effectiveType;target=(t==='slow-2g'||mb<.5)?240:(t==='2g'||mb<1)?360:(t==='3g'||mb<3)?480:mb<6?720:1080}
  var best=-1,bd=1e9;
  qs.forEach(function(q,i){var n=parseInt(q.label)||0;if(!n)return;var d=Math.abs(n-target);if(n<=target+1&&d<bd){bd=d;best=i}});
  return best>=0?best:0;
}
function switchQuality(i){
  var q=S.quals[i];if(!q)return;S.qi=i;
  if(q.level!==undefined&&S.hls){S.hls.currentLevel=q.level}
  else{var t=vid.currentTime,p=!vid.paused;loadSource(q,t,p)}
  syncQualUI();
}
function syncQualUI(){
  var multi=S.quals.length>1;
  $('#jpQ').style.display=multi?'flex':'none';
  $('#fsQ').style.display=multi?'inline-flex':'none';
  var q=S.quals[S.qi];$('#jpQL').textContent=q?(q.label==='تلقائي'?'AUTO':q.label):'HD';
}
function showErr(kind){
  var e=vid.error,m='تعذر تشغيل الفيديو',more=S.quals&&S.quals.length>1?' — جرّب جودة أخرى من الإعدادات':'';
  if(kind==='novideo'||(e&&e.code===3))m='تعذّر فك ترميز الفيديو: غالباً ترميز HEVC/H.265 غير مدعوم على جهازك أو متصفحك'+more;
  else if(e&&e.code===4)m='الرابط غير صالح أو ترميز الفيديو (مثل HEVC/H.265) غير مدعوم على جهازك'+more;
  var d=$('#jpErr div');if(d)d.textContent=m;
  $('#jpSpin').style.display='none';$('#jpErr').style.display='block';
}
/* HEVC غير المدعوم يعطي أحياناً صوتاً بلا صورة ودون خطأ: نكشفه من أبعاد الفيديو ومن عدد الإطارات التي فُكَّ ترميزها فعلاً */
var nvSrc='';
function noVideoNow(){
  if(Y.on||S.ad.busy||!S.open||!S.opts||S.opts.audioOnly||!vid.src||vid.readyState<2||!(vid.duration>0))return false;
  if(/\.(mp3|m4a|aac|ogg|wav)(\?|$)/i.test(vid.src))return false;
  if(vid.videoWidth===0)return true;
  if(!vid.paused&&!document.hidden&&vid.currentTime>1.5&&vid.getVideoPlaybackQuality){var q=vid.getVideoPlaybackQuality();if(q&&q.totalVideoFrames===0)return true}
  return false;
}
function chkNoVideo(){
  if(nvSrc===vid.src)return;
  if(noVideoNow()){nvSrc=vid.src;try{vid.pause()}catch(e){}showErr('novideo')}
}
vid.addEventListener('loadeddata',function(){setTimeout(chkNoVideo,900)});
vid.addEventListener('timeupdate',chkNoVideo);

/* ───────────── subtitles ───────────── */
function parseSubs(raw){
  if(!raw||raw.trim().length<5)return[];
  var text=raw.replace(/\r\n/g,'\n').replace(/\r/g,'\n').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/<br\s*\/?>/gi,'\n');
  var rx=/(\d{1,2}:\d{2}:\d{2}[,.]\d{3}|\d{1,2}:\d{2}[,.]\d{3})\s*-->\s*(\d{1,2}:\d{2}:\d{2}[,.]\d{3}|\d{1,2}:\d{2}[,.]\d{3})/;
  var pt=function(t){var p=t.replace(',','.').split(':');return p.length===3?+p[0]*3600+ +p[1]*60+parseFloat(p[2]):+p[0]*60+parseFloat(p[1])};
  var L=text.split('\n'),cues=[],i=0;
  while(i<L.length){
    var line=L[i].trim(),m=line.match(rx);
    if(m){
      var a=pt(m[1]),b=pt(m[2]),tx=[];i++;
      while(i<L.length){var l=L[i].trim();if(!l||rx.test(l))break;if(/^\d+$/.test(l)&&rx.test((L[i+1]||'').trim()))break;tx.push(l.replace(/<[^>]+>/g,''));i++}
      var s=tx.join('\n').trim();if(s)cues.push({a:a,b:b,t:s});
    }else i++;
  }
  return cues;
}
function setSubs(raw){
  cancelAnimationFrame(S.subRaf);S.subText=raw||'';S.cues=parseSubs(raw);S.subOn=true;
  $('#jpSub').style.display='none';
  var has=S.cues.length>0;
  $('#jpCC').style.display=has?'flex':'none';$('#fsS').style.display=has?'inline-flex':'none';
  syncCC();
  if(has)subLoop();
}
function subLoop(){
  var sub=$('#jpSub'),tx=$('#jpSubT');
  var t=vid.currentTime+S.subOff,c=null;
  if(S.subOn&&!S.ad.busy)for(var i=0;i<S.cues.length;i++){if(t>=S.cues[i].a&&t<=S.cues[i].b){c=S.cues[i];break}}
  if(c){if(tx.dataset.k!==String(c.a)){tx.innerHTML=esc(c.t).replace(/\n/g,'<br>');tx.dataset.k=String(c.a)}sub.style.display='block'}
  else{sub.style.display='none';tx.dataset.k=''}
  S.subRaf=requestAnimationFrame(subLoop);
}
function syncCC(){$('#jpCC').style.color=S.subOn?'#ff375f':'#fff'}
var FONTLIST=[['system','تلقائي (خط النظام)',null,"system-ui,-apple-system,'Segoe UI',sans-serif"],
['tajawal','Tajawal','Tajawal','sans-serif'],['cairo','Cairo','Cairo','sans-serif'],['almarai','Almarai','Almarai','sans-serif'],
['mada','Mada','Mada','sans-serif'],['ibm','IBM Plex Sans Arabic','IBM Plex Sans Arabic','sans-serif'],['kufi','Noto Kufi Arabic','Noto Kufi Arabic','sans-serif'],
['naskh','Noto Naskh Arabic','Noto Naskh Arabic','serif'],['amiri','Amiri','Amiri','serif'],['scheherazade','Scheherazade New','Scheherazade New','serif'],
['lateef','Lateef','Lateef','serif'],['markazi','Markazi Text','Markazi Text','serif'],['harmattan','Harmattan','Harmattan','sans-serif'],
['elmessiri','El Messiri','El Messiri','sans-serif'],['changa','Changa','Changa','sans-serif'],['reem','Reem Kufi','Reem Kufi','sans-serif'],
['baloo','Baloo Bhaijaan 2','Baloo Bhaijaan 2','sans-serif'],['lemonada','Lemonada','Lemonada','cursive'],['rubik','Rubik','Rubik','sans-serif'],['arial','Arial','Arial','sans-serif']];
var FONTS={},FONTLOADED={};
FONTLIST.forEach(function(f){FONTS[f[0]]=f[2]?"'"+f[2]+"',"+f[3]:f[3]});
function loadFont(k){
  var f=FONTLIST.filter(function(x){return x[0]===k})[0];
  if(!f||!f[2]||FONTLOADED[k])return;FONTLOADED[k]=1;
  var l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family='+f[2].replace(/ /g,'+')+':wght@700&display=swap';document.head.appendChild(l);
}
function fontOpts(){return FONTLIST.map(function(f){return '<option value="'+f[0]+'">'+f[1]+'</option>'}).join('')}
function applySubStyle(){
  loadFont(subStyle.font);
  var s=subStyle,sh=s.shadow==='none'?'none':'0.5px 0.5px 0 '+s.shadow+',-0.5px 0.5px 0 '+s.shadow+',0.5px -0.5px 0 '+s.shadow+',-0.5px -0.5px 0 '+s.shadow+',0 2px 8px '+s.shadow;
  root.style.setProperty('--ss',s.size+'px');root.style.setProperty('--sf',FONTS[s.font]||FONTS.system);
  root.style.setProperty('--sh',sh);root.style.setProperty('--sc',s.color);LS.set('jp_substyle',s);
}

/* ───────────── fullscreen / lock ───────────── */
function isFs(){return !!(document.fullscreenElement||document.webkitFullscreenElement)||wrap.classList.contains('fake')}
function setFsClass(){
  var f=isFs();wrap.classList.toggle('fs',f);
  $('#jpFs').innerHTML='<i class="fas fa-'+(f?'compress':'expand')+'"></i>';
  $('#jpStr').style.display=f?'flex':'none';
  if(!f){wrap.classList.remove('stretch','fake');S.fsOpen=false;$('#fsX').classList.remove('open');try{screen.orientation&&screen.orientation.unlock&&screen.orientation.unlock()}catch(e){}}
  showCtrls();
}
async function enterFs(){
  if(N.on&&window.DZ&&DZ.np_fs){wrap.classList.add('fake');try{DZ.np_fs(true)}catch(e){}setFsClass();return}
  try{
    if(wrap.requestFullscreen)await wrap.requestFullscreen();
    else if(wrap.webkitRequestFullscreen)await wrap.webkitRequestFullscreen();
    else wrap.classList.add('fake');
  }catch(e){wrap.classList.add('fake')}
  try{if(screen.orientation&&screen.orientation.lock)await screen.orientation.lock('landscape')}catch(e){}
  setFsClass();
}
function exitFs(){
  wrap.classList.remove('fake');
  if(N.on&&window.DZ&&DZ.np_fs){try{DZ.np_fs(false)}catch(e){}}
  try{
    if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(function(){});
    else if(document.webkitFullscreenElement&&document.webkitExitFullscreen)document.webkitExitFullscreen();
  }catch(e){}
  setFsClass();
}
document.addEventListener('fullscreenchange',setFsClass);
document.addEventListener('webkitfullscreenchange',setFsClass);
$('#jpFs').onclick=function(){isFs()?exitFs():enterFs()};
$('#jpStr').onclick=function(){var s=wrap.classList.toggle('stretch');$('#jpStr').innerHTML='<i class="fas fa-'+(s?'compress-alt':'expand-alt')+'"></i>'};

var unlT;
async function lock(){
  if(!isFs())await enterFs();
  S.locked=true;$('#jpLock').classList.add('on');$('#jpUnl').classList.remove('on');
  var h=$('#jpLH');h.classList.add('on');setTimeout(function(){h.classList.remove('on')},2400);
  syncPills();
}
function unlock(){S.locked=false;$('#jpLock').classList.remove('on');$('#jpUnl').classList.remove('on');syncPills()}
$('#jpLock').addEventListener('pointerup',function(e){
  if(!S.locked||e.target.closest('#jpUnl'))return;
  $('#jpUnl').classList.add('on');clearTimeout(unlT);unlT=setTimeout(function(){$('#jpUnl').classList.remove('on')},3000);
});
$('#jpUnl').onclick=function(e){e.stopPropagation();unlock();toast('تم فك القفل')};

/* ───────────── controls visibility ───────────── */
function showCtrls(){
  wrap.classList.remove('hide');clearTimeout(S.ctrlT);
  if(!vid.paused&&!S.ad.busy)S.ctrlT=setTimeout(function(){wrap.classList.add('hide')},3000);
}
wrap.addEventListener('mousemove',showCtrls);
vid.addEventListener('play',showCtrls);vid.addEventListener('pause',function(){showCtrls();syncMini()});
vid.addEventListener('play',syncMini);

/* ───────────── playback events ───────────── */
vid.addEventListener('timeupdate',function(){
  var d=vid.duration;
  $('#jpBar').style.width=(d?vid.currentTime/d*100:0)+'%';
  $('#jpTime').textContent=fmt(vid.currentTime)+' / '+fmt(d);
  checkAds();
  var o=S.opts;
  if(o&&o.onProgress&&!S.ad.busy&&d&&Date.now()-S.pT>15000){S.pT=Date.now();try{o.onProgress(vid.currentTime,d)}catch(e){}}
});
vid.addEventListener('loadedmetadata',function(){
  $('#jpSpin').style.display='none';
  applyAR();autoAudio();
});
/* نسبة أبعاد الفيديو الفعلية (تُعاد بعد الخروج من وضع التصغير) */
function applyAR(){
  var w=vid.videoWidth,h=vid.videoHeight;
  if(w&&h){var r=w/h;wrap.style.aspectRatio=Math.abs(r-16/9)>.06?String(Math.min(Math.max(r,1),2.5)):''}
}
vid.addEventListener('waiting',function(){$('#jpSpin').style.display='block'});
['playing','canplay','seeked'].forEach(function(ev){vid.addEventListener(ev,function(){$('#jpSpin').style.display='none'})});
var rfTry=0,rfAt=0;
vid.addEventListener('error',function(){
  if(E.on){engFail();return}
  var q0=S.quals&&S.quals[S.qi];
  if(q0&&q0.alt&&!q0.altTried&&S.curUrl!==q0.alt){
    q0.altTried=true;var t1=vid.currentTime||0;$('#jpSpin').style.display='block';
    S.curUrl=q0.alt;vid.src=q0.alt;
    vid.addEventListener('loadedmetadata',function(){if(t1)vid.currentTime=t1;vid.play().catch(function(){})},{once:true});return;
  }
  if(npAvail()&&!N.tried&&!N.on&&S.curUrl&&!Y.on){N.tried=true;npStart(S.curUrl,vid.currentTime||((S.opts&&S.opts.startAt)||0));return}
  var o=S.opts,q=S.quals&&S.quals[S.qi];
  if(o&&q&&q.local&&o.fallback){
    var fb=o.fallback;o.fallback=null;$('#jpSpin').style.display='block';
    Promise.resolve(fb()).then(function(r){
      if(!r||!r.quals||!r.quals.length){showErr();return}
      o.quals=r.quals;if(r.refresh)o.refresh=r.refresh;S.quals=r.quals.slice();S.qi=autoQuality(S.quals);syncQualUI();startMain();
    }).catch(showErr);return;
  }
  if(Y.on||!o||!o.refresh||!q||!q.vid||isHls(S.curUrl||'')||rfTry>=4){showErr();return}
  if(Date.now()-rfAt>60000)rfTry=0;
  rfTry++;rfAt=Date.now();
  var t=vid.currentTime||0,was=!vid.paused;
  $('#jpSpin').style.display='block';
  Promise.resolve(o.refresh(q)).then(function(u){
    if(!u){showErr();return}
    S.curUrl=u;vid.src=u;
    vid.addEventListener('loadedmetadata',function(){vid.currentTime=t;if(was||true)vid.play().catch(function(){})},{once:true});
  }).catch(showErr);
});
vid.addEventListener('volumechange',function(){$('#jpMute').innerHTML='<i class="fas fa-volume-'+(vid.muted||vid.volume===0?'mute':'up')+'"></i>'});
$('#jpMute').onclick=function(){if(vid.muted||vid.volume===0){vid.muted=false;vid.volume=1}else vid.muted=true};
vid.addEventListener('ended',function(){
  if(vid.loop)return;
  var n=S.opts&&S.opts.next&&S.opts.next();
  var ac=adCfg();
  if(ac&&!S.ad.busy&&adAllowed()){showAd(function(){if(n)startNext(n)},'post',tagsAt(ac,'post'));return}
  if(n)startNext(n);
});
function togglePlay(){vid.paused?vid.play().catch(function(){}):vid.pause()}
function pulse(){var p=$('#jpPulse');p.classList.remove('go');void p.offsetWidth;p.classList.add('go')}
function jump(el){el.classList.remove('go');void el.offsetWidth;el.classList.add('go')}

/* ───────────── taps / double tap / long press ───────────── */
var tap=null,lastTap=0,singleT=0,lpT=0,lpOn=false,lpPrev=1;
function lpStart(){lpOn=true;lpPrev=vid.playbackRate;vid.playbackRate=2;$('#jpBadge').style.display='block'}
function lpStop(){if(!lpOn)return;lpOn=false;vid.playbackRate=lpPrev;$('#jpBadge').style.display='none'}
wrap.addEventListener('pointerdown',function(e){
  if(S.mini||S.locked||S.ad.busy)return;
  if(e.target.closest('.jp-ctrl,.jp-touch,.jp-top,.jp-fsbar,.jp-lock,.jp-next,.jp-modal,.jp-err,button'))return;
  tap={x:e.clientX,y:e.clientY,ok:true};
  var r=wrap.getBoundingClientRect(),rel=(e.clientX-r.left)/r.width;
  clearTimeout(lpT);
  if(rel<.4||rel>.6)lpT=setTimeout(function(){if(tap&&tap.ok)lpStart()},450);
});
wrap.addEventListener('pointermove',function(e){
  if(tap&&(Math.abs(e.clientX-tap.x)>10||Math.abs(e.clientY-tap.y)>10)){tap.ok=false;clearTimeout(lpT)}
});
['pointerup','pointercancel'].forEach(function(ev){wrap.addEventListener(ev,function(e){
  clearTimeout(lpT);
  if(lpOn){lpStop();tap=null;return}
  if(!tap||!tap.ok||ev==='pointercancel'){tap=null;return}
  tap=null;
  var now=Date.now(),r=wrap.getBoundingClientRect(),rel=(e.clientX-r.left)/r.width;
  if(now-lastTap<300){
    clearTimeout(singleT);lastTap=0;
    if(rel<.4){vid.currentTime=Math.max(0,vid.currentTime-10);jump($('#jpJB'))}
    else if(rel>.6){vid.currentTime=Math.min(vid.duration||1e9,vid.currentTime+10);jump($('#jpJF'))}
    else toggleFsDbl();
  }else{
    lastTap=now;
    singleT=setTimeout(function(){togglePlay();pulse();showCtrls()},280);
  }
})});
function toggleFsDbl(){isFs()?exitFs():enterFs()}

/* ───────────── progress seeking ───────────── */
var seeking=false;
function seekPos(e){
  var r=$('#jpProg').getBoundingClientRect(),p=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));
  var d=vid.duration||0;
  $('#jpTP').textContent=fmt(p*d);$('#jpTP').style.left=(p*100)+'%';$('#jpPL').style.left=(p*100)+'%';
  $('#jpBar').style.width=(p*100)+'%';return p*d;
}
$('#jpTouch').addEventListener('pointerdown',function(e){
  if(!vid.duration||S.ad.busy)return;seeking=true;this.setPointerCapture(e.pointerId);$('#jpProg').classList.add('act');seekPos(e);showCtrls();clearTimeout(S.ctrlT);
});
$('#jpTouch').addEventListener('pointermove',function(e){if(seeking)seekPos(e)});
$('#jpTouch').addEventListener('pointerup',function(e){
  if(!seeking)return;seeking=false;vid.currentTime=seekPos(e);$('#jpProg').classList.remove('act');showCtrls();
});
$('#jpTouch').addEventListener('pointercancel',function(){seeking=false;$('#jpProg').classList.remove('act')});

/* ───────────── pills / bar actions ───────────── */
function copyText(t,msg){
  var done=function(){toast(msg||'تم النسخ')};
  var fb=function(){var i=document.createElement('textarea');i.value=t;i.style.cssText='position:fixed;opacity:0';document.body.appendChild(i);i.select();try{document.execCommand('copy');done()}catch(e){prompt('انسخ:',t)}i.remove()};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,fb);else fb();
}
function openEmbed(){
  var u=S.opts&&S.opts.embedUrl;if(!u)return;
  var code='<div style="position:relative;padding-top:56.25%"><iframe src="'+u+'" style="position:absolute;inset:0;width:100%;height:100%;border:0" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe></div>';
  modal('رابط التضمين','fa-code',function(b){
    var ta=document.createElement('textarea');ta.readOnly=true;ta.value=code;ta.dir='ltr';
    ta.style.cssText='width:100%;height:120px;background:rgba(255,255,255,.08);color:#fff;border:1px solid rgba(255,255,255,.15);border-radius:10px;padding:10px;font-size:12px;font-family:monospace;resize:none;box-sizing:border-box';
    ta.onclick=function(){ta.select()};b.appendChild(ta);
    var o1=document.createElement('button');o1.className='jp-opt';o1.innerHTML='<i class="fas fa-copy" style="color:#ff4757;width:18px"></i>نسخ كود iframe';o1.onclick=function(){copyText(code,'تم نسخ كود التضمين')};b.appendChild(o1);
    var o2=document.createElement('button');o2.className='jp-opt';o2.innerHTML='<i class="fas fa-link" style="color:#ff4757;width:18px"></i>نسخ رابط التضمين فقط';o2.onclick=function(){copyText(u,'تم نسخ الرابط')};b.appendChild(o2);
  });
}
function share(){
  var o=S.opts||{},u=o.shareUrl||location.href,t=o.title||document.title;
  if(navigator.share){navigator.share({title:t,text:t,url:u}).catch(function(){});return}
  var done=function(){toast('تم نسخ الرابط')};
  var fb=function(){var i=document.createElement('input');i.value=u;i.style.cssText='position:fixed;opacity:0';document.body.appendChild(i);i.select();try{document.execCommand('copy');done()}catch(e){prompt('انسخ الرابط',u)}i.remove()};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(done,fb);else fb();
}
function act(a){
  switch(a){
    case 'heart':heart();break;
    case 'dl':openDownload();break;
    case 'shot':grabShot();break;
    case 'share':share();break;
    case 'copylink':copyText((S.opts&&S.opts.shareUrl)||location.href,'تم نسخ الرابط');break;
    case 'embed':openEmbed();break;
    case 'list':if(isFs())exitFs();try{S.opts.onList()}catch(e){}break;
    case 'report':openReport();break;
    case 'more':openMore();break;
    case 'lock':lock();break;
    case 'loop':toggleLoop();break;
    case 'speed':openSpeed();break;
    case 'qual':openQuality();break;
    case 'audio':openAudio();break;
    case 'sub':openSubModal();break;
  }
}
root.addEventListener('click',function(e){var b=e.target.closest('.jp-pill[data-a]');if(b)act(b.dataset.a)});
$('#fsMore').onclick=function(){S.fsOpen=!S.fsOpen;$('#fsX').classList.toggle('open',S.fsOpen);showCtrls()};
$('#jpQ').onclick=openQuality;
$('#jpAU').onclick=openAudio;
$('#jpCC').onclick=function(){S.subOn=!S.subOn;syncCC();if(!S.subOn)$('#jpSub').style.display='none';toast(S.subOn?'الترجمة مفعّلة':'الترجمة متوقفة')};
$('#jpClose').onclick=close;
$('#jpMin').onclick=enterMini;

function syncPills(){
  root.querySelectorAll('.jp-pill[data-a="lock"]').forEach(function(b){b.classList.toggle('on',S.locked)});
}
function syncLoop(){root.querySelectorAll('.jp-pill[data-a="loop"]').forEach(function(b){b.classList.toggle('on',vid.loop);b.querySelector('span').textContent=vid.loop?'يتكرر':'تكرار'})}
function toggleLoop(){vid.loop=!vid.loop;syncLoop();toast(vid.loop?'التكرار مفعّل':'التكرار متوقف')}
function updSpeedLbl(){$('#fsSp').textContent=S.speed===1?'السرعة':S.speed+'×'}
function setSpeed(v){S.speed=v;vid.playbackRate=v;updSpeedLbl()}
function syncHeart(){
  var f=S.opts&&S.opts.fav&&S.opts.fav.is();
  root.querySelectorAll('.jp-pill[data-a="heart"]').forEach(function(b){
    b.classList.toggle('on',!!f);b.querySelector('i').className=(f?'fas':'far')+' fa-heart';
    b.querySelector('span').textContent=f?'محفوظة':'المفضلة';
  });
}
async function heart(){
  if(!S.opts||!S.opts.fav)return;
  if(isFs()&&!S.opts.fav.is())exitFs();
  var r=await S.opts.fav.toggle();if(r===null)return;
  syncHeart();toast(r?'أُضيف إلى المفضلة':'أُزيل من المفضلة');
}

/* ───────────── glass modals ───────────── */
function circleCenter(){var c=dl.circle;if(!c)return null;var r=c.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}}
function morph(m,from,out,done){
  var bx=m.querySelector('.jp-box');if(!bx||!from){done&&done();return}
  var r=bx.getBoundingClientRect(),o=(from.x-r.left)+'px '+(from.y-r.top)+'px';
  bx.style.transformOrigin=o;
  var a=[{transform:'scale(.06)',opacity:0},{transform:'scale(1)',opacity:1}];if(out)a.reverse();
  var an=bx.animate(a,{duration:out?240:300,easing:out?'cubic-bezier(.5,0,.8,.4)':'cubic-bezier(.2,.9,.3,1.05)',fill:'both'});
  m.animate(out?[{opacity:1},{opacity:0}]:[{opacity:0},{opacity:1}],{duration:out?240:300,fill:'both'});
  an.onfinish=function(){done&&done()};
}
function closeModal(toCircle){
  var m=S.modal;if(!m)return;S.modal=null;
  var c=dl.circle;
  if(toCircle===true&&c&&!m.dataset.closing){
    m.dataset.closing=1;m.style.animation='none';
    morph(m,circleCenter(),true,function(){m.remove();try{showCtrls()}catch(e){}c.classList.remove('hid');c.classList.add('pop');setTimeout(function(){c.classList.remove('pop')},350)});
    return;
  }
  m.remove();if(c&&c.classList.contains('hid')){c.classList.remove('hid');c.classList.add('pop');setTimeout(function(){c.classList.remove('pop')},350)}try{showCtrls()}catch(e){}
}
function modal(title,icon,build){
  closeModal();
  var m=document.createElement('div');m.className='jp-modal';
  m.innerHTML='<div class="jp-box"><div class="jp-bh"><span><i class="fas '+icon+'"></i>'+title+'</span><button class="jp-x"><i class="fas fa-times"></i></button></div><div class="jp-bb"></div></div>';
  build($('.jp-bb',m),m);
  var t0=Date.now();m.addEventListener('click',function(e){if(Date.now()-t0<600){e.stopPropagation();e.preventDefault()}},true);m.addEventListener('click',function(e){if(e.target===m)closeModal()});
  $('.jp-x',m).onclick=closeModal;
  (isFs()?wrap:root).appendChild(m);S.modal=m;return m;
}

/* ───────────── مسارات صوتية متعددة داخل الملف (mkv/mp4): إعادة تغليف MSE عبر Mediabunny ─────────────
   الفيديو يبقى على <video> الأصلي حتى تختار لغة مختلفة عن المسار الأول؛ عندها يُقرأ الملف مرة واحدة
   ويُعاد تغليفه إلى MP4 مجزّأ يحمل الفيديو + المسار المختار فقط (دون إعادة ترميز الفيديو) ويُسلَّم لـ MediaSource. */
var E={on:false,mb:null,mbP:null,input:null,vTrack:null,tr:[],tracks:[],url:'',aIdx:0,pn:0,fail:false,busy:false,gen:0,ms:null,sb:null,blob:'',mime:'',conv:null,q:[],offKnown:false,finished:false,dur:0};
var MUT=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'muted');
var MSE_=window.MediaSource||window.ManagedMediaSource;
var REMUX_A=['aac','mp3','opus','flac'];
function mbLoad(){
  if(E.mb)return Promise.resolve(E.mb);
  if(E.mbP)return E.mbP;
  var urls=['https://cdn.jsdelivr.net/npm/mediabunny@1.61.3/+esm','https://esm.sh/mediabunny@1.61.3'];
  E.mbP=(async function(){
    for(var i=0;i<urls.length;i++){try{E.mb=await import(urls[i]);return E.mb}catch(e){}}
    E.mbP=null;throw new Error('mediabunny');
  })();
  return E.mbP;
}
function cat(a){var n=0;a.forEach(function(x){n+=x.byteLength});var o=new Uint8Array(n),p=0;a.forEach(function(x){o.set(x,p);p+=x.byteLength});return o}
function sbWait(){return new Promise(function(r){if(!E.sb||!E.sb.updating)return r();E.sb.addEventListener('updateend',function(){r()},{once:true})})}
async function sbAppend(buf){
  await sbWait();
  for(var k=0;k<4;k++){
    try{E.sb.appendBuffer(buf);await sbWait();return}
    catch(e){if(e&&e.name==='QuotaExceededError')await sbEvict(true);else throw e}
  }
  throw new Error('quota');
}
async function sbEvict(force){
  var b=vid.buffered;if(!b.length||!E.sb)return;
  var keep=force?10:40,ct=vid.currentTime;
  if(b.start(0)<ct-keep){try{await sbWait();E.sb.remove(b.start(0),ct-keep);await sbWait()}catch(e){}}
}
function sbAhead(){
  var b=vid.buffered,ct=vid.currentTime;
  for(var i=0;i<b.length;i++)if(ct>=b.start(i)-.3&&ct<=b.end(i))return b.end(i)-ct;
  return 0;
}
function mseTear(){
  E.gen++;try{E.conv&&E.conv.cancel()}catch(e){}E.conv=null;E.q=[];
  if(E.blob){try{URL.revokeObjectURL(E.blob)}catch(e){}}
  E.ms=null;E.sb=null;E.blob='';E.mime='';E.finished=false;
}
async function mseMime(A){
  var v=await E.vTrack.getCodecParameterString(),a=REMUX_A.indexOf(A.codec)>=0?await A.tr.getCodecParameterString():'mp4a.40.2';
  return 'video/mp4; codecs="'+v+', '+a+'"';
}
/* بدء مقطع جديد من الموضع from بالمسار المختار */
async function mseStart(from,idx,playAfter){
  var gen=++E.gen;try{E.conv&&E.conv.cancel()}catch(e){}E.conv=null;E.finished=false;E.q=[];E.offKnown=false;
  var A=E.tr[idx],MB=E.mb,mime=await mseMime(A);
  if(!MSE_||!MSE_.isTypeSupported(mime))throw new Error('unsupported');
  if(gen!==E.gen)return;
  if(!E.ms||E.ms.readyState==='closed'||E.mime!==mime){
    if(E.blob){try{URL.revokeObjectURL(E.blob)}catch(e){}}
    E.ms=new MSE_();E.blob=URL.createObjectURL(E.ms);
    var ms=E.ms;E.on=true;vid.src=E.blob;
    await new Promise(function(r){ms.addEventListener('sourceopen',r,{once:true})});
    if(gen!==E.gen)return;
    E.sb=ms.addSourceBuffer(mime);E.mime=mime;
    try{ms.duration=E.dur}catch(e){}
  }else{
    await sbWait();try{E.sb.abort()}catch(e){}
    try{await sbWait();E.sb.remove(0,Infinity);await sbWait()}catch(e){}
  }
  if(gen!==E.gen)return;
  var hdr=[],moofTs=null,pend=null;
  var out=new MB.Output({
    format:new MB.Mp4OutputFormat({fastStart:'fragmented',minimumFragmentDuration:2,
      onFtyp:function(d){hdr.push(d.slice())},
      onMoov:function(d){hdr.push(d.slice());E.q.push({kind:'init',data:cat(hdr)})},
      onMoof:function(d,pos,ts){pend=d.slice();moofTs=ts},
      onMdat:function(d){E.q.push({kind:'frag',data:cat([pend,d.slice()]),ts:moofTs});pend=null}}),
    target:new MB.NullTarget()});
  var conv=await MB.Conversion.init({
    input:E.input,output:out,video:{},
    audio:async function(t){if(t!==A.tr)return{discard:true};return REMUX_A.indexOf(A.codec)>=0?{}:{codec:'aac'}},
    trim:from>0?{start:from}:undefined
  });
  if(gen!==E.gen)return;
  if(!conv.isValid)throw new Error('invalid');
  E.conv=conv;
  msePump(gen,from,conv,playAfter);
}
async function msePump(gen,from,conv,playAfter){
  var fed=0,first=false;
  try{
    while(gen===E.gen){
      while(E.q.length&&gen===E.gen){
        var it=E.q.shift();
        if(it.kind==='init'){await sbAppend(it.data);continue}
        if(!E.offKnown){
          E.offKnown=true;var off=(from>0&&it.ts<from-1)?from:0;
          await sbWait();E.sb.timestampOffset=off;
        }
        await sbAppend(it.data);
        if(!first){first=true;
          if(from>0&&Math.abs(vid.currentTime-from)>1){try{vid.currentTime=Math.max(from,vid.buffered.length?vid.buffered.start(0):from)}catch(e){}}
          if(playAfter)vid.play().catch(function(){});
        }
        await sbEvict(false);
      }
      if(gen!==E.gen)return;
      if(E.finished)break;
      if(sbAhead()<30||!first){
        fed+=8;await conv.execute({until:fed});
        if(fed>=E.dur-from+1)E.finished=true;
      }else await new Promise(function(r){setTimeout(r,400)});
    }
    if(gen===E.gen&&E.finished){
      while(E.q.length&&gen===E.gen){await sbAppend(E.q.shift().data)}
      await sbWait();try{E.ms.endOfStream()}catch(e){}
    }
  }catch(e){
    if(gen===E.gen&&!(e&&/cancel/i.test(e.name||e.message||'')))engFail();
  }
}
/* فشل: نعود إلى تشغيل الملف الأصلي (بصوته الأول) من الموضع الحالي */
function engFail(msg){
  var was=E.on,t=vid.currentTime||0,play=!vid.paused,u=E.url;
  mseTear();E.on=false;E.tracks=[];E.tr=[];E.fail=true;E.busy=false;
  if(was&&u){
    S.curUrl=u;vid.src=u;
    vid.addEventListener('loadedmetadata',function(){try{vid.currentTime=t}catch(e){}if(play)vid.play().catch(function(){})},{once:true});
  }
  syncAudUI();toast(msg||'تعذّر تبديل الصوت',1);
}
function engReset(){mseTear();E.on=false;E.pn++;E.input=null;E.vTrack=null;E.tr=[];E.tracks=[];E.url='';E.fail=false;E.busy=false;E.aIdx=0;xReset()}
async function engSelect(i){
  var idx=-1;E.tr.forEach(function(t,k){if(t.i===i)idx=k});
  if(idx<0||E.busy||S.ad.busy||E.fail)return;
  if(E.on&&idx===E.aIdx)return;
  if(!E.on&&idx===0){syncAudUI();return}
  E.busy=true;var t=vid.currentTime||0,play=!vid.paused,pn=E.pn;
  try{
    if(!E.mb)await mbLoad();
    if(pn!==E.pn)return;
    if(!E.on)E.dur=isFinite(vid.duration)&&vid.duration>0?vid.duration:await E.input.computeDuration();
    E.aIdx=idx;
    $('#jpSpin').style.display='block';
    await mseStart(t,idx,play);
  }catch(e){if(pn===E.pn)engFail(e&&e.message==='unsupported'?'ترميز الصوت غير مدعوم على جهازك':null)}
  if(pn===E.pn)E.busy=false;
  syncAudUI();
}
/* التقديم خارج المخزَّن: نبدأ مقطعاً جديداً من الموضع */
vid.addEventListener('seeking',function(){
  if(!E.on||E.busy||S.ad.busy)return;
  var t=vid.currentTime,b=vid.buffered;
  for(var i=0;i<b.length;i++)if(t>=b.start(i)&&t<=b.end(i)-.5)return;
  E.busy=true;var pn=E.pn;
  $('#jpSpin').style.display='block';
  mseStart(t,E.aIdx,!vid.paused).catch(function(){if(pn===E.pn)engFail()}).then(function(){if(pn===E.pn)E.busy=false});
});
/* فحص الملف في الخلفية بعد بدء التشغيل: لا يؤخر البدء. يحتاج ≥2 مسار صوتي قابل للقراءة وفيديو */
async function engProbe(url){
  var pn=E.pn;
  if(E.fail||!MSE_||S.opts&&(S.opts.audioOnly||S.opts.yt)||Y.on||!url||isHls(url)||!/^https?:/i.test(url))return;
  if(nativeAud())return;
  try{
    var MB=await mbLoad();if(pn!==E.pn)return;
    var input=new MB.Input({source:new MB.UrlSource(url,{maxCacheSize:16*1048576,parallelism:1}),formats:MB.ALL_FORMATS});
    var at=await input.getAudioTracks();
    if(pn!==E.pn||at.length<2)return;
    var list=[];
    for(var i=0;i<at.length;i++){
      var t=at[i],lang='und',name='',dec=false;
      try{lang=await t.getLanguageCode()||'und'}catch(e){}
      try{name=await t.getName()||''}catch(e){}
      try{dec=await t.canDecode()}catch(e){}
      list.push({i:i,tr:t,lang:lang,name:name,dec:dec,codec:String(t.codec)});
    }
    var ok=list.filter(function(t){return t.dec});
    if(pn!==E.pn)return;
    if(ok.length<2){toast('ترميز المسارات الصوتية (AC3/DTS) غير مدعوم',1);return}
    var vt=await input.getPrimaryVideoTrack();
    if(!vt||pn!==E.pn)return;
    E.input=input;E.vTrack=vt;E.url=url;E.tr=ok;E.tracks=ok.map(function(t){return{i:t.i,lang:t.lang,name:t.name}});
    S.audN=0;
    var tries=0;(function go(){if(pn!==E.pn)return;if(S.ad.busy&&tries++<40){setTimeout(go,1000);return}autoAudio()})();
  }catch(e){if(pn===E.pn&&!E.fail)toast('تعذّر فحص المسارات الصوتية',1)}
}

/* ───────────── ملف صوتي خارجي (يضيفه الأدمين): عنصر <audio> متزامن مع الفيديو ───────────── */
var X={on:false,a:null,k:-1,vol:1,muted:false,bad:{}};
function xEv(){try{vid.dispatchEvent(new Event('volumechange'))}catch(e){}}
function xVol(){if(X.a){try{X.a.volume=X.vol}catch(e){}X.a.muted=!!X.muted}}
function xShim(){
  var d=function(n,o){o.configurable=true;Object.defineProperty(vid,n,o)};
  d('muted',{get:function(){return X.muted},set:function(v){X.muted=!!v;xVol();setTimeout(xEv,0)}});
  d('volume',{get:function(){return X.vol},set:function(v){X.vol=Math.min(1,Math.max(0,+v||0));xVol();setTimeout(xEv,0)}});
  try{MUT.set.call(vid,true)}catch(e){}
}
function xStop(){
  if(X.a){var a=X.a;X.a=null;a.onerror=null;try{a.pause()}catch(e){}a.removeAttribute('src');try{a.load()}catch(e){}}
}
function xOff(){
  xStop();
  if(X.on){
    try{delete vid.muted;delete vid.volume}catch(e){}
    try{MUT.set.call(vid,X.muted)}catch(e){}
    try{vid.volume=X.vol}catch(e){}
  }
  X.on=false;X.k=-1;
}
function xReset(){xOff();X.bad={}}
function xSync(force){
  var a=X.a;if(!a||a.readyState<1)return;
  var d=a.currentTime-vid.currentTime;
  if(force||Math.abs(d)>.3){try{a.currentTime=vid.currentTime}catch(e){}}
}
function xPlay(){
  if(!X.on||!X.a||S.ad.busy||vid.paused)return;
  xSync(true);X.a.playbackRate=vid.playbackRate||1;
  var p=X.a.play();if(p&&p.catch)p.catch(function(){});
}
function xSelect(k){
  var A=S.opts&&S.opts.audios&&S.opts.audios[k];if(!A||X.bad[k])return;
  if(!X.on){X.vol=vid.volume;X.muted=vid.muted;xShim();X.on=true}
  xStop();
  var a=new Audio();a.preload='auto';a.src=A.url;X.a=a;X.k=k;xVol();
  a.onerror=function(){if(X.a!==a)return;X.bad[k]=1;xOff();syncAudUI();toast('تعذّر تحميل المسار الصوتي',1)};
  a.addEventListener('loadedmetadata',function(){xSync(true);xPlay()},{once:true});
  xPlay();syncAudUI();
}
['play','playing','canplay'].forEach(function(ev){vid.addEventListener(ev,function(){if(X.on&&X.a&&X.a.paused)xPlay()})});
['pause','waiting','stalled','ended'].forEach(function(ev){vid.addEventListener(ev,function(){if(X.on&&X.a)try{X.a.pause()}catch(e){}})});
vid.addEventListener('seeking',function(){if(X.on&&X.a)try{X.a.pause()}catch(e){}});
vid.addEventListener('seeked',function(){if(X.on&&X.a){xSync(true);xPlay()}});
vid.addEventListener('ratechange',function(){if(X.on&&X.a)X.a.playbackRate=vid.playbackRate||1});
setInterval(function(){
  if(!X.on||!X.a||vid.paused||vid.seeking)return;
  if(S.ad.busy){try{X.a.pause()}catch(e){}return}
  if(X.a.paused){if(X.a.readyState>=2)xPlay();return}
  xSync(false);
},1000);

/* ───────────── المسارات الصوتية: أولوية العربية ثم الإنجليزية ثم الفرنسية ───────────── */
var AUP=[[/^(ar|ara)([-_]|$)/i,/عرب|arab/i],[/^(en|eng)([-_]|$)/i,/engl|إنج|انج/i],[/^(fr|fre|fra)([-_]|$)/i,/fran|فرن/i]];
var AUN={ar:'العربية',ara:'العربية',en:'الإنجليزية',eng:'الإنجليزية',fr:'الفرنسية',fre:'الفرنسية',fra:'الفرنسية',es:'الإسبانية',spa:'الإسبانية',de:'الألمانية',ger:'الألمانية',deu:'الألمانية',it:'الإيطالية',ita:'الإيطالية',tr:'التركية',tur:'التركية',ru:'الروسية',rus:'الروسية',ja:'اليابانية',jpn:'اليابانية',ko:'الكورية',kor:'الكورية',hi:'الهندية',hin:'الهندية',pt:'البرتغالية',por:'البرتغالية',zh:'الصينية',chi:'الصينية',zho:'الصينية',fa:'الفارسية',per:'الفارسية',fas:'الفارسية'};
/* مسارات الملف نفسه: HLS ثم audioTracks الأصلية (Safari) ثم مسارات Mediabunny */
function audBase(){
  var out=[],i;
  if(N.on){return N.tr.length>1?N.tr.map(function(t){return {i:t.i,lang:t.lang||'',name:t.name||''}}):out}
  try{
    if(S.hls&&S.hls.audioTracks&&S.hls.audioTracks.length>1){
      for(i=0;i<S.hls.audioTracks.length;i++){var t=S.hls.audioTracks[i];out.push({i:i,lang:t.lang||'',name:t.name||''})}
      return out;
    }
    var at=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'audioTracks');at=at&&vid.audioTracks;
    if(at&&at.length>1){for(i=0;i<at.length;i++)out.push({i:i,lang:at[i].language||'',name:at[i].label||''});return out}
  }catch(e){}
  if(E.tracks.length>1)return E.tracks.map(function(t){return {i:t.i,lang:t.lang,name:t.name}});
  return out;
}
/* ملفات صوتية خارجية أضافها الأدمين (المعرّفات تبدأ من 1000) */
function audExt(){
  var a=S.opts&&S.opts.audios,out=[];
  if(!Array.isArray(a))return out;
  a.forEach(function(x,k){if(x&&x.url&&!X.bad[k])out.push({i:1000+k,lang:String(x.lang||''),name:'',ext:true})});
  return out;
}
function audList(){
  var b=audBase(),x=audExt();
  if(!x.length)return b;
  if(!b.length){var ol=(S.opts&&S.opts.origLang)||'';b=[{i:0,lang:ol,name:'الصوت الأصلي',orig:true}]}
  return b.concat(x);
}
function audRank(t){for(var k=0;k<AUP.length;k++){if(AUP[k][0].test(t.lang)||AUP[k][1].test(t.name))return k}return 99}
function audKey(t){var r=audRank(t);return r<99?['ar','en','fr'][r]:(t.lang||t.name||'').toLowerCase()}
function audName(t){
  if(!t)return '';
  var l=(t.lang||'').toLowerCase(),k=AUN[l]||AUN[l.split(/[-_]/)[0]];
  if(!k&&AUP[0][1].test(t.name))k='العربية';else if(!k&&AUP[1][1].test(t.name))k='الإنجليزية';else if(!k&&AUP[2][1].test(t.name))k='الفرنسية';
  return k||t.name||t.lang||('مسار '+(t.i+1));
}
function audCur(){
  var l=audList(),i;if(!l.length)return null;
  if(N.on){for(i=0;i<N.tr.length;i++)if(N.tr[i].sel){for(var k=0;k<l.length;k++)if(l[k].i===N.tr[i].i)return l[k]}return l[0]}
  if(X.on&&X.k>=0){for(i=0;i<l.length;i++)if(l[i].i===1000+X.k)return l[i]}
  var bs=audBase();
  if(!bs.length)return l[0];
  if(E.tracks.length>1&&!(S.hls&&S.hls.audioTracks&&S.hls.audioTracks.length>1)&&!nativeAud()){
    var ci=E.on&&E.tr[E.aIdx]?E.tr[E.aIdx].i:0;
    for(i=0;i<bs.length;i++)if(bs[i].i===ci)return bs[i];
    return bs[0];
  }
  try{
    if(S.hls&&S.hls.audioTracks&&S.hls.audioTracks.length>1){var c=S.hls.audioTrack;for(i=0;i<bs.length;i++)if(bs[i].i===c)return bs[i]}
    else if(vid.audioTracks){for(i=0;i<bs.length;i++)if(vid.audioTracks[bs[i].i].enabled)return bs[i]}
  }catch(e){}
  return bs[0];
}
function nativeAud(){try{var d=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'audioTracks');var a=d&&vid.audioTracks;return !!(a&&a.length>1)}catch(e){return false}}
function audSet(t){
  if(t.i>=1000){xSelect(t.i-1000);syncAudUI();return}
  if(N.on){try{DZ.np_audio(t.i)}catch(e){}return}
  if(X.on)xOff();
  if(!audBase().length){syncAudUI();return}
  if(E.tracks.length>1&&!(S.hls&&S.hls.audioTracks&&S.hls.audioTracks.length>1)&&!nativeAud()){engSelect(t.i);return}
  try{
    if(S.hls&&S.hls.audioTracks&&S.hls.audioTracks.length>1)S.hls.audioTrack=t.i;
    else if(vid.audioTracks)for(var i=0;i<vid.audioTracks.length;i++)vid.audioTracks[i].enabled=(i===t.i);
  }catch(e){}
  syncAudUI();
}
function syncAudUI(){
  var m=audList().length>1;
  $('#jpAU').style.display=m?'flex':'none';$('#fsAU').style.display=m?'inline-flex':'none';
}
function audPref(){try{return localStorage.getItem('sp_aud')||''}catch(e){return ''}}
/* عند توفر عدة مسارات: يختار تلقائياً (اختيارك السابق، وإلا عربي > إنجليزي > فرنسي > الأول) */
function autoAudio(){
  var l=audList();syncAudUI();
  if(!S.open||l.length<2||S.audN===l.length)return;
  if(S.ad.busy){setTimeout(autoAudio,1500);return}
  S.audN=l.length;
  var pref=audPref(),best=null,i;
  if(pref)for(i=0;i<l.length;i++)if(audKey(l[i])===pref){best=l[i];break}
  if(!best){var br=99;l.forEach(function(t){var r=audRank(t);if(r<br){br=r;best=t}})}
  if(!best)best=l[0];
  var cur=audCur();
  if(!cur||cur.i!==best.i)audSet(best);
  toast('الصوت: '+audName(best),1);
}
function openAudio(){
  var l=audList();if(l.length<2){toast('لا توجد مسارات صوت أخرى');return}
  var cur=audCur();
  modal('لغة الصوت','fa-language',function(b){
    l.forEach(function(t){
      var o=document.createElement('button');o.className='jp-opt'+(cur&&cur.i===t.i?' on':'');o.textContent=audName(t);o.style.justifyContent='center';
      o.onclick=function(){audSet(t);try{localStorage.setItem('sp_aud',audKey(t))}catch(e){}closeModal();toast('الصوت: '+audName(t))};b.appendChild(o);
    });
  });
}
function openQuality(){
  modal('جودة الفيديو','fa-layer-group',function(b){
    S.quals.forEach(function(q,i){
      var o=document.createElement('button');o.className='jp-opt'+(i===S.qi?' on':'');o.textContent=q.label;o.style.justifyContent='center';
      o.onclick=function(){switchQuality(i);closeModal()};b.appendChild(o);
    });
  });
}
function openSpeed(){
  modal('سرعة التشغيل','fa-gauge-high',function(b){
    var g=document.createElement('div');g.className='jp-grid';
    [0.5,0.75,1,1.25,1.5,2].forEach(function(v){
      var o=document.createElement('button');o.className='jp-opt'+(S.speed===v?' on':'');o.textContent=v===1?'عادي':v+'×';
      o.onclick=function(){setSpeed(v);closeModal()};g.appendChild(o);
    });b.appendChild(g);
  });
}
function openMore(){
  modal('الإعدادات','fa-sliders',function(b){
    var rows=[
      ['speed','fa-gauge-high','سرعة التشغيل',S.speed===1?'عادي':S.speed+'×'],
      S.quals.length>1?['qual','fa-layer-group','جودة الفيديو',(S.quals[S.qi]||{}).label]:null,
      ['loop','fa-redo','تكرار الفيديو',vid.loop?'يعمل':'متوقف'],
      ['lock','fa-lock','قفل الشاشة',''],
      ['copylink','fa-link','نسخ رابط المشاهدة',''],
      (S.opts&&S.opts.embedUrl)?['embed','fa-code','رابط التضمين (iframe)','']:null,
      (S.opts&&S.opts.onList)?['list','fa-bookmark','إضافة إلى قائمة','']:null,
      audList().length>1?['audio','fa-language','لغة الصوت',audName(audCur())]:null,
      S.cues.length?['sub','fa-closed-captioning','إعدادات الترجمة','']:null
    ].filter(Boolean);
    rows.forEach(function(r){
      var o=document.createElement('button');o.className='jp-opt';
      o.innerHTML='<i class="fas '+r[1]+'" style="color:#ff4757;width:18px"></i>'+r[2]+'<span class="v">'+esc(r[3])+'</span>';
      o.onclick=function(){closeModal();act(r[0])};b.appendChild(o);
    });
  });
}
function openSubModal(){
  modal('إعدادات الترجمة','fa-closed-captioning',function(b){
    b.innerHTML=`
    <div class="jp-line"><span>إظهار الترجمة</span><button class="jp-opt" id="sm_t" style="width:auto;padding:6px 16px"></button></div>
    <div class="jp-line"><span>التزامن (ث)</span><div class="ct"><button id="sm_o1">−</button><b id="sm_ov"></b><button id="sm_o2">+</button></div></div>
    <div class="jp-line"><span>حجم الخط</span><div class="ct"><button id="sm_s1">−</button><b id="sm_sv"></b><button id="sm_s2">+</button></div></div>
    <div class="jp-line"><span>نوع الخط</span><select class="jp-sel" id="sm_f">${fontOpts()}</select></div>
    <div class="jp-line"><span>لون النص</span><div class="jp-cols" id="sm_c"></div></div>
    <div class="jp-line"><span>لون الظل</span><div class="jp-cols" id="sm_h"></div></div>`;
    var up=function(){
      $('#sm_t',b).textContent=S.subOn?'إخفاء':'إظهار';$('#sm_ov',b).textContent=S.subOff.toFixed(1);$('#sm_sv',b).textContent=subStyle.size;
      b.querySelectorAll('#sm_c i').forEach(function(i){i.classList.toggle('on',i.dataset.v===subStyle.color)});
      b.querySelectorAll('#sm_h i').forEach(function(i){i.classList.toggle('on',i.dataset.v===subStyle.shadow)});
    };
    $('#sm_f',b).value=subStyle.font;
    [['white','#fff'],['#ffff00','#ffff00'],['#00ffcc','#00ffcc'],['#ffaa00','#ffaa00'],['#ff6b6b','#ff6b6b'],['#a8ff78','#a8ff78']].forEach(function(c){
      var i=document.createElement('i');i.style.background=c[1];i.dataset.v=c[0];i.onclick=function(){subStyle.color=c[0];applySubStyle();up()};$('#sm_c',b).appendChild(i)});
    [['black','#000'],['#222244','#222244'],['#550000','#550000'],['#1a3a1a','#1a3a1a'],['none','linear-gradient(45deg,#aaa,#eee)']].forEach(function(c){
      var i=document.createElement('i');i.style.background=c[1];i.dataset.v=c[0];i.onclick=function(){subStyle.shadow=c[0];applySubStyle();up()};$('#sm_h',b).appendChild(i)});
    $('#sm_t',b).onclick=function(){S.subOn=!S.subOn;syncCC();up()};
    $('#sm_o1',b).onclick=function(){S.subOff=Math.round((S.subOff-.5)*10)/10;up()};
    $('#sm_o2',b).onclick=function(){S.subOff=Math.round((S.subOff+.5)*10)/10;up()};
    $('#sm_s1',b).onclick=function(){subStyle.size=Math.max(10,subStyle.size-2);applySubStyle();up()};
    $('#sm_s2',b).onclick=function(){subStyle.size=Math.min(48,subStyle.size+2);applySubStyle();up()};
    $('#sm_f',b).onchange=function(){subStyle.font=this.value;applySubStyle()};
    up();
  });
}
function openReport(){
  modal('الإبلاغ عن محتوى','fa-flag',function(b,m){
    ['الفيديو لا يشتغل','الصوت غير متزامن','مشكلة في الترجمة','جودة سيئة','محتوى غير لائق','أخرى'].forEach(function(r){
      var o=document.createElement('button');o.className='jp-opt';o.textContent=r;o.onclick=function(){sendReport(r)};b.appendChild(o);
    });
  });
}
function sendReport(reason){
  closeModal();
  try{S.opts&&S.opts.onReport&&S.opts.onReport(reason)}catch(e){}
  var f=new FormData();f.append('email','send@jawrab.txt');f.append('name',(S.opts&&S.opts.title)||'');f.append('message',reason);
  fetch(REPORT_URL,{method:'POST',body:f,headers:{Accept:'application/json'}}).then(function(r){toast(r.ok?'تم إرسال الإبلاغ':'فشل الإرسال')}).catch(function(){toast('تعذر الاتصال')});
}

/* ───────────── autoplay next ───────────── */
function startNext(n){
  var el=$('#jpNext'),ring=$('#jpRing'),num=$('#jpNum'),c=5;
  $('#jpNL').textContent='التالي: '+(n.title||'');
  el.classList.add('on');num.textContent=c;ring.style.strokeDashoffset='0';
  clearInterval(S.nextT);
  S.nextT=setInterval(function(){
    c--;num.textContent=c;ring.style.strokeDashoffset=String((5-c)/5*201);
    if(c<=0){cancelNext();n.play()}
  },1000);
  $('#jpNC').onclick=cancelNext;
  $('#jpNP').onclick=function(){cancelNext();n.play()};
}
function cancelNext(){clearInterval(S.nextT);$('#jpNext').classList.remove('on')}

/* ───────────── VAST ads ───────────── */
function ext(a,b){var r={},k;for(k in a)r[k]=a[k];for(k in b)r[k]=b[k];return r}
function adLog(m,x){try{(S.ad.dbg=S.ad.dbg||[]).push({t:Date.now(),m:m,u:x&&x.url||''});if(S.ad.dbg.length>30)S.ad.dbg.shift();console.warn('[SP ad]',m,x&&x.url||'')}catch(e){}}
/* الدولة: من وركر sp-media (/geo) وتُخزَّن للجلسة */
function geoInit(){
  if(S.geoP)return S.geoP;
  var c=null;try{c=sessionStorage.getItem('sp_geo')}catch(e){}
  if(c!==null){S.geo=c;S.geoP=Promise.resolve();return S.geoP}
  var m=vastProxy();S.geo='';
  if(!m){S.geoP=Promise.resolve();return S.geoP}
  S.geoP=Promise.race([fetch(m+'/geo').then(function(r){return r.json()}).then(function(j){S.geo=(j&&j.c)||'';try{sessionStorage.setItem('sp_geo',S.geo)}catch(e){}}).catch(function(){}),new Promise(function(r){setTimeout(r,1500)})]);
  return S.geoP;
}
function geoOk(g){
  if(!g||!g.mode||g.mode==='all'||!g.list||!g.list.length)return true;
  if(!S.geo)return true;
  var has=g.list.indexOf(S.geo)>-1;
  return g.mode==='inc'?has:!has;
}
function dateOk(t){
  var d=new Date(),s=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);
  if(t.from&&s<t.from)return false;
  if(t.to&&s>t.to)return false;
  return true;
}
function adId(t){if(t.id)return t.id;var s=t.url||t.video||'',h=5381,i;for(i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return 'x'+(h>>>0).toString(36)}
/* إحصاءات: يلتقطها index.html ويحفظها في Firestore */
function adEv(ev,tg,pos,x){try{var o=S.opts||{};window.dispatchEvent(new CustomEvent('sp-ad',{detail:{ev:ev,id:tg._id||adId(tg),name:tg.name||'',pos:pos||'',sk:o.sk||'',title:o.title||'',cc:S.geo||'',x:x||''}}))}catch(e){}}
function placesOf(c,t){var q=t.place;if(q&&q.on)return{pre:!!q.pre,post:!!q.post,m:q.m||[],p:q.p||[]};return{pre:c.preroll!==false,post:!!c.postroll,m:c.atMinutes||[],p:c.atPercents||[]}}
function tagsAt(c,kind,val){return function(t){var q=placesOf(c,t);return kind==='pre'?q.pre:kind==='post'?q.post:(kind==='m'?q.m:q.p).indexOf(val)>-1}}
function vastProxy(){var m=(window.SP_CONFIG||{}).media;return m&&!/REPLACE/.test(m)?m:''}
/* الإعدادات الفعلية للإعلان لهذا الفيديو: عام + تخصيص الفيلم/الحلقة (auto | custom | off) */
function adCfg(){
  var g=S.ad.cfg,o=S.opts;
  if(!o||o.yt)return null;
  var ov=o.ad||{};
  if(ov.mode==='off')return null;
  if(ov.mode==='direct'&&/^https?:\/\//i.test(ov.video||''))
    return ext(ext({preroll:true,atMinutes:[],atPercents:[50],maxPerVideo:2,skippable:true,skipAfter:5},g||{}),{enabled:true,_tags:[ov],_custom:true});
  if(ov.mode==='custom'&&/^https?:\/\//i.test(ov.url||''))
    return ext(ext({preroll:true,atMinutes:[],atPercents:[50],maxPerVideo:2,skippable:true,skipAfter:5},g||{}),{enabled:true,_tags:[{url:ov.url}],_custom:true});
  if(!g||!g.enabled)return null;
  if(!geoOk(g.geo))return null;
  var k=o.cat||(o.kind==='episode'?'series':'movie');
  if(g.cats){if(g.cats[k]===false)return null}
  else{if(o.kind==='movie'&&g.movies===false)return null;if(o.kind==='episode'&&g.episodes===false)return null}
  if(g.audience==='guests'&&o.isUser&&o.isUser())return null;
  var tg=(g.tags&&g.tags.length?g.tags:(g.url?[{url:g.url}]:[])).filter(function(x){return x&&(x.url||x.video)&&x.on!==false&&geoOk(x.geo)&&dateOk(x)});
  if(!tg.length)return null;
  return ext(g,{_tags:tg});
}
function adDay(){try{var j=JSON.parse(localStorage.getItem('sp_adday')||'{}');return j.d===new Date().toDateString()?(j.n|0):0}catch(e){return 0}}
function adDayInc(){try{localStorage.setItem('sp_adday',JSON.stringify({d:new Date().toDateString(),n:adDay()+1}))}catch(e){}}
function adAllowed(){
  var c=adCfg();if(!c)return false;
  if(S.ad.count>=(c.maxPerVideo||10))return false;
  if(!c._custom){
    if(c.gapMin&&S.ad.last&&Date.now()-S.ad.last<c.gapMin*60000)return false;
    if(c.dayMax&&adDay()>=c.dayMax)return false;
  }
  return true;
}
function adOrder(c){
  var t=c._tags.slice(),m=c.order||'seq';
  if(t.length<2)return t;
  if(m==='rand'){t.sort(function(){return Math.random()-.5});return t}
  if(m==='seq'){var i=0;try{i=(+localStorage.getItem('sp_adi')||0)%t.length;localStorage.setItem('sp_adi',String(i+1))}catch(e){}return t.slice(i).concat(t.slice(0,i))}
  return t;
}
function adFire(list,x){(list||[]).forEach(function(u){try{(new Image()).src=u.replace(/\[(TIMESTAMP|CACHEBUSTING|RANDOM)\]/g,Date.now()).replace(/\[ERRORCODE\]/g,(x&&x.err)||900)}catch(e){}})}
/* جلب XML: مباشرة ثم عبر الوركر ثم عبر البروكسي (يتجاوز حظر CORS) */
async function vastText(url){
  var tries=[url],m=vastProxy(),err;
  if(m)tries.push(m+'/vast?u='+encodeURIComponent(url));
  tries.push(CORS_PROXY+encodeURIComponent(url));
  var ms=((S.ad.cfg&&S.ad.cfg.timeoutSec)||7)*1000;
  for(var i=0;i<tries.length;i++){
    var ctl=new AbortController(),t=setTimeout(function(){ctl.abort()},ms);
    try{var r=await fetch(tries[i],{signal:ctl.signal}),tx=await r.text();if(/<VAST/i.test(tx)){S.ad.via=i;return tx}err=new Error('not vast')}
    catch(e){err=e}finally{clearTimeout(t)}
  }
  throw err||new Error('vast fetch failed');
}
function vastCollect(doc,acc){
  [].forEach.call(doc.querySelectorAll('Impression'),function(x){var u=x.textContent.trim();if(u)acc.imps.push(u)});
  [].forEach.call(doc.querySelectorAll('Tracking'),function(x){var e=x.getAttribute('event'),u=x.textContent.trim();if(e&&u)(acc.track[e]=acc.track[e]||[]).push(u)});
  [].forEach.call(doc.querySelectorAll('ClickTracking'),function(x){var u=x.textContent.trim();if(u)acc.clicks.push(u)});
  [].forEach.call(doc.querySelectorAll('Error'),function(x){var u=x.textContent.trim();if(u)acc.errs.push(u)});
}
async function fetchVast(url,depth,acc){
  acc=acc||{imps:[],track:{},clicks:[],errs:[],click:'',url:null};
  var doc=new DOMParser().parseFromString(await vastText(url),'text/xml');
  vastCollect(doc,acc);
  var w=doc.querySelector('VASTAdTagURI');
  if(w&&(depth||0)<4)return fetchVast(w.textContent.trim(),(depth||0)+1,acc);
  var best=null,bh=0;
  doc.querySelectorAll('MediaFile').forEach(function(mf){
    var ty=mf.getAttribute('type')||'',h=+mf.getAttribute('height')||0;
    if(/mp4|video/.test(ty)&&!/javascript|flash/.test(ty)){if(!best||(h<=720&&h>=bh)||(bh>720&&h<bh)){best=mf.textContent.trim();bh=h}}
  });
  var ct=doc.querySelector('ClickThrough');
  acc.url=best;acc.click=ct?ct.textContent.trim():'';
  return acc;
}
function showAd(done,pos,flt){
  var cfg=adCfg(),fin=false;
  var end=function(){if(fin)return;fin=true;done()};
  if(!cfg){return end()}
  var tags=adOrder(ext(cfg,{_tags:cfg._tags.filter(flt||function(){return true})}));
  if(!tags.length){return end()}
  S.ad.busy=true;S.ad.count++;
  var ti=0;
  var runAd=function(ad,tg){
    var box=$('#jpAd'),sk=$('#jpAdS'),skT=$('#jpAdSt'),skR=$('#jpAdR'),adT=$('#jpAdT'),adPB=$('#jpAdPB'),left0=0,cd=$('#jpAdC'),left=(ad.skipAfter!=null?+ad.skipAfter:(cfg.skipAfter==null?5:+cfg.skipAfter)),skippable=(ad.skippable!=null?ad.skippable:cfg.skippable)!==false,cta=$('#jpAdCta'),iv=0,wd=0,started=false,sent={};
    var trk=function(ev){if(sent[ev])return;sent[ev]=1;adFire(ad.track[ev])};
    try{vid.pause()}catch(e){}
    $('#jpSub').style.display='none';
    var reset=function(){clearInterval(iv);clearTimeout(wd);adV.onplaying=adV.ontimeupdate=null;adV.pause();adV.removeAttribute('src');box.classList.remove('on');sk.classList.remove('on');cta.classList.remove('on');sk.classList.remove('wait');cd.textContent='';adT.textContent='';adPB.style.width='0'};
    var cleanup=function(){reset();adV.load();S.ad.busy=false;S.ad.stop=null;showCtrls();end()};
    S.ad.stop=function(){fin=true;reset();S.ad.busy=false;S.ad.stop=null};
    var go=function(){if(ad.click){adFire(ad.clicks);adEv('clk',tg,pos);window.open(ad.click,'_blank')}};
    box.onclick=function(e){if(e.target.closest('#jpAdS')||e.target.closest('#jpAdCta'))return;go()};
    cta.textContent=ad.cta||'زيارة الموقع';cta.onclick=function(e){e.stopPropagation();go()};
    sk.onclick=function(e){e.stopPropagation();if(sk.classList.contains('wait'))return;trk('skip');adEv('skp',tg,pos,Math.round(adV.currentTime||0));cleanup()};
    adV.onended=function(){trk('complete');adEv('cmp',tg,pos);cleanup()};
    adV.onerror=function(){adLog('media error',{url:ad.url});adEv('fail',tg,pos,'media');adFire(ad.errs,{err:405});cleanup()};
    adV.onplaying=function(){if(started)return;started=true;clearTimeout(wd);S.ad.last=Date.now();adDayInc();adFire(ad.imps);adEv('imp',tg,pos);trk('creativeView');trk('start')};
    adV.ontimeupdate=function(){var d=adV.duration,p=d?adV.currentTime/d:0;if(d&&isFinite(d)){adPB.style.width=(p*100)+'%';var r=Math.max(0,Math.ceil(d-adV.currentTime));adT.textContent=Math.floor(r/60)+':'+('0'+r%60).slice(-2)}if(p>=.25)trk('firstQuartile');if(p>=.5)trk('midpoint');if(p>=.75)trk('thirdQuartile')};
    wd=setTimeout(function(){if(!started){adLog('start timeout',{url:ad.url});adEv('fail',tg,pos,'timeout');adFire(ad.errs,{err:402});cleanup()}},((cfg.timeoutSec||7)+5)*1000);
    adV.src=ad.url;box.classList.add('on');if(ad.click)cta.classList.add('on');
    left0=left;
    var tick=function(){
      if(!skippable){cd.textContent='الإعلان قيد التشغيل';return}
      sk.classList.add('on');
      if(left>0){sk.classList.add('wait');skT.textContent='تخطي بعد '+left;skR.style.strokeDashoffset=String(50.3*(1-left/(left0||1)))}
      else{sk.classList.remove('wait');skT.textContent='تخطي الإعلان';cd.textContent=''}
    };
    tick();
    iv=setInterval(function(){if(left>0){left--;tick()}},1000);
    adV.muted=false;adV.volume=1;
    adV.play().catch(function(){adV.muted=true;adV.play().catch(function(){adLog('play blocked',{url:ad.url});adEv('fail',tg,pos,'blocked');cleanup()})});
  };
  var next=function(){
    if(fin)return;
    if(ti>=tags.length||ti>=3){S.ad.busy=false;S.ad.count--;return end()}
    var tg=tags[ti++];tg._id=adId(tg);
    if(tg.video){runAd({url:tg.video,imps:[],track:{},clicks:[],errs:[],click:tg.click||'',cta:tg.cta||'',skipAfter:tg.skipAfter,skippable:tg.skippable},tg);return}
    fetchVast(tg.url,0).then(function(ad){
      if(fin)return;
      if(!ad.url){adLog('no fill',tg);adEv('fail',tg,pos,'nofill');adFire(ad.errs,{err:303});return next()}
      runAd(ad,tg);
    }).catch(function(e){adLog('fetch failed: '+(e&&e.message),tg);adEv('fail',tg,pos,'fetch');next()});
  };
  next();
}
function stopAd(){if(S.ad.stop)S.ad.stop();$('#jpAd').classList.remove('on');S.ad.busy=false}
function checkAds(){
  if(Y.on)return;
  if(S.ad.busy||!adAllowed())return;
  var c=adCfg(),d=vid.duration;
  if(!c||!d||!isFinite(d)||vid.paused&&vid.currentTime===0)return;
  if(c.minDurationMin&&d/60<c.minDurationMin)return;
  var due=null,t=vid.currentTime,ms={},ps={};
  c._tags.forEach(function(tg){var q=placesOf(c,tg);q.m.forEach(function(x){ms[x]=1});q.p.forEach(function(x){ps[x]=1})});
  Object.keys(ms).forEach(function(k){var m=+k,key='m'+m;if(!due&&!S.ad.fired[key]&&t>=m*60){S.ad.fired[key]=1;due={pos:key,f:tagsAt(c,'m',m)}}});
  Object.keys(ps).forEach(function(k){var q=+k,key='p'+q;if(!due&&!S.ad.fired[key]&&t>=d*q/100){S.ad.fired[key]=1;due={pos:key,f:tagsAt(c,'p',q)}}});
  if(due)showAd(function(){vid.play().catch(function(){})},due.pos,due.f);
}

/* ───────────── mini player ───────────── */
function fitSm(){try{wrap.classList.toggle('sm',!S.mini&&!wrap.classList.contains('fs')&&wrap.clientHeight>0&&wrap.clientHeight<=300)}catch(e){}}
if(window.ResizeObserver)new ResizeObserver(fitSm).observe(wrap);else window.addEventListener('resize',fitSm);
function syncMini(){$('#mbP').innerHTML='<i class="fas fa-'+(vid.paused?'play':'pause')+'"></i>'}
function enterMini(){
  if(S.mini||!S.open)return;
  closeModal();if(isFs())exitFs();
  S.mini=true;root.classList.add('mini');document.body.classList.remove('lock');
  wrap.removeAttribute('style');wrap.style.left='12px';wrap.style.top=(window.innerHeight-230)+'px';
  syncMini();
}
function exitMini(){
  S.mini=false;root.classList.remove('mini');document.body.classList.add('lock');wrap.removeAttribute('style');$('#jpMB').classList.remove('show');applyAR();fitSm();
}
$('#mbX').onclick=function(e){e.stopPropagation();exitMini()};
$('#mbP').onclick=function(e){e.stopPropagation();togglePlay()};
$('#mbC').onclick=function(e){e.stopPropagation();close()};
var mdrag=null,mbT;
wrap.addEventListener('pointerdown',function(e){
  if(!S.mini||e.target.closest('button'))return;
  var r=wrap.getBoundingClientRect();mdrag={sx:e.clientX,sy:e.clientY,l:r.left,t:r.top,moved:false};wrap.setPointerCapture(e.pointerId);
});
wrap.addEventListener('pointermove',function(e){
  if(!mdrag||!S.mini)return;
  var dx=e.clientX-mdrag.sx,dy=e.clientY-mdrag.sy;if(Math.abs(dx)>5||Math.abs(dy)>5)mdrag.moved=true;
  if(!mdrag.moved)return;
  var W=window.innerWidth,H=window.innerHeight,w=wrap.offsetWidth,h=wrap.offsetHeight;
  wrap.style.transition='none';
  wrap.style.left=Math.max(6,Math.min(W-w-6,mdrag.l+dx))+'px';
  wrap.style.top=Math.max(6,Math.min(H-h-70,mdrag.t+dy))+'px';
});
wrap.addEventListener('pointerup',function(){
  if(!mdrag||!S.mini){mdrag=null;return}
  var d=mdrag;mdrag=null;
  if(!d.moved){var mb=$('#jpMB');mb.classList.add('show');clearTimeout(mbT);mbT=setTimeout(function(){mb.classList.remove('show')},2500);return}
  var W=window.innerWidth,w=wrap.offsetWidth,left=parseFloat(wrap.style.left);
  wrap.style.transition='left .25s cubic-bezier(.16,1,.3,1)';
  wrap.style.left=((left+w/2<W/2)?8:W-w-8)+'px';
});

/* swipe down - mini */
var sw=null;
wrap.addEventListener('touchstart',function(e){
  if(S.mini||S.locked||isFs()||S.ad.busy)return;
  if(e.target.closest('.jp-ctrl,.jp-touch,.jp-top,button'))return;
  var t=e.touches[0];sw={x:t.clientX,y:t.clientY,on:false};
},{passive:true});
wrap.addEventListener('touchmove',function(e){
  if(!sw)return;var t=e.touches[0],dy=t.clientY-sw.y,dx=Math.abs(t.clientX-sw.x);
  if(!sw.on){if(dy>12&&dx<dy*.6)sw.on=true;else return}
  if(e.cancelable)e.preventDefault();
  var k=Math.min(1,dy/(window.innerHeight*.4));
  wrap.style.transform='translateY('+dy*.5+'px) scale('+(1-k*.25)+')';wrap.style.opacity=String(1-k*.4);
},{passive:false});
wrap.addEventListener('touchend',function(e){
  if(!sw)return;var was=sw.on,dy=e.changedTouches[0].clientY-sw.y;sw=null;
  if(!was)return;
  wrap.style.transform='';wrap.style.opacity='';
  if(dy>window.innerHeight*.18)enterMini();
},{passive:true});
window.addEventListener('popstate',function(){if(S.open&&!S.mini&&!(S.opts&&S.opts.embed)){if(isFs())exitFs();else enterMini()}});

/* auto PiP */
document.addEventListener('visibilitychange',function(){
  if(document.hidden){
    if(S.open&&!S.mini&&!vid.paused&&!S.ad.busy&&document.pictureInPictureEnabled&&vid.readyState>=2)vid.requestPictureInPicture().catch(function(){});
  }else if(document.pictureInPictureElement){document.exitPictureInPicture().catch(function(){})}
});

/* keyboard */
document.addEventListener('keydown',function(e){
  if(!S.open||S.mini||S.locked||/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName||''))return;
  if(e.code==='Space'){e.preventDefault();togglePlay()}
  else if(e.code==='ArrowRight'){vid.currentTime+=10;jump($('#jpJF'))}
  else if(e.code==='ArrowLeft'){vid.currentTime=Math.max(0,vid.currentTime-10);jump($('#jpJB'))}
  else if(e.key==='f'||e.key==='F'){isFs()?exitFs():enterFs()}
  else if(e.key==='m'||e.key==='M'){vid.muted=!vid.muted}
  else if(e.key==='Escape'&&!isFs()){enterMini()}
});

/* ───────────── download ───────────── */
var dl={cur:null,circle:null,hidden:false,pct:0};
function triggerSave(blob,name){
  var u=URL.createObjectURL(blob),a=document.createElement('a');a.style.cssText='position:fixed;opacity:0';a.href=u;a.download=name;
  document.body.appendChild(a);setTimeout(function(){a.click();setTimeout(function(){a.remove();URL.revokeObjectURL(u)},1500)},100);
}
async function getRes(url,signal,asText,hdr){
  var tryF=async function(u){var r=await fetch(u,hdr?{signal:signal,headers:hdr}:{signal:signal});if(!r.ok)throw new Error('HTTP '+r.status);return r};
  var r;try{r=await tryF(url)}catch(e){if(e.name==='AbortError')throw e;r=await tryF(CORS_PROXY+encodeURIComponent(url))}
  return r;
}
async function dlFile(url,signal,onP){
  var r=await getRes(url,signal),total=+r.headers.get('content-length')||0,rd=r.body.getReader(),ch=[],l=0;
  for(;;){var x=await rd.read();if(x.done)break;ch.push(x.value);l+=x.value.length;onP(total?l/total:0,l)}
  return new Blob(ch,{type:'video/mp4'});
}
async function dlHls(url,signal,onP){
  var base=url,txt=await (await getRes(url,signal)).text();
  if(txt.indexOf('#EXT-X-STREAM-INF')>-1){
    var L=txt.split('\n').map(function(x){return x.trim()}),best=null,bw=-1;
    for(var i=0;i<L.length;i++){if(L[i].indexOf('#EXT-X-STREAM-INF')===0){var m=L[i].match(/BANDWIDTH=(\d+)/),b=m?+m[1]:0;if(b>bw&&L[i+1]&&L[i+1][0]!=='#'){bw=b;best=L[i+1]}}}
    if(!best)throw new Error('no variant');
    base=new URL(best,url).href;txt=await (await getRes(base,signal)).text();
  }
  var segs=txt.split('\n').map(function(x){return x.trim()}).filter(function(x){return x&&x[0]!=='#'}).map(function(x){return new URL(x,base).href});
  if(!segs.length)throw new Error('no segments');
  var parts=[],tot=0;
  for(var j=0;j<segs.length;j++){
    var buf=new Uint8Array(await (await getRes(segs[j],signal)).arrayBuffer());parts.push(buf);tot+=buf.length;onP((j+1)/segs.length,tot);
  }
  return new Blob(parts,{type:'video/mp2t'});
}
var DLS=[],dlSeq=0,refresher=null,DLQ='sp_dlq',_db=null;
var FK='sp_files';
function fMeta(){try{return JSON.parse(localStorage.getItem(FK)||'{}')}catch(e){return{}}}
function fSet(m){try{localStorage.setItem(FK,JSON.stringify(m))}catch(e){}}
function repKey(r){return r&&r.tmdbId?(r.type+':'+r.tmdbId+':'+(r.season||0)+':'+(r.episode||0)):''}
function hasLocal(k){var m=k&&fMeta()[k];return !!(m&&m.v!==false)}
function hasSub(k){var m=k&&fMeta()[k];return !!(m&&m.sub)}
function subLocal(k){
  if(!hasSub(k))return Promise.resolve('');
  return idbTx('readonly',function(s){return s.get('f:'+k+':sub')}).then(function(b){return b||''}).catch(function(){return''});
}
function localSave(k,kind){
  var m=fMeta()[k]||{};
  if(kind==='sub')return subLocal(k).then(function(t){if(!t){toast('الترجمة غير موجودة');return}triggerSave(new Blob([t],{type:'text/vtt;charset=utf-8'}),m.subName||'subtitle.vtt');toast('تم الحفظ في الهاتف')});
  return idbTx('readonly',function(s){return s.get('f:'+k)}).then(function(b){if(!b){toast('الملف غير موجود');return}triggerSave(b,m.name||'video.mp4');toast('تم الحفظ في الهاتف')}).catch(function(){toast('تعذر الحفظ')});
}
function localUrl(k){
  if(!hasLocal(k))return Promise.resolve(null);
  return idbTx('readonly',function(s){return s.get('f:'+k)}).then(function(b){
    if(b)return URL.createObjectURL(b);
    var m=fMeta();delete m[k];fSet(m);return null;
  }).catch(function(){return null});
}
function localDel(k,part){
  if(!k)return;var m=fMeta(),x=m[k];
  if(part==='s'){if(x){delete x.sub;if(x.v===false)delete m[k]}fSet(m);idbTx('readwrite',function(s){return s.delete('f:'+k+':sub')}).catch(function(){});return}
  if(x){if(x.sub){x.v=false}else delete m[k]}fSet(m);idbTx('readwrite',function(s){return s.delete('f:'+k)}).catch(function(){});
}
function note(title,sub,btns){
  var old=document.querySelector('.jp-note');if(old)old.remove();
  var n=document.createElement('div');n.className='jp-note';
  n.innerHTML='<span class="ic"><i class="fas fa-circle-check"></i></span><div class="tx"><b>'+esc(title)+'</b><span>'+esc(sub||'')+'</span><div class="bt"></div></div><button class="x"><i class="fas fa-xmark"></i></button>';
  var bt=$('.bt',n);
  (btns||[]).forEach(function(b){var e=document.createElement('button');e.innerHTML='<i class="fas fa-'+b.i+'"></i> '+b.t;e.onclick=function(){n.remove();b.f()};bt.appendChild(e)});
  $('.x',n).onclick=function(){n.remove()};
  document.body.appendChild(n);setTimeout(function(){n.classList.add('on')},20);
  setTimeout(function(){n.classList.remove('on');setTimeout(function(){n.remove()},400)},12000);
}
function dlHist(){try{return JSON.parse(localStorage.getItem('sp_dl')||'[]')}catch(e){return[]}}
function dlSaveHist(a){try{localStorage.setItem('sp_dl',JSON.stringify(a.slice(0,60)))}catch(e){}}
function dlEmit(){window.dispatchEvent(new CustomEvent('jp-dl'))}
function dlMeta(){try{localStorage.setItem(DLQ,JSON.stringify(DLS.map(function(e){return{id:e.id,rep:e.rep,key:e.key,title:e.title,safe:e.safe,hls:e.hls,url:e.url,vid:e.vid,bytes:e.bytes,total:e.total,pct:e.pct,seg:e.seg,nseg:e.nseg,parts:e.parts,ts:e.ts}})))}catch(x){}}
function idb(){return _db||(_db=new Promise(function(res,rej){var r=indexedDB.open('sp_dl',1);r.onupgradeneeded=function(){r.result.createObjectStore('p')};r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}}))}
function idbTx(mode,fn){return idb().then(function(d){return new Promise(function(res,rej){var t=d.transaction('p',mode),out=fn(t.objectStore('p'));t.oncomplete=function(){res(out&&out.result)};t.onerror=function(){rej(t.error)}})})}
function pk(e,n){return e.id+':'+('000000'+n).slice(-6)}
function pStore(e,n,blob){return idbTx('readwrite',function(s){return s.put(blob,pk(e,n))}).catch(function(){(e.mem=e.mem||{})[n]=blob})}
function pClear(e){e.mem={};return idbTx('readwrite',function(s){return s.delete(IDBKeyRange.bound(e.id+':',e.id+';'))}).catch(function(){})}
async function pAssemble(e,type){
  var arr=[];
  for(var i=0;i<e.parts;i++){
    var b=e.mem&&e.mem[i];
    if(!b){try{b=await idbTx('readonly',function(s){return s.get(pk(e,i))})}catch(x){}}
    if(!b)throw new Error('missing part');
    arr.push(b);
  }
  return new Blob(arr,{type:type});
}
function dlAvg(){var r=DLS.filter(function(e){return e.status==='active'});if(!r.length)return 0;return Math.round(r.reduce(function(a,e){return a+e.pct},0)/r.length)}
function setDl(){}
function dlFinish(e,status,msg){
  DLS=DLS.filter(function(x){return x!==e});dlMeta();
  if(status!=='canceled'){var h=dlHist();h.unshift({id:e.id,key:e.key||'',rep:e.rep||null,title:e.title,ts:Date.now(),size:e.bytes,status:status,msg:msg||''});dlSaveHist(h)}
  if(!DLS.length)removeDlCircle();else updDlCircle();
  dlEmit();
}
async function freshUrl(e){
  if(e.vid&&refresher){try{var u=await refresher(e.vid);if(u)e.url=u}catch(x){}}
  return e.url;
}
function upd(e){
  e.pct=e.hls?(e.nseg?Math.round(e.seg/e.nseg*100):0):(e.total?Math.min(99,Math.round(e.bytes/e.total*100)):0);
  updDlCircle();dlEmit();
}
async function runMp4(e,sig){
  await freshUrl(e);
  var buf=[],bl=0;
  var flush=async function(){if(!bl)return;var b=new Blob(buf,{type:'video/mp4'});buf=[];bl=0;await pStore(e,e.parts,b);e.parts++;dlMeta()};
  var r=await getRes(e.url,sig,false,e.bytes?{Range:'bytes='+e.bytes+'-'}:null);
  var skip=0;
  if(e.bytes&&r.status!==206){skip=e.bytes}
  var cr=/\/(\d+)/.exec(r.headers.get('content-range')||'');
  if(!e.total)e.total=cr?+cr[1]:(+r.headers.get('content-length')||0);
  var rd=r.body.getReader();
  try{for(;;){var x=await rd.read();if(x.done)break;var v=x.value;
    if(skip>0){if(v.length<=skip){skip-=v.length;continue}v=v.subarray(skip);skip=0}
    buf.push(v);bl+=v.length;e.bytes+=v.length;if(bl>=4194304)await flush();upd(e)}}
  catch(err){await flush();throw err}
  await flush();
  return pAssemble(e,'video/mp4');
}
async function runHls(e,sig){
  await freshUrl(e);
  var base=e.url,txt=await (await getRes(base,sig)).text();
  if(txt.indexOf('#EXT-X-STREAM-INF')>-1){
    var L=txt.split('\n').map(function(x){return x.trim()}),best=null,bw=-1;
    for(var i=0;i<L.length;i++){if(L[i].indexOf('#EXT-X-STREAM-INF')===0){var m=L[i].match(/BANDWIDTH=(\d+)/),b=m?+m[1]:0;if(b>bw&&L[i+1]&&L[i+1][0]!=='#'){bw=b;best=L[i+1]}}}
    if(!best)throw new Error('no variant');
    base=new URL(best,base).href;txt=await (await getRes(base,sig)).text();
  }
  var segs=txt.split('\n').map(function(x){return x.trim()}).filter(function(x){return x&&x[0]!=='#'}).map(function(x){return new URL(x,base).href});
  if(!segs.length)throw new Error('no segments');
  e.nseg=segs.length;
  for(var j=e.seg||0;j<segs.length;j++){
    var ab=await (await getRes(segs[j],sig)).arrayBuffer();
    await pStore(e,j,new Blob([ab],{type:'video/mp2t'}));
    e.parts=j+1;e.seg=j+1;e.bytes+=ab.byteLength;dlMeta();upd(e);
  }
  return pAssemble(e,'video/mp2t');
}
function dlRun(e){
  if(e.running)return;
  e.running=true;e.status='active';e.err='';e.userPaused=false;e.ctl=new AbortController();
  clearTimeout(e.timer);dlEmit();updDlCircle();
  var sig=e.ctl.signal;
  (e.hls?runHls(e,sig):runMp4(e,sig)).then(function(blob){
    e.running=false;e.bytes=blob.size;
    var name=e.safe+(e.hls?'.ts':'.mp4');
    var fin=function(){pClear(e);dlFinish(e,'done')};
    var toPhone=function(){triggerSave(blob,name);note('اكتمل التحميل',e.title+' — حُفظ في الهاتف',[]);fin()};
    if(e.key&&!e.hls){
      idbTx('readwrite',function(s){return s.put(blob,'f:'+e.key)}).then(function(){
        var m=fMeta();m[e.key]=Object.assign(m[e.key]||{},{title:e.title,size:blob.size,ts:Date.now(),name:name,v:true});fSet(m);
        var rep=e.rep,k=e.key;
        note('اكتمل التحميل',e.title+(hasSub(k)?' — مع الترجمة':'')+' — محفوظ داخل التطبيق',[
          {i:'play',t:'تشغيل',f:function(){window.dispatchEvent(new CustomEvent('jp-dl-play',{detail:rep}))}},
          {i:'mobile-screen',t:'حفظ في الهاتف',f:function(){localSave(k,'v')}}]);
        fin();
      }).catch(toPhone);
    }else toPhone();
  }).catch(function(x){
    e.running=false;
    if(e.cancelled)return;
    dlMeta();
    if(sig.aborted&&e.userPaused){e.status='paused';e.err='';updDlCircle();dlEmit();return}
    e.retries=(e.retries||0)+1;
    e.status='paused';e.err=navigator.onLine===false?'لا يوجد اتصال':'متوقف مؤقتاً';
    if(e.retries<=12){e.timer=setTimeout(function(){if(e.status==='paused'&&!e.userPaused&&!e.running)dlRun(e)},Math.min(30000,3000*e.retries))}
    else e.err='توقف التحميل - اضغط استئناف';
    updDlCircle();dlEmit();
  });
}
function startDl(base,safe,hls){
  var q=S.quals&&S.quals[S.qi];
  var e={id:'d'+Date.now()+'_'+(++dlSeq),rep:S.opts&&S.opts.rep||null,key:repKey(S.opts&&S.opts.rep),title:(S.opts&&S.opts.title)||safe,safe:safe,hls:!!hls,url:base,vid:q&&q.vid||'',bytes:0,total:0,pct:0,seg:0,nseg:0,parts:0,status:'active',ts:Date.now(),mem:{}};
  DLS.push(e);dl.hidden=false;dlMeta();dlRun(e);return e;
}
function dlRestore(){
  var a;try{a=JSON.parse(localStorage.getItem(DLQ)||'[]')}catch(x){a=[]}
  a.forEach(function(m){if(m&&m.id&&m.url){m.status='paused';m.userPaused=true;m.err='متوقف مؤقتاً';m.mem={};m.running=false;DLS.push(m)}});
  if(DLS.length)setTimeout(dlEmit,0);
}
window.addEventListener('online',function(){DLS.forEach(function(e){if(e.status==='paused'&&!e.userPaused&&!e.running)dlRun(e)})});
dlRestore();
function dlPause(id){DLS.forEach(function(e){if(e.id===id){e.userPaused=true;clearTimeout(e.timer);if(e.running)e.ctl.abort();else{e.status='paused';e.err='';dlEmit();updDlCircle()}}})}
function dlResume(id){DLS.forEach(function(e){if(e.id===id){e.retries=0;e.userPaused=false;var go=function(){if(e.running)setTimeout(go,100);else dlRun(e)};go()}})}
function dlCancelId(id){DLS.forEach(function(e){if(e.id===id){e.cancelled=true;clearTimeout(e.timer);try{e.ctl&&e.ctl.abort()}catch(x){}pClear(e);dlFinish(e,'canceled')}})}
/* الدائرة الصغيرة (مثل Messenger): تُسحب، وتُرمى على علامة × بالأسفل لإخفائها */
function showDlCircle(){
  if(!DLS.length||dl.hidden)return;
  if(dl.circle){updDlCircle();return}
  var c=document.createElement('div');c.className='jp-dlc';
  c.innerHTML='<span class="n"></span>';
  var pos;try{pos=JSON.parse(localStorage.getItem('sp_dlpos')||'null')}catch(e){}
  if(pos){c.style.left=Math.max(4,Math.min(pos.l,window.innerWidth-66))+'px';c.style.top=Math.max(4,Math.min(pos.t,window.innerHeight-66))+'px'}
  document.body.appendChild(c);dl.circle=c;updDlCircle();
  var d=null,tg=null;
  var near=function(){var a=c.getBoundingClientRect(),b=tg.getBoundingClientRect();var dx=a.left+a.width/2-b.left-b.width/2,dy=a.top+a.height/2-b.top-b.height/2;return Math.sqrt(dx*dx+dy*dy)<85};
  c.addEventListener('pointerdown',function(e){
    var r=c.getBoundingClientRect();d={sx:e.clientX,sy:e.clientY,l:r.left,t:r.top,m:false};c.setPointerCapture(e.pointerId);
  });
  c.addEventListener('pointermove',function(e){
    if(!d)return;var dx=e.clientX-d.sx,dy=e.clientY-d.sy;
    if(Math.abs(dx)>6||Math.abs(dy)>6)d.m=true;if(!d.m)return;
    if(!tg){tg=document.createElement('div');tg.className='jp-dlt';tg.innerHTML='<i class="fas fa-xmark"></i>';document.body.appendChild(tg);requestAnimationFrame(function(){tg&&tg.classList.add('on')})}
    c.style.right='auto';c.style.left=Math.max(4,Math.min(window.innerWidth-c.offsetWidth-4,d.l+dx))+'px';
    c.style.top=Math.max(4,Math.min(window.innerHeight-c.offsetHeight-4,d.t+dy))+'px';
    tg.classList.toggle('hot',near());
  });
  var end=function(ev){
    if(!d)return;if(ev&&ev.type==='pointercancel'){d.m=true}var m=d.m;d=null;
    if(!m){if(S.open){if(S.mini)exitMini();openDownload(true)}else window.dispatchEvent(new CustomEvent('jp-dl-open'));return}
    var hit=tg&&near(),t=tg;tg=null;
    if(hit){
      var b=t.getBoundingClientRect();
      c.style.transition='all .25s ease';c.style.left=(b.left+b.width/2-30)+'px';c.style.top=(b.top+b.height/2-30)+'px';c.style.transform='scale(.2)';c.style.opacity='0';
      setTimeout(function(){dl.hidden=true;removeDlCircle();t.remove();var a=document.querySelector('[data-dl-target]');if(a){a.classList.add('dl-pulse');setTimeout(function(){a.classList.remove('dl-pulse')},1300)}toast('التحميل مستمر في الخلفية');dlEmit()},260);
      return;
    }
    if(t){t.classList.remove('on');setTimeout(function(){t.remove()},200)}
    try{localStorage.setItem('sp_dlpos',JSON.stringify({l:parseFloat(c.style.left),t:parseFloat(c.style.top)}))}catch(e){}
  };
  c.addEventListener('pointerup',end);c.addEventListener('pointercancel',end);
}
window.addEventListener('resize',function(){var c=dl.circle;if(!c)return;var r=c.getBoundingClientRect();c.style.left=Math.max(4,Math.min(r.left,innerWidth-c.offsetWidth-4))+'px';c.style.top=Math.max(4,Math.min(r.top,innerHeight-c.offsetHeight-4))+'px'});
function updDlCircle(){
  if(!dl.circle)return;var n=dl.circle.querySelector('.n'),run=DLS.some(function(e){return e.status==='active'});
  n.innerHTML=run?dlAvg()+'%':'<i class="fas fa-pause"></i>';dl.circle.style.setProperty('--p',dlAvg()+'%');
}
function removeDlCircle(){if(dl.circle){dl.circle.remove();dl.circle=null}}
function hideDlCircle(){dl.hidden=true;removeDlCircle();dlEmit()}
function openDownload(fromCircle){
  var cc=fromCircle&&circleCenter();
  if(S.opts&&S.opts.yt){toast('لا يمكن تنزيل الإعلان');return}
  var base=S.curUrl||(S.opts&&S.opts.quals&&S.opts.quals[0]&&S.opts.quals[0].url);
  if(!base){toast('لا يوجد رابط للتحميل');return}
  if(isFs())exitFs();
  var safe=((S.opts&&S.opts.title)||'video').replace(/[\/\\:*?"<>|]/g,'_');
  var mo=modal('تحميل','fa-download',function(b){
    var act=document.createElement('div');act.style.cssText='display:flex;flex-direction:column;gap:8px';b.appendChild(act);
    var sig='',lab=function(e){return(e.status==='paused'?'متوقف · ':'')+e.pct+'%'};
    var bs='border:0;background:rgba(255,255,255,.1);color:#fff;border-radius:50%;width:30px;height:30px;flex:none';
    var draw=function(){
      if(!b.isConnected){window.removeEventListener('jp-dl',draw);return}
      var s=DLS.map(function(e){return e.id+e.status}).join('|');
      if(s!==sig){
        sig=s;
        act.innerHTML=DLS.map(function(e){return '<div class="jp-opt" style="cursor:default;gap:10px"><i class="fas fa-arrow-down" style="color:#ff4757"></i><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(e.title||'')+'</span><span class="v" data-v="'+e.id+'">'+lab(e)+'</span><button data-p="'+e.id+'" style="'+bs+'"><i class="fas fa-'+(e.status==='paused'?'play':'pause')+'"></i></button><button data-c="'+e.id+'" style="'+bs+'"><i class="fas fa-xmark"></i></button></div>'}).join('');
        [].forEach.call(act.querySelectorAll('[data-p]'),function(x){x.onclick=function(){var e=DLS.filter(function(z){return z.id===x.dataset.p})[0];if(e)e.status==='paused'?dlResume(e.id):dlPause(e.id)}});
        [].forEach.call(act.querySelectorAll('[data-c]'),function(x){x.onclick=function(){dlCancelId(x.dataset.c)}});
      }else DLS.forEach(function(e){var n=act.querySelector('[data-v="'+e.id+'"]');if(n)n.textContent=lab(e)});
    };
    draw();window.addEventListener('jp-dl',draw);
    var box=document.createElement('div');b.appendChild(box);
    box.innerHTML='<button class="jp-opt" id="dlV"><i class="fas fa-film" style="color:#ff4757"></i>تحميل الفيديو<span class="v">'+(isHls(base)?'HLS - TS':'MP4')+'</span></button>'
      +(S.subText?'<button class="jp-opt" id="dlSub"><i class="fas fa-closed-captioning" style="color:#5352ed"></i>تحميل الترجمة<span class="v">VTT</span></button>':'');
    var sub=$('#dlSub',box);
    if(sub)sub.onclick=function(){
      var v=S.subText.trim().indexOf('WEBVTT')===0?S.subText:'WEBVTT\n\n'+S.subText.replace(/\r/g,'').replace(/(\d+:\d+:\d+),(\d+)/g,'$1.$2');
      var k=repKey(S.opts&&S.opts.rep);v='﻿'+v;
      if(!k){triggerSave(new Blob([v],{type:'text/vtt;charset=utf-8'}),safe+'.vtt');closeModal();toast('تم تحميل الترجمة');return}
      idbTx('readwrite',function(s){return s.put(v,'f:'+k+':sub')}).then(function(){
        var m=fMeta();m[k]=Object.assign(m[k]||{v:false,title:(S.opts&&S.opts.title)||safe},{sub:true,subName:safe+'.vtt'});fSet(m);
        var h=dlHist();h.unshift({id:'s'+Date.now(),key:k,rep:S.opts.rep,kind:'sub',title:(S.opts&&S.opts.title)||safe,ts:Date.now(),size:v.length,status:'done',msg:''});dlSaveHist(h);dlEmit();
        closeModal();
        note('تم حفظ الترجمة',((S.opts&&S.opts.title)||'')+' — داخل التطبيق، وتُفعَّل تلقائياً عند التشغيل',[{i:'mobile-screen',t:'حفظ في الهاتف',f:function(){localSave(k,'sub')}}]);
      }).catch(function(){triggerSave(new Blob([v],{type:'text/vtt;charset=utf-8'}),safe+'.vtt');closeModal();toast('تم تحميل الترجمة')});
    };
    $('#dlV',box).onclick=function(){
      var me=this;if(me.disabled)return;me.disabled=true;me.style.opacity='.45';
      startDl(base,safe,isHls(base));dl.hidden=false;
      toast('بدأ التحميل');
    };
  });
  (function(){var hd=$('.jp-bh',mo),x=$('.jp-x',mo);if(!hd||!x)return;
    var g=document.createElement('span');g.style.cssText='display:flex;gap:8px';
    var mb=document.createElement('button');mb.className='jp-x';mb.title='تصغير';mb.innerHTML='<i class="fas fa-minus" style="margin:0;color:#fff"></i>';
    mb.onclick=function(){
      if(S.modal!==mo)return;
      if(!DLS.length){closeModal();return}
      dl.hidden=false;if(!dl.circle)showDlCircle();
      if(dl.circle){dl.circle.classList.add('hid');closeModal(true)}else closeModal();
    };
    x.onclick=function(){closeModal(false)};
    hd.appendChild(g);g.appendChild(mb);g.appendChild(x);
  })();
  if(cc&&dl.circle){dl.circle.classList.add('hid');mo.style.animation='none';morph(mo,cc,false)}
}

/* ───────────── لقطة الفيديو ───────────── */
function pad2(n){return String(n).padStart(2,'0')}
function tstr(s){s=Math.floor(s||0);var h=Math.floor(s/3600),m=Math.floor(s%3600/60);return(h?h+':'+pad2(m):pad2(m))+':'+pad2(s%60)}
function drawTo(src,w,h,max,q,type){
  var k=Math.min(1,max/w),cw=Math.round(w*k),ch=Math.round(h*k),c=document.createElement('canvas');c.width=cw;c.height=ch;
  c.getContext('2d').drawImage(src,0,0,cw,ch);
  return new Promise(function(res,rej){try{c.toBlob(function(b){b?res(b):rej(new Error('tainted'))},type||'image/jpeg',q||.9)}catch(e){rej(e)}});
}
async function snapBlob(max,q,type){
  var w=vid.videoWidth,h=vid.videoHeight;
  try{return await drawTo(vid,w,h,max,q,type)}
  catch(e){
    if(isHls(S.curUrl||'')||!S.curUrl)throw e;
    var v=document.createElement('video');v.crossOrigin='anonymous';v.muted=true;v.preload='auto';v.playsInline=true;
    var t=vid.currentTime;
    await new Promise(function(ok,no){var to=setTimeout(function(){no(new Error('timeout'))},9000);
      v.onloadedmetadata=function(){v.currentTime=t};v.onseeked=function(){clearTimeout(to);ok()};v.onerror=function(){clearTimeout(to);no(new Error('cors'))};v.src=S.curUrl});
    try{return await drawTo(v,v.videoWidth||w,v.videoHeight||h,max,q,type)}finally{v.removeAttribute('src');v.load()}
  }
}
async function grabShot(){
  if(S.opts&&S.opts.yt){toast('لا يمكن التقاط لقطة من الإعلان');return}
  if(!vid.videoWidth){toast('لا توجد لقطة متاحة الآن');return}
  var t=vid.currentTime,wasPlaying=!vid.paused;try{vid.pause()}catch(e){}
  var sn=document.createElement('div');sn.className='jp-snap';sn.innerHTML='<div><i class="fas fa-camera"></i><span>جارٍ التقاط اللقطة...</span></div>';wrap.appendChild(sn);
  var tS=Date.now();
  var full;
  try{full=await snapBlob(1920,.92,'image/jpeg')}
  catch(e){sn.remove();toast('لا يمكن التقاط لقطة من هذا المصدر');if(wasPlaying)vid.play().catch(function(){});return}
  var rest=650-(Date.now()-tS);if(rest>0)await new Promise(function(r){setTimeout(r,rest)});
  var fl=document.createElement('div');fl.className='jp-flash';wrap.appendChild(fl);setTimeout(function(){fl.remove()},450);sn.remove();
  var url=URL.createObjectURL(full),name=((S.opts&&S.opts.title)||'video').replace(/[\/\\:*?"<>|]/g,'_')+' '+tstr(t).replace(/:/g,'-')+'.jpg';
  var mo=modal('لقطة الفيديو','fa-camera',function(b){
    b.innerHTML='<img class="jp-shot" src="'+url+'" alt=""><div style="display:flex;justify-content:center"><span class="jp-sc on"><i class="fas fa-clock"></i>'+tstr(t)+'</span></div>'
     +'<div class="jp-sg"><button data-s="dl"><i class="fas fa-download"></i>تحميل</button><button data-s="share"><i class="fas fa-share-nodes"></i>مشاركة</button><button data-s="copy"><i class="fas fa-copy"></i>نسخ</button><button data-s="cm"><i class="fas fa-comment-dots"></i>تعليق</button></div><div id="jpShotX"></div>';
    var X=$('#jpShotX',b);
    b.onclick=async function(ev){
      var bt=ev.target.closest('[data-s]');if(!bt)return;var a=bt.dataset.s;
      if(a==='dl'){triggerSave(full,name);toast('تم حفظ اللقطة')}
      else if(a==='share'){
        try{var f=new File([full],name,{type:'image/jpeg'});
          if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:(S.opts&&S.opts.title)||''});
          else toast('المشاركة غير مدعومة على هذا الجهاز')}catch(e){}
      }else if(a==='copy'){
        try{var pb=await snapBlob(1920,1,'image/png');await navigator.clipboard.write([new ClipboardItem({'image/png':pb})]);toast('تم نسخ اللقطة')}
        catch(e){toast('تعذر النسخ على هذا الجهاز')}
      }else if(a==='cm'){cmCompose(X,t,full,function(){closeModal()})}
    };
  });
  var obs=setInterval(function(){if(S.modal!==mo){clearInterval(obs);URL.revokeObjectURL(url);if(wasPlaying&&S.open)vid.play().catch(function(){})}},400);
}

/* ───────────── التعليقات ───────────── */
var CM={key:'',list:[],i:0,tm:0,ver:0,sheet:null,reply:null,ref:null};
function cmKey(){var o=S.opts;return(o&&!o.yt&&!o.embed&&window.SPC)?repKey(o.rep):''}
function cmSort(a){return a.slice().sort(function(x,y){return(y.likes||0)-(x.likes||0)||(y.createdAt||0)-(x.createdAt||0)})}
function cmTop(){return cmSort(CM.list.filter(function(c){return !c.parent}))}
function cmReps(id){return CM.list.filter(function(c){return c.parent===id}).sort(function(x,y){return(x.createdAt||0)-(y.createdAt||0)})}
function cmAgo(ts){var d=(Date.now()-ts)/1000;if(d<60)return'الآن';if(d<3600)return Math.floor(d/60)+' د';if(d<86400)return Math.floor(d/3600)+' س';return Math.floor(d/86400)+' يوم'}
function cmAv(c){return '<div class="jp-cav">'+(c.photo?'<img src="'+esc(c.photo)+'" referrerpolicy="no-referrer" alt="">':esc((c.name||'U')[0].toUpperCase()))+'</div>'}
function cmRef(r){return '<div class="jp-ref" data-ref="'+esc(JSON.stringify({type:r.type,id:r.id}))+'"><img src="'+esc(r.poster||'')+'" alt=""><div><b>'+esc(r.title||'')+'</b><span>'+(r.type==='tv'?'مسلسل':'فيلم')+(r.year?' · '+esc(r.year):'')+'</span></div><i class="fas fa-chevron-left"></i></div>'}
function cmItem(c,strip){
  var me=window.SPC&&window.SPC.user&&window.SPC.user();
  return cmAv(c)+'<div class="jp-cb2"><div class="jp-cn"><b>'+esc(c.name||'مستخدم')+'</b>'+(c.t!=null?'<span class="jp-tc"><i class="fas fa-clock"></i> '+tstr(c.t)+'</span>':'')+'<span>'+cmAgo(c.createdAt||Date.now())+'</span></div><div class="jp-ct">'+esc(c.text)+'</div>'
   +(!strip&&c.ref?cmRef(c.ref):'')
   +(strip&&c.ref?'<div class="jp-cn" style="margin-top:3px"><span class="jp-tc"><i class="fas fa-film"></i> '+esc(c.ref.title||'')+'</span></div>':'')
   +(!strip&&c.shot?'<img class="shot" data-shot="'+esc(c.shot)+'" src="'+esc(c.shot)+'" alt="">':'')
   +(!strip?'<div class="jp-ca"><button data-rp="'+c.id+'"><i class="fas fa-reply"></i> رد</button>'+(me&&me.uid===c.uid?'<button data-dl="'+c.id+'"><i class="fas fa-trash"></i></button>':'')+'</div>':'')+'</div>'
   +(strip&&c.shot?'<img class="jp-th" src="'+esc(c.shot)+'" alt="">':'')
   +'<button class="jp-lk'+(c.liked?' on':'')+'" data-lk="'+c.id+'"><i class="'+(c.liked?'fas':'far')+' fa-heart"></i><span>'+(c.likes||0)+'</span></button>';
}
function cmStop(){clearTimeout(CM.tm);CM.ver++;var el=$('#jpCm');if(el){el.style.display='none';el.innerHTML=''}CM.key='';CM.list=[];CM.reply=null;CM.ref=null}
function cmInit(){
  cmStop();var k=cmKey();if(!k)return;
  CM.key=k;var v=CM.ver;var el=$('#jpCm');el.style.display='block';
  el.innerHTML='<div class="jp-cmw"><div class="jp-cmi empty"><i class="far fa-comment-dots"></i><span>التعليقات</span></div></div>';
  el.firstChild.onclick=function(e){var lk=e.target.closest('[data-lk]');if(lk){e.stopPropagation();cmLike(lk.dataset.lk);return}cmSheet()};
  cmFetch(v);
}
function cmFetch(v){
  Promise.resolve(window.SPC.list(CM.key)).then(function(a){
    if(v!==CM.ver)return;CM.list=a||[];CM.i=0;cmShow(true);
  }).catch(function(){if(v===CM.ver)cmShow(true)});
}
function cmShow(first){
  clearTimeout(CM.tm);var w=$('#jpCm .jp-cmw');if(!w||!CM.key)return;
  var L=cmTop();
  if(!L.length){w.innerHTML='<div class="jp-cmi empty"><i class="far fa-comment-dots"></i><span>كن أول من يعلّق على هذا الفيديو</span></div>';return}
  var c=L[CM.i%L.length],old=w.querySelector('.jp-cmi'),nw=document.createElement('div');
  nw.className='jp-cmi';nw.innerHTML=cmItem(c,true);
  var dots='';if(L.length>1){dots='<div class="jp-dots">'+L.slice(0,8).map(function(_,j){return '<i'+(j===CM.i%Math.min(L.length,8)?' class="on"':'')+'></i>'}).join('')+'</div>'}
  var od=w.querySelector('.jp-dots');if(od)od.remove();
  if(old&&!first){old.classList.add('out');setTimeout(function(){old.remove()},300)}else if(old)old.remove();
  w.appendChild(nw);if(dots)w.insertAdjacentHTML('beforeend',dots);
  if(L.length>1){var v=CM.ver;CM.tm=setTimeout(function(){if(v!==CM.ver)return;CM.i=(CM.i+1)%Math.min(L.length,8);cmShow(false)},CM.i===0?6500:4500)}
}
function cmNeedUser(){if(window.SPC.user())return true;toast('سجّل الدخول أولاً');try{window.SPC.login&&window.SPC.login()}catch(e){}return false}
function cmLike(id){
  if(!cmNeedUser())return;
  var c=CM.list.filter(function(x){return x.id===id})[0];if(!c)return;
  c.liked=!c.liked;c.likes=Math.max(0,(c.likes||0)+(c.liked?1:-1));
  Promise.resolve(window.SPC.like(id,c.liked,{uid:c.uid,likes:c.likes,text:c.text,key:CM.key,wtitle:(S.opts&&S.opts.title)||'',wposter:(S.opts&&(S.opts.poster||S.opts.backdrop))||''})).catch(function(){c.liked=!c.liked;c.likes=Math.max(0,(c.likes||0)+(c.liked?1:-1));toast('تعذر الإعجاب');cmUpd()});
  cmUpd();
}
function cmUpd(){
  var w=$('#jpCm .jp-cmi:not(.out)');var L=cmTop();
  if(w&&L.length){var c=L[CM.i%L.length];w.innerHTML=cmItem(c,true)}
  if(CM.sheet&&CM.sheet.isConnected)cmListDraw(CM.sheet)
}
async function cmSend(text,t,blob,extra){
  if(!cmNeedUser())return false;
  extra=extra||{};
  text=String(text||'').trim().slice(0,500);if(!text)return false;
  var why=await window.SPC.check(text);
  if(why){toast('لا يمكن نشر التعليق: يحتوي على '+why);return false}
  var shot='';
  if(blob){
    try{
      var bm=await createImageBitmap(blob),k=Math.min(1,640/bm.width),c=document.createElement('canvas');c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);
      var sb=await new Promise(function(r){c.toBlob(r,'image/jpeg',.68)});
      shot=await window.SPC.upload(sb,'shots');
    }catch(e){toast('تعذر رفع اللقطة، سيُنشر التعليق بدونها')}
  }
  var o=S.opts||{},tt=t==null?null:Math.floor(t);
  try{
    var id=await window.SPC.add({key:CM.key,text:text,t:tt,shot:shot,parent:extra.parent||null,to:extra.to||null,ref:extra.ref||null,title:o.title,poster:o.poster||o.backdrop||''});
    var u=window.SPC.user();
    CM.list.push({id:id,key:CM.key,uid:u.uid,name:u.displayName||'مستخدم',photo:u.photoURL||'',text:text,t:tt,shot:shot,likes:0,liked:false,createdAt:Date.now(),parent:extra.parent||null,to:extra.to||null,ref:extra.ref||null});
    CM.i=0;cmShow(true);toast(extra.parent?'تم نشر ردّك':'تم نشر تعليقك');return true;
  }catch(e){toast(e&&e.message==='banned'?'تم حظرك من التعليق':'تعذر نشر التعليق');return false}
}
function cmCompose(host,t,blob,done){
  host.innerHTML='<div class="jp-cmf" style="margin-top:10px;flex-direction:column;align-items:stretch"><textarea rows="2" placeholder="اكتب تعليقاً على هذه اللقطة..." maxlength="500"></textarea><div style="display:flex;align-items:center;gap:8px"><span class="jp-sc on"><i class="fas fa-clock"></i>'+tstr(t)+'</span><span class="jp-sc on"><i class="fas fa-image"></i>مع اللقطة</span><span style="flex:1"></span><button class="jp-sd"><i class="fas fa-paper-plane"></i></button></div></div>';
  var ta=$('textarea',host),sd=$('.jp-sd',host);setTimeout(function(){ta.focus()},50);
  sd.onclick=async function(){if(sd.disabled)return;sd.disabled=true;sd.style.opacity='.5';var ok=await cmSend(ta.value,t,blob);if(ok)done&&done();else{sd.disabled=false;sd.style.opacity=''}};
}
function cmListDraw(box){
  var L=cmTop(),el=$('.jp-cl',box);if(!el)return;var keep=el.scrollTop;
  el.innerHTML=L.length?L.map(function(c){
    return '<div class="jp-ci" data-c="'+c.id+'">'+cmItem(c,false)+'</div>'+cmReps(c.id).map(function(r){return '<div class="jp-ci jp-rp" data-c="'+r.id+'">'+cmItem(r,false)+'</div>'}).join('');
  }).join(''):'<div style="text-align:center;color:#8f93aa;padding:22px;font-size:.86em"><i class="far fa-comment-dots" style="font-size:1.6em;display:block;margin-bottom:8px"></i>لا توجد تعليقات بعد</div>';
  el.scrollTop=keep;
}
function cmChips(b){
  var c=$('#cmChips',b);if(!c)return;c.innerHTML='';
  if(CM.reply){var r=document.createElement('span');r.className='jp-sc on';r.innerHTML='<i class="fas fa-reply"></i>رد على '+esc(CM.reply.name)+' <i class="fas fa-xmark" style="margin-right:4px;cursor:pointer"></i>';r.onclick=function(){CM.reply=null;cmChips(b)};c.appendChild(r)}
  if(CM.ref){var f=document.createElement('span');f.className='jp-sc on';f.innerHTML='<i class="fas fa-film"></i>'+esc(CM.ref.title)+' <i class="fas fa-xmark" style="margin-right:4px;cursor:pointer"></i>';f.onclick=function(){CM.ref=null;cmChips(b)};c.appendChild(f)}
}
function cmPick(b){
  var box=$('#cmPick',b);box.style.display='block';
  box.innerHTML='<input class="jp-si" placeholder="ابحث عن فيلم أو مسلسل..." autocomplete="off"><div class="jp-sr"></div>';
  var inp=$('input',box),rs=$('.jp-sr',box),tm=0;inp.focus();
  inp.oninput=function(){
    clearTimeout(tm);var q=inp.value.trim();if(q.length<2){rs.innerHTML='';return}
    tm=setTimeout(function(){
      Promise.resolve(window.SPC.search(q)).then(function(a){
        rs.innerHTML=a.map(function(x,i){return '<div class="jp-sri" data-i="'+i+'"><img src="'+esc(x.poster)+'" alt=""><div><b>'+esc(x.title)+'</b><span>'+(x.type==='tv'?'مسلسل':'فيلم')+(x.year?' · '+esc(x.year):'')+'</span></div></div>'}).join('')||'<div style="color:#8f93aa;padding:10px;font-size:.82em">لا نتائج</div>';
        [].forEach.call(rs.querySelectorAll('.jp-sri'),function(el){el.onclick=function(){CM.ref=a[+el.dataset.i];box.style.display='none';box.innerHTML='';cmChips(b)}});
      }).catch(function(){rs.innerHTML='<div style="color:#8f93aa;padding:10px">تعذر البحث</div>'});
    },350);
  };
}
function cmSheet(){
  if(!CM.key)return;
  CM.reply=null;CM.ref=null;
  modal('التعليقات','fa-comments',function(b){
    b.innerHTML='<div class="jp-cl"></div><div class="jp-cmf" style="flex-direction:column;align-items:stretch"><div id="cmPick" style="display:none"></div><div id="cmChips" style="display:flex;gap:6px;flex-wrap:wrap"></div><textarea rows="1" placeholder="اكتب تعليقاً..." maxlength="500"></textarea><div style="display:flex;align-items:center;gap:8px"><button class="jp-sc" id="cmT"><i class="fas fa-clock"></i>'+tstr(vid.currentTime)+'</button><button class="jp-sc" id="cmF"><i class="fas fa-film"></i>ذكر عمل</button><span style="flex:1"></span><button class="jp-sd"><i class="fas fa-paper-plane"></i></button></div></div>';
    CM.sheet=b;cmListDraw(b);
    var tb=$('#cmT',b),on=false;tb.onclick=function(){on=!on;tb.classList.toggle('on',on)};
    $('#cmF',b).onclick=function(){if(!cmNeedUser())return;cmPick(b)};
    var ta=$('textarea',b),sd=$('.jp-sd',b);
    sd.onclick=async function(){if(sd.disabled)return;var txt=ta.value.trim();if(!txt)return;sd.disabled=true;sd.style.opacity='.5';
      var ex={ref:CM.ref?{type:CM.ref.type,id:CM.ref.id,title:CM.ref.title,poster:CM.ref.poster,year:CM.ref.year}:null};
      if(CM.reply){ex.parent=CM.reply.parent||CM.reply.id;ex.to=CM.reply.uid}
      var ok=await cmSend(txt,on?vid.currentTime:null,null,ex);sd.disabled=false;sd.style.opacity='';
      if(ok){ta.value='';on=false;tb.classList.remove('on');CM.reply=null;CM.ref=null;cmChips(b);cmListDraw(b)}};
    b.addEventListener('click',function(e){
      var lk=e.target.closest('[data-lk]');if(lk){cmLike(lk.dataset.lk);return}
      var rp=e.target.closest('[data-rp]');if(rp){if(!cmNeedUser())return;var c=CM.list.filter(function(x){return x.id===rp.dataset.rp})[0];if(c){CM.reply={id:c.id,uid:c.uid,name:c.name||'مستخدم',parent:c.parent||null};cmChips(b);ta.focus()}return}
      var dl=e.target.closest('[data-dl]');if(dl){if(!confirm('حذف تعليقك؟'))return;var id=dl.dataset.dl;Promise.resolve(window.SPC.del(id)).then(function(){CM.list=CM.list.filter(function(x){return x.id!==id&&x.parent!==id});CM.i=0;cmShow(true);cmListDraw(b)}).catch(function(){toast('تعذر الحذف')});return}
      var rf=e.target.closest('[data-ref]');if(rf){try{var r=JSON.parse(rf.dataset.ref);window.SPC.open(r)}catch(x){}return}
      var sh=e.target.closest('[data-shot]');if(sh){var u=sh.dataset.shot;modal('لقطة','fa-image',function(bb){bb.innerHTML='<img class="jp-shot" style="max-height:60vh" src="'+esc(u)+'" alt="">'});return}
      var tc=e.target.closest('.jp-tc');if(tc&&tc.closest('.jp-ci')&&tc.querySelector('.fa-clock')){var m=tc.textContent.trim().split(':').map(Number),s=m.length===3?m[0]*3600+m[1]*60+m[2]:m[0]*60+m[1];if(isFinite(s)){vid.currentTime=s;closeModal()}}
    });
  });
}
window.addEventListener('jp-dl-open',function(){});
/* ───────────── bootstrap ───────────── */
window.JP={open:open,close:close,configure:configure,exitFs:function(){if(isFs())exitFs()},isOpen:function(){return S.open},minimize:enterMini,trailer:trailerOn,endTrailer:trailerOff,isTrailer:function(){return !!TRS},adDebug:function(){return S.ad.dbg||[]},isSolo:function(){return !!(S.open&&S.opts&&S.opts.yt)},dlList:function(){return{active:DLS.map(function(e){return{id:e.id,title:e.title,pct:e.pct,bytes:e.bytes,total:e.total,ts:e.ts,status:e.status,err:e.err||''}}),past:dlHist()}},dlCancel:dlCancelId,dlPause:dlPause,dlResume:dlResume,setRefresher:function(f){refresher=f},dlRemove:function(id){var x=dlHist().filter(function(z){return z.id===id})[0];if(x&&x.key)localDel(x.key,x.kind==='sub'?'s':'v');dlSaveHist(dlHist().filter(function(x){return x.id!==id}));dlEmit()},dlClear:function(){dlHist().forEach(function(x){if(x.key)localDel(x.key,x.kind==='sub'?'s':'v')});dlSaveHist([]);dlEmit()},hasLocal:hasLocal,hasSub:hasSub,dlSave:localSave,dlShow:function(){dl.hidden=false;showDlCircle()}};
})();
