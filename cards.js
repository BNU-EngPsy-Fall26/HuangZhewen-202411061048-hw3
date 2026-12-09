const bookA='W1-04', bookB='W05-08', bookC='W09';
const pageShelf=[
 [[bookA,35,'免提通话'],[bookB,55,'注意资源']], [[bookA,89,'速度与准确性']],
 [[bookA,115,'四格表'],[bookA,122,'敏感性'],[bookA,127,'判断标准'],[bookA,129,'漏报代价']],
 [[bookA,139,'ROC 与标准移动'],[bookA,162,'检测阈值']], [[bookB,66,'非注意盲'],[bookB,67,'主任务负荷']],
 [[bookB,95,'特征整合'],[bookB,96,'搜索实验']], [[bookB,141,'减少心理操作'],[bookA,43,'映射原则']],
 [[bookB,184,'方向转换'],[bookB,185,'地图朝向'],[bookB,186,'航向向上的代价']],
 [[bookC,12,'组块'],[bookC,13,'容量'],[bookC,14,'组块实验'],[bookC,15,'测量条件']],
 [['W10',5,'工作负荷'],['W10',11,'资源的四个维度'],['W10',12,'资源冲突'],['W10',13,'跨通道干扰']]
];
function citedPages(text){
 const found=new Map();
 const pattern=/(?<![a-zA-Z0-9])(W0?1\s*[-–—]\s*0?4|W0?5\s*[-–—]\s*0?8|W0?9|W10)(?:\.pdf)?[\s，,；;：:、）)]*(?:PDF\s*)?(?:第|[pP]\.{1,2})?\s*(\d+)(?:\s*[-–—至~～]\s*(\d+))?/gi;
 const normalized=text.normalize('NFKC').replace(/[*`《》【】（）()]/g,' ').replace(/PDF\s*页码\s*[:：]?/gi,'PDF ');
 for(const m of normalized.matchAll(pattern)){
  const book=m[1].toUpperCase()==='W10'?'W10':/1/.test(m[1])?bookA:/5/.test(m[1])?bookB:bookC;
  const lo=Number(m[2]),hi=Number(m[3]||lo);
  for(const page of pageShelf.flat())if(page[0]===book && page[1]>=lo && page[1]<=hi)found.set(page[0]+':'+page[1],page);
 }
 return [...found.values()];
}
function showPageLinks(parent,pages,label){
 if(!pages.length)return;
 const group=document.createElement('div');group.className='slide-links';
 const title=document.createElement('b');title.textContent=label;group.append(title);
 for(const [book,n,topic] of pages){const link=document.createElement('a');link.href=`slides/${book}-${n}.pdf`;link.target='_blank';link.rel='noopener';link.textContent=`${book} 第 ${n} 页 · ${topic}`;group.append(link)}
 parent.append(group);
}
// These are reading suggestions from the verified shelf, not citations attributed to the model.
function showChatSources(body,answer,question){
 const explicit=citedPages(answer);
 if(explicit.length){showPageLinks(body,explicit,'出处 · 打开引用页段内的课件原页');return}
 const rules=[[/虚报|虚警|漏报|击中|命中率|四格表|正确拒[斥绝]/,2,0],[/敏感性|分辨力|d[′’']/i,2,1],[/判断标准|报告标准/,2,2],[/漏报代价|漏报成本/,2,3],[/免提|驾驶分心/,0,0],[/注意资源/,0,1],[/操作用时|错误率|操作速度|任务完成时间/,1,0],[/ROC/i,3,0],[/报警阈值|检测阈值/,3,1],[/非注意盲|不注意盲/,4,0],[/视觉搜索|特征搜索|联合搜索/,5,1],[/显示设计|读图/,6,0],[/开关|映射原则/,6,1],[/地图|心理旋转/,7,1],[/组块|工作记忆容量/,8,0],[/工作负荷/,9,0],[/多重?资源理论|多资源模型|四个维度/,9,1],[/资源冲突|共用资源/,9,2],[/跨通道|言语加工/,9,3]];
 const match=t=>rules.filter(([re])=>re.test(t)).map(([,i,j])=>pageShelf[i][j]);
 let pages=match(answer);if(!pages.length && !/不能|无法|暂未核实|不披露/.test(answer))pages=match(question);
 if(pages.length){showPageLinks(body,pages.slice(0,3),'相关课件原页 · 按主题匹配');return}
 if(/W10|多任务与负荷|课件|出处|资料来源/i.test(answer+' '+question)){
  const note=document.createElement('small');note.textContent='出处：暂未匹配到已核实的课件原页。';body.append(note);
 }
}
weeks.forEach(([title, text], i) => {
  const card = document.createElement('details');
  const heading = document.createElement('summary');
  heading.textContent = `W${i + 1} · ${title}`;
  card.append(heading);
  const parts = text.split(/[。，]例如/);
  const concept = parts.length > 1 ? parts[0] + '。' : (i === 0 ? text.split('。')[0] + '。' : text);
  const example = parts[1] || (i === 0 ? text.slice(concept.length) : '宿舍烟雾报警器调得更灵敏，可能更早发现烟雾，也更容易被做饭的油烟触发。');
  for (const [label, value] of [['概念', concept], ['教学示例', example], ['出处', src(i)]]) {
    const row = document.createElement('p'), key = document.createElement('b');
    key.textContent = label + '：'; row.append(key, document.createTextNode(value)); card.append(row);
  }
  showPageLinks(card,pageShelf[i],'查看课件原页');
  document.getElementById('weekCards').append(card);
});
