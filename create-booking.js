/* Merdz direct booking system */
.booking{
  background:linear-gradient(180deg,var(--cream-deep),var(--cream));
  color:var(--ink);text-align:left;overflow:visible;
}
.booking::before{display:none;}
.booking .eyebrow{color:var(--sage-deep);justify-content:flex-start;}
.booking .eyebrow::before{background:var(--gold-deep);}
.booking h2{max-width:780px;margin:0;font-size:var(--text-4xl);}
.booking p.lead{max-width:720px;margin:var(--space-md) 0 0;color:var(--ink-soft);}
.booking-shell{margin-top:var(--space-2xl);display:grid;gap:var(--space-xl);align-items:start;}
.booking-card{background:var(--white);border:1px solid oklch(24% 0.02 55 / .08);border-radius:var(--radius-lg);box-shadow:var(--shadow-lg);overflow:hidden;}
.booking-card-main{padding:var(--space-lg);}
.booking-progress{display:grid;grid-template-columns:repeat(3,1fr);background:var(--cream);border-bottom:1px solid oklch(24% 0.02 55 / .08);}
.booking-progress-item{padding:14px 10px;text-align:center;font-size:var(--text-xs);font-weight:700;color:var(--ink-faint);position:relative;}
.booking-progress-item::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:3px;background:transparent;}
.booking-progress-item.is-active{color:var(--ink);}
.booking-progress-item.is-active::after{background:var(--gold-deep);}
.booking-progress-item.is-complete{color:var(--sage-deep);}
.booking-progress-item.is-complete::after{background:var(--sage);}
.booking-step[hidden]{display:none!important;}
.booking-step h3{font-size:var(--text-2xl);margin-bottom:6px;}
.booking-step-intro{color:var(--ink-soft);font-size:var(--text-sm);margin-bottom:var(--space-lg);}
.booking-grid{display:grid;gap:var(--space-md);}
.booking-field{display:flex;flex-direction:column;gap:7px;}
.booking-field label,.booking-field legend{font-size:var(--text-sm);font-weight:700;color:var(--ink);}
.booking-field input,.booking-field select,.booking-field textarea{
  width:100%;min-height:50px;border:1px solid oklch(24% 0.02 55 / .16);border-radius:var(--radius-md);
  background:var(--white);color:var(--ink);font:inherit;padding:11px 13px;outline:none;
  transition:border-color var(--dur) var(--ease),box-shadow var(--dur) var(--ease);
}
.booking-field textarea{min-height:96px;resize:vertical;}
.booking-field input:focus,.booking-field select:focus,.booking-field textarea:focus{border-color:var(--sage-deep);box-shadow:0 0 0 4px oklch(66% 0.055 150 / .13);}
.booking-field input[aria-invalid="true"]{border-color:var(--error);}
.booking-error{min-height:17px;font-size:var(--text-xs);color:var(--error);}
.booking-actions-row{display:flex;flex-wrap:wrap;align-items:center;gap:var(--space-sm);margin-top:var(--space-lg);}
.booking-actions-row .btn{flex:1;}
.booking-status{display:none;margin-top:var(--space-md);padding:12px 14px;border-radius:var(--radius-md);font-size:var(--text-sm);}
.booking-status.is-visible{display:block;}
.booking-status.is-info{background:var(--sage-pale);color:var(--sage-deep);}
.booking-status.is-error{background:#fff0ed;color:var(--error);}
.booking-status.is-success{background:#edf8f2;color:var(--success);}
.booking-summary{background:var(--ink);color:var(--white);border-radius:var(--radius-lg);padding:var(--space-lg);box-shadow:var(--shadow-md);position:sticky;top:92px;}
.booking-summary h3{font-size:var(--text-2xl);margin-bottom:var(--space-md);}
.booking-summary-photo{aspect-ratio:16/9;border-radius:var(--radius-md);overflow:hidden;background:var(--ink-soft);margin-bottom:var(--space-md);}
.booking-summary-photo img{width:100%;height:100%;object-fit:cover;}
.summary-line{display:flex;justify-content:space-between;gap:var(--space-md);padding:10px 0;border-bottom:1px solid oklch(99% 0.005 80 / .1);font-size:var(--text-sm);}
.summary-line span:first-child{color:oklch(82% 0.01 80);}
.summary-line strong{text-align:right;}
.summary-total{display:flex;align-items:flex-end;justify-content:space-between;gap:var(--space-md);padding-top:var(--space-lg);}
.summary-total span{color:oklch(82% 0.01 80);font-size:var(--text-sm);}
.summary-total strong{font-family:var(--font-display);font-size:var(--text-3xl);}
.summary-note{margin-top:var(--space-md);font-size:var(--text-xs);color:oklch(74% 0.01 80);}
.payment-methods{display:grid;gap:var(--space-md);margin-top:var(--space-md);}
.payment-method{position:relative;display:block;}
.payment-method input{position:absolute;opacity:0;pointer-events:none;}
.payment-method-card{display:flex;align-items:center;gap:var(--space-md);padding:16px;border:1px solid oklch(24% 0.02 55 / .14);border-radius:var(--radius-md);background:var(--white);cursor:pointer;transition:border-color var(--dur),box-shadow var(--dur),transform var(--dur);}
.payment-method-card:hover{transform:translateY(-2px);box-shadow:var(--shadow-sm);}
.payment-method input:checked + .payment-method-card{border-color:var(--sage-deep);box-shadow:0 0 0 3px oklch(66% 0.055 150 / .14);}
.payment-logo{width:62px;height:38px;border-radius:8px;display:flex;align-items:center;justify-content:center;background:var(--cream);font-weight:800;font-size:13px;letter-spacing:-.02em;flex:none;}
.payment-logo.paypal{color:#003087;background:#eef5ff;}
.payment-logo.nlb{color:#fff;background:#683b8f;}
.payment-copy{flex:1;min-width:0;}
.payment-copy strong{display:block;font-size:var(--text-base);}
.payment-copy small{display:block;color:var(--ink-soft);line-height:1.35;margin-top:2px;}
.payment-badge{font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;padding:4px 7px;border-radius:999px;background:var(--sage-pale);color:var(--sage-deep);}
.payment-badge.demo{background:#fff3d8;color:#8b5b00;}
.booking-consent{display:flex;align-items:flex-start;gap:10px;margin-top:var(--space-lg);font-size:var(--text-xs);color:var(--ink-soft);}
.booking-consent input{margin-top:3px;}
#paypal-button-container{margin-top:var(--space-lg);min-height:45px;}
.booking-loader{width:18px;height:18px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:bookingSpin .7s linear infinite;display:none;}
.is-loading .booking-loader{display:inline-block;}
@keyframes bookingSpin{to{transform:rotate(360deg)}}
.booking-success{text-align:center;padding:var(--space-xl) var(--space-md);}
.booking-success-icon{width:72px;height:72px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--sage-pale);color:var(--success);font-size:34px;margin:0 auto var(--space-lg);}
.booking-success h3{font-size:var(--text-3xl);}
.booking-success p{color:var(--ink-soft);max-width:540px;margin:10px auto 0;}
.booking-reference{display:inline-block;margin-top:var(--space-lg);padding:10px 16px;border-radius:var(--radius-pill);background:var(--cream-deep);font-weight:800;letter-spacing:.04em;}
.booking-direct-note{display:flex;gap:10px;align-items:flex-start;margin-top:var(--space-lg);font-size:var(--text-xs);color:var(--ink-soft);}
.booking-direct-note svg{width:18px;height:18px;color:var(--sage-deep);margin-top:1px;}
@media(min-width:700px){
  .booking-card-main{padding:var(--space-2xl);}
  .booking-grid.two{grid-template-columns:repeat(2,1fr);}
  .booking-grid.three{grid-template-columns:repeat(3,1fr);}
  .payment-methods{grid-template-columns:repeat(2,1fr);}
  .booking-actions-row .btn{flex:0 0 auto;min-width:180px;}
}
@media(min-width:1000px){
  .booking-shell{grid-template-columns:minmax(0,1.55fr) minmax(310px,.75fr);}
  .booking h2{font-size:var(--text-5xl);}
}
@media(max-width:999px){.booking-summary{position:static;order:-1;}}
