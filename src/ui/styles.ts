export const PANEL_CSS = `
:host{all:initial;position:fixed;inset:0;z-index:2147483647;display:block;pointer-events:auto;color:#fcecf5;font:14px/1.5 Inter,Segoe UI,Arial,sans-serif}
*{box-sizing:border-box}
#window{position:fixed;inset:0;width:100vw;height:100vh;min-height:100vh;display:grid;grid-template-columns:258px minmax(0,1fr);overflow:hidden;background:radial-gradient(ellipse at 75% -15%,#45213a 0%,#1d1220 44%,#100c14 100%);color:#fcecf5}
.sidebar{display:flex;flex-direction:column;min-width:0;padding:24px 16px 18px;border-right:1px solid #45263b;background:linear-gradient(180deg,#211522 0%,#17101a 100%)}
.brand{display:flex;align-items:center;gap:12px;padding:4px 8px 26px}
.logo{width:52px;height:52px;flex:none;object-fit:contain;filter:drop-shadow(0 5px 12px #0007)}
.brand-copy{min-width:0}
.brand b{display:block;color:#ffe7f3;font-size:17px;letter-spacing:.1px}
.brand small{display:block;color:#c991b0;font-size:11px;margin-top:3px}
.sidebar-label{padding:10px 12px;color:#987f90;font-size:10px;font-weight:800;letter-spacing:1.2px}
.tabs{display:flex;flex-direction:column;gap:5px;margin-top:5px}
.tab{width:100%;display:flex;align-items:center;gap:12px;min-height:46px;padding:8px 11px;border:1px solid transparent;border-radius:10px;background:transparent;color:#c8b3c2;font:600 13px/1.2 Inter,Segoe UI,Arial,sans-serif;text-align:left;cursor:pointer;transition:background .15s,border-color .15s,color .15s}
.tab:hover{background:#392238;color:#ffe5f2}
.tab.active{background:linear-gradient(90deg,#5b2b48,#3b2035);border-color:#87456d;color:#fff0f8;box-shadow:inset 3px 0 #f18cbd,0 5px 16px #0002}
.tab-icon{display:grid;place-items:center;flex:none;width:29px;height:29px;border-radius:8px;background:#382236;color:#f2a4c9;font-size:20px;line-height:1}
.tab.active .tab-icon{background:#a8497a;color:#fff1f8}
.tab-label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sidebar-footer{display:flex;align-items:center;gap:10px;margin-top:auto;padding:14px 10px 2px;border-top:1px solid #392436;color:#d9bdcd}
.sidebar-footer-mark{display:grid;place-items:center;width:30px;height:30px;border:1px solid #6d3e5a;border-radius:9px;background:#321f31;color:#f2a4c9;font-size:11px}
.sidebar-footer b{display:block;font-size:10px;letter-spacing:.8px}
.sidebar-footer small{display:block;color:#987f90;font-size:10px;margin-top:2px}
.workspace{display:flex;flex-direction:column;min-width:0;min-height:0}
.topbar{height:74px;flex:none;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:0 clamp(20px,3vw,46px);border-bottom:1px solid #3c2638;background:#170f19cc}
.breadcrumb{color:#987f90;font-size:12px}
.breadcrumb span{padding:0 8px;color:#69455c}
.breadcrumb b{color:#ffe2f0;font-weight:700}
.top-actions{display:flex;align-items:center;gap:12px}
.version-tag{padding:5px 9px;border:1px solid #56374e;border-radius:99px;color:#cda8bf;font-size:10px;font-weight:700;letter-spacing:.4px}
.btn{border:1px solid #a34f7d;border-radius:9px;background:#642d4e;color:#ffeaf4;padding:9px 13px;font:700 12px Inter,Segoe UI,Arial,sans-serif;cursor:pointer;transition:background .15s,border-color .15s}
.btn:hover{background:#7a385e;border-color:#cf7ca8}
.btn:disabled{opacity:.42;cursor:not-allowed}
.btn.secondary{border-color:#624055;background:#2c1a29;color:#e8cddd}
.btn.secondary:hover{background:#43263c}
.exit-button{display:flex;align-items:center;gap:8px}
.exit-button:first-letter{font-size:18px}
.content{flex:1;min-height:0;overflow:auto;padding:clamp(20px,3vw,46px);scrollbar-color:#69425c transparent;scrollbar-width:thin}
.content>*{max-width:1120px;margin-left:auto;margin-right:auto}
.workspace-footer{flex:none;padding:11px clamp(20px,3vw,46px);border-top:1px solid #382435;color:#806a7c;font-size:9px;letter-spacing:1px;text-align:right}
.page-intro{margin:0 auto 22px;max-width:1120px}
.eyebrow{margin-bottom:7px;color:#d47eaa;font-size:10px;font-weight:800;letter-spacing:1.4px}
.title{margin:0 0 7px;color:#ffe0ef;font-size:25px;line-height:1.2;letter-spacing:-.3px}
.muted{color:#b69bad;font-size:12px}
.notice{padding:13px 15px;margin:14px 0;border:1px solid #81506e;border-radius:11px;background:#321b2c;color:#f0c4da}
.notice.warn{border-color:#96653a;background:#342316;color:#f5d6b1}
.cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:18px auto 26px;max-width:1120px}
.metric,.item{padding:15px;border:1px solid #513044;border-radius:12px;background:linear-gradient(145deg,#281b29,#1c1420);margin-bottom:10px;box-shadow:0 5px 20px #0002}
.metric b{display:block;color:#ffb8d7;font-size:27px;line-height:1.1}
.metric small{display:block;color:#bfa5b7;margin-top:8px;font-size:11px}
.info-card{padding:4px 16px;border:1px solid #493047;border-radius:12px;background:#1d1521}
.section{margin:22px auto;max-width:1120px}
.section h3{margin:0 0 12px;color:#f7c7df;font-size:15px}
.row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:11px 0;border-bottom:1px solid #382433}
.row:last-child{border-bottom:0}
.row span:last-child{text-align:right;overflow-wrap:anywhere}
.form{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;padding:18px;border:1px solid #56364d;border-radius:13px;background:#1c1420}
.field{display:flex;flex-direction:column;gap:6px;min-width:0}
.field.full{grid-column:1/-1}
.field label{color:#d8b8cb;font-size:11px;font-weight:700}
.field input,.field select{width:100%;padding:11px 12px;border:1px solid #714260;border-radius:8px;background:#190f19;color:#ffe8f3;font:inherit;min-width:0;color-scheme:dark}
.field input:focus,.field select:focus{outline:2px solid #a94c7d;outline-offset:1px}
.btn{margin:7px 5px 0 0;font-weight:700}
.secondary{border-color:#624055;background:#2c1a29}
.danger{border-color:#a04d62;background:#592337}
.pill{padding:3px 9px;border:1px solid #875173;border-radius:99px;color:#ffc5df;font-size:9px;text-transform:uppercase;white-space:nowrap}
.pill.warning{border-color:#96653a;color:#f5d6b1}
.empty{padding:24px;text-align:center;color:#b69bad;border:1px dashed #69425c;border-radius:11px;background:#1a131d}
.event{padding:11px 0;border-bottom:1px solid #382433}
.event b{color:#ffc7e0}
.toast{position:fixed;right:24px;bottom:24px;max-width:min(440px,calc(100vw - 32px));padding:12px 16px;border:1px solid #c66e9d;border-radius:10px;background:#3e2035;color:#ffe9f4;box-shadow:0 8px 25px #0008;z-index:2147483647}
.hidden{display:none!important}
@media(max-width:850px){
  #window{grid-template-columns:82px minmax(0,1fr)}
  .sidebar{padding:15px 9px}
  .brand{justify-content:center;padding:4px 0 20px}
  .logo{width:48px;height:48px}
  .brand-copy,.sidebar-label,.tab-label,.sidebar-footer>div{display:none}
  .tab{justify-content:center;padding:8px 4px}
  .tab-icon{width:38px;height:38px;font-size:22px}
  .sidebar-footer{justify-content:center;padding:12px 0 0}
  .sidebar-footer-mark{width:36px;height:36px}
}
@media(max-width:620px){
  #window{grid-template-columns:62px minmax(0,1fr)}
  .sidebar{padding:12px 5px}
  .logo{width:42px;height:42px}
  .tab-icon{width:34px;height:34px}
  .topbar{height:62px;padding:0 13px}
  .breadcrumb{font-size:10px}
  .version-tag{display:none}
  .exit-button{padding:7px 9px}
  .exit-button span{display:none}
  .content{padding:18px 13px}
  .cards{grid-template-columns:1fr 1fr}
  .metric:last-child{grid-column:1/-1}
  .form{grid-template-columns:1fr}
  .field.full{grid-column:1}
  .workspace-footer{display:none}
}
`;
