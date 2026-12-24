/* Writes en/index.html from index.html: the same page with an English head and English words, so search engines have one
   to show for English searches. Runs in the deploy; en/ is not committed. Anything it cannot find stops the deploy. */
var fs=require('fs'), path=require('path'), vm=require('vm'), root=path.join(__dirname,'..');
var html=fs.readFileSync(path.join(root,'index.html'),'utf8'), app=fs.readFileSync(path.join(root,'app.js'),'utf8');
var HOME='https://binarychristmascard.com/';
function swap(re,to){ if(!re.test(html)) throw new Error('make-en: not found '+re); html=html.replace(re,function(){ return to; }); }
swap(/<html lang="ko">/,'<html lang="en">');
swap(/<title>[^<]*<\/title>/,'<title>Free Christmas Card Maker · Your Letter Becomes a Tree | Binary Christmas Card</title>');
swap(/<meta name="description" content="[^"]*">/,'<meta name="description" content="Make a free Christmas card online. Your letter becomes a glowing tree of 0s and 1s. Send the link, and they tap the star to read it. No sign-up, no app.">');
swap(/<meta property="og:title" content="[^"]*">/,'<meta property="og:title" content="This Christmas tree is a letter">');
swap(/<meta property="og:description" content="[^"]*">/,'<meta property="og:description" content="Write a letter, send it as a glowing tree. Tap the star to read it. Free, no sign-up.">');
swap(/<link rel="canonical" href="[^"]*">/,'<link rel="canonical" href="'+HOME+'en/">');
swap(/<meta property="og:url" content="[^"]*">/,'<meta property="og:url" content="'+HOME+'en/">');
/* own files are one folder up */
swap(/src="app\.js/,'src="../app.js'); swap(/src="card\.js/,'src="../card.js'); swap(/src="vendor\//,'src="../vendor/');
swap(/href="fonts\/fonts\.css/,'href="../fonts/fonts.css'); swap(/href="icon\.svg"/,'href="../icon.svg"'); swap(/href="icon-192\.png"/,'href="../icon-192.png"'); swap(/href="icon-180\.png"/,'href="../icon-180.png"');
/* the words come from the page's own string table */
var m=app.match(/var STR=(\{[\s\S]*?\n\});/); if(!m) throw new Error('make-en: STR not found');
var STR=vm.runInNewContext('('+m[1]+')');
Object.keys(STR.ko).forEach(function(k){ var ko=STR.ko[k], en=STR.en[k]; if(k==='other') return;
  [['>','<'],['>',' <'],['="','"']].forEach(function(q){ html=html.split(q[0]+ko+q[1]).join(q[0]+en+q[1]); }); });
/* labels for screen readers that are only in the markup */
[['0과 1로 만든 3D 크리스마스 트리[^"]*','A 3D Christmas tree made of 0s and 1s. Drag to turn it, tap for bells, tap the star to open the message.'],['크리스마스 음악 켜기/끄기','Christmas music on/off'],
 ['트리 편지 보내기','Send a tree letter'],['카드 색','Card colour'],['엠버','Ember'],['에버그린','Evergreen'],['크림슨','Crimson'],['캔들','Candle'],['트리에 숨길 메시지','Message to hide in the tree'],['카드 링크','Card link']
].forEach(function(l){ swap(new RegExp('aria-label="'+l[0]+'"'),'aria-label="'+l[1]+'"'); });
if(html.indexOf(STR.en.lead1)<0||html.indexOf(STR.en.send)<0) throw new Error('make-en: words were not replaced');
fs.mkdirSync(path.join(root,'en'),{recursive:true}); fs.writeFileSync(path.join(root,'en','index.html'),html);
