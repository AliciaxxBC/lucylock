export const PANEL_CSS = `
:host{all:initial;position:fixed;inset:0;pointer-events:none;color:#fcecf5;font:13px/1.45 Inter,Segoe UI,Arial,sans-serif;z-index:2147483647}
*{box-sizing:border-box}
#window{position:fixed;z-index:2147483647;pointer-events:auto;right:24px;bottom:24px;width:410px;max-width:calc(100vw - 24px);max-height:calc(100vh - 32px);display:flex;flex-direction:column;overflow:hidden;border:1px solid #a84279;border-radius:16px;background:linear-gradient(155deg,#241421,#120d17 62%);box-shadow:0 18px 70px #000b}
#window.min{width:58px;height:58px;border-radius:50%}
#window.min .body,#window.min .brand,#window.min .actions-head{display:none}
#window.min header{justify-content:center;padding:10px;border:0}
header{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid #6b3153;background:linear-gradient(100deg,#401b35,#241421);cursor:move;user-select:none}
.logo{width:34px;height:34px;flex:none}
.brand b{display:block;color:#ffe7f3;font-size:15px}
.brand small{color:#c991b0;font-size:10px}
.actions-head{margin-left:auto;display:flex;gap:5px}
.icon,.btn{border:1px solid #9c4e79;border-radius:8px;background:#552742;color:#ffe6f3;padding:6px 9px;cursor:pointer}
.icon{width:27px;height:27px;padding:0}
.btn:disabled,.tab:disabled{opacity:.42;cursor:not-allowed}
.body{display:flex;flex-direction:column;min-height:0}
.status{padding:8px 13px;background:#1a111b;color:#ffb6d6;font-size:10px;font-weight:800;letter-spacing:.7px;border-bottom:1px solid #392033;overflow-wrap:anywhere}
.status.ready{color:#ffc7e0;background:#241421}
.tabs{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;padding:8px;background:#1c121d;border-bottom:1px solid #392033}
.tab{border:1px solid transparent;border-radius:8px;padding:7px 3px;background:transparent;color:#bda4b4;font-size:10px;cursor:pointer}
.tab.active{border-color:#9c4e79;background:#552742;color:#ffe6f3;font-weight:700}
.content{overflow:auto;padding:14px}
.title{margin:0 0 5px;color:#ffe0ef;font-size:16px}
.muted{color:#b69bad;font-size:11px}
.notice{padding:10px;margin:10px 0;border:1px solid #81506e;border-radius:9px;background:#321b2c;color:#f0c4da}
.notice.warn{border-color:#96653a;background:#342316;color:#f5d6b1}
.notice.success{border-color:#6c8c68;background:#1d3024;color:#c9e6c4}
.cards{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:12px 0}
.metric,.item{padding:10px;border:1px solid #513044;border-radius:10px;background:#211521;margin-bottom:8px}
.metric b{display:block;color:#ffb8d7;font-size:20px}
.metric small{color:#bfa5b7}
.section{margin:13px 0}
.section h3{margin:0 0 8px;color:#f7c7df;font-size:12px}
.row{display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-bottom:1px solid #382433}
.row span:last-child{text-align:right;overflow-wrap:anywhere}
.form{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.field{display:flex;flex-direction:column;gap:4px}
.field.full{grid-column:1/-1}
.field label{color:#caa9bc;font-size:10px}
.field input,.field select{width:100%;padding:8px;border:1px solid #714260;border-radius:7px;background:#190f19;color:#ffe8f3;font:inherit;min-width:0}
.btn{margin:7px 5px 0 0;font-weight:700}
.secondary{border-color:#624055;background:#2c1a29}
.danger{border-color:#a04d62;background:#592337}
.pill{padding:2px 7px;border:1px solid #875173;border-radius:99px;color:#ffc5df;font-size:9px;text-transform:uppercase;white-space:nowrap}
.pill.warning{border-color:#96653a;color:#f5d6b1}
.empty{padding:18px;text-align:center;color:#b69bad;border:1px dashed #69425c;border-radius:10px}
.event{padding:8px 0;border-bottom:1px solid #382433}
.event b{color:#ffc7e0}
.footer{padding:8px;border-top:1px solid #392033;color:#987f90;font-size:9px;text-align:center}
.toast{position:absolute;left:12px;right:12px;bottom:38px;padding:9px;border:1px solid #c66e9d;border-radius:8px;background:#3e2035;color:#ffe9f4;box-shadow:0 8px 25px #0008}
.hidden{display:none!important}
`;
