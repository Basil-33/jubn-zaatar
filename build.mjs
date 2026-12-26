import{build}from'esbuild';import fs from'fs';
const dev=process.argv.includes('dev');const f=(p)=>fs.readFileSync(p).toString('base64');
const N='node_modules/@fontsource/marhey/files/marhey-',L='node_modules/@fontsource/lalezar/files/lalezar-';
const face=(n,w,p,r)=>`@font-face{font-family:'${n}';font-style:normal;font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${f(p)}) format('woff2');${r?`unicode-range:${r}`:''}}`;
const AR='U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC';
const fonts=[face('Marhey',500,N+'arabic-500-normal.woff2',AR),face('Marhey',700,N+'arabic-700-normal.woff2',AR),face('Marhey',500,N+'latin-500-normal.woff2'),face('Marhey',700,N+'latin-700-normal.woff2')].reverse().join('\n');
const r=await build({entryPoints:[dev?'src/dev.js':'src/main.js'],bundle:true,minify:!process.env.NOMIN,format:'iife',target:['safari15','chrome100'],write:false,legalComments:'none',define:{__TEST__:process.argv.includes('test')?'true':'false','process.env.NODE_ENV':'"production"'}});
let js=r.outputFiles[0].text.replace(/<\/script/g,'<\\/script');
let html;if(dev)html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><style>${fonts}html,body{margin:0;background:#000;overflow:hidden}canvas{display:block;width:100vw;height:100vh}</style><canvas></canvas><script>${js}</script>`;
else{html=fs.readFileSync('src/index.html','utf8').replace(/\/\*ICON\*\//g,()=>fs.readFileSync('src/icon180.txt','utf8')).replace('/*FONTS*/',()=>fonts).replace('/*CSS*/',()=>fs.readFileSync('src/style.css','utf8')).replace('/*JS*/',()=>js)}
fs.mkdirSync('dist',{recursive:true});fs.writeFileSync(dev?'dist/dev.html':process.argv.includes('test')?'dist/test.html':'dist/index.html',html);console.log((html.length/1024).toFixed(0)+' KB');
