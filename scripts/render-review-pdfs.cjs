// Requires the existing @playwright/test installation. No network dependencies.
const {chromium}=require('@playwright/test');
const path=require('path');const fs=require('fs');
(async()=>{
 const root=path.resolve(__dirname,'..');const browser=await chromium.launch();const summary=[];
 for(const [name,label] of [['unibexs-backend-and-brand-voice','Backend & brand voice'],['unibexs-ux-audit-v1','UX audit | updated review']]){
  const page=await browser.newPage();await page.goto('file://'+path.join(root,'docs/reports',name+'.html'),{waitUntil:'load'});await page.emulateMedia({media:'print'});await page.evaluate(()=>document.fonts.ready);
  const failed=await page.locator('img').evaluateAll(es=>es.filter(e=>!e.complete||e.naturalWidth===0).map(e=>e.src));if(failed.length)throw Error('Missing images: '+JSON.stringify(failed));
  await page.pdf({path:path.join(root,'docs',name+'.pdf'),format:'A4',preferCSSPageSize:true,printBackground:true,tagged:true,outline:true,displayHeaderFooter:true,
   headerTemplate:'<div style="font-family:Arial;font-size:11px;color:#5c6e88;padding:0 17mm;width:100%;">UNIBEXS · '+label.toUpperCase()+'</div>',
   footerTemplate:'<div style="font-family:Arial;font-size:11px;color:#5c6e88;padding:0 17mm;width:100%;display:flex;justify-content:space-between;"><span>23 November 2026 · Review edition · Not release certification</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>'});
  summary.push({pdf:'docs/'+name+'.pdf',source:'docs/'+name+'.md',imagesLoaded:true});await page.close();
 }
 await browser.close();fs.writeFileSync(path.join(root,'docs/reports/build-summary.json'),JSON.stringify(summary,null,2));console.log(JSON.stringify(summary));
})().catch(e=>{console.error(e);process.exit(1)});
