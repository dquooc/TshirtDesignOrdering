import {readFile,writeFile} from 'node:fs/promises';
const cac_tab=await (await fetch('http://127.0.0.1:9224/json/list')).json();
const tab=cac_tab.find(t=>t.type==='page');
if(!tab)throw new Error('No page');
const ws=new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((x,y)=>{ws.onopen=x;ws.onerror=y;});
const method=process.argv[2],params=JSON.parse(await readFile(process.argv[3],'utf8'));
const result=await new Promise((x,y)=>{
    const timer=setTimeout(()=>y(new Error('CDP timeout')),45000);
    ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id===1){clearTimeout(timer);if(d.error)y(new Error(JSON.stringify(d.error)));else x(d.result);}};
    ws.send(JSON.stringify({id:1,method,params}));
});
if(method==='Page.captureScreenshot'){
    await writeFile(process.argv[4],Buffer.from(result.data,'base64'));
    console.log(JSON.stringify({screenshot:process.argv[4]}));
}else console.log(JSON.stringify(result));
ws.close();

