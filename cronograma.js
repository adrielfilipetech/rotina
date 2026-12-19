/* Leitura e edição das tabelas do cronograma.md */
const NOMES=["Domingo","Segunda-feira","Terça-feira","Quarta-feira","Quinta-feira","Sexta-feira","Sábado"];
const AGUA_PADRAO=10;
const toMin=s=>{const[a,b]=s.split(":");return +a*60+ +b};
const norm=t=>t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\*+/g,"").trim();
const celulas=l=>l.trim().replace(/^\||\|$/g,"").split("|").map(c=>c.trim().replace(/\*\*/g,"").replace(/&#(38|42|124);/g,(_,n)=>String.fromCharCode(n)));
const paraCelula=t=>t.replace(/[&*|]/g,c=>"&#"+c.charCodeAt(0)+";");
const campos={nome:"Nome de exibição",frase:"Frase de início"};

function horaValida(inicio,fim){
  const hora=/^([01]\d|2[0-3]):[0-5]\d$/;
  return hora.test(inicio)&&(hora.test(fim)||fim==="24:00")&&toMin(inicio)<toMin(fim);
}

function linhaHora(c,av,ctx){
  if(/^livre$/i.test(c[0]))return["00:00","24:00",c[1]||"Livre"];
  const m=c[0].match(/^(\d{1,2}:\d{2})\s*[–—-]\s*(\d{1,2}:\d{2})$/);
  const inicio=m?.[1].padStart(5,"0"),fim=m?.[2].padStart(5,"0");
  if(!m||!horaValida(inicio,fim)){
    av.push(`Horário não entendido (${ctx}): “${c[0]}”`);
    return null;
  }
  return [inicio,fim,c[1]||"(sem nome)"];
}

function parseCron(texto){
  const av=[],comp=new Map(),dias={},cfg={nome:"",frase:"",agua:AGUA_PADRAO},indices={};
  const linhas=texto.split(/\r?\n/);
  let sec=null,cur=null;
  for(const [linha,l] of linhas.entries()){
    let m;
    if(m=l.match(/^##\s+(.+)/)){
      const h=norm(m[1]);
      sec=h.includes("compartilh")?"comp":h.includes("dias")?"dias":h.includes("config")?"cfg":null;
      if(sec==="cfg")indices.titulo=linha;
      cur=null;
      continue;
    }
    if(m=l.match(/^###\s+(.+)/)){
      const nome=m[1].trim(),k=norm(nome);
      cur=null;
      if(sec==="comp"){
        cur={nome,linha,itens:[]};
        comp.set(k,cur);
      }else if(sec==="dias"){
        const d=NOMES.findIndex(n=>k.startsWith(norm(n).slice(0,3)));
        if(d>=0)cur=dias[d]={nome:NOMES[d],linha,tema:(nome.split(/\s[—–-]\s/)[1]||"").trim(),itens:[]};
        else av.push(`Dia não reconhecido: “${nome}”`);
      }
      continue;
    }
    if(sec==="dias"&&cur&&(m=l.match(/^[-*]\s*usar:\s*(.+)/i))){
      cur.itens.push({usar:norm(m[1]),orig:m[1].trim()});
      continue;
    }
    if(!l.trim().startsWith("|"))continue;
    const c=celulas(l);
    if(c.every(x=>/^:?-+:?$/.test(x))){
      if(sec==="cfg")indices.tabela=linha;
      if(cur)cur.inserir=linha;
      continue;
    }
    const chave=norm(c[0]);
    if(sec==="cfg"){
      if(chave.includes("agua")){
        const v=parseInt(c[1]);
        if(v>0)cfg.agua=v;else av.push("Intervalo de água inválido");
      }
      for(const [campo,rotulo] of Object.entries(campos)){
        if(chave===norm(rotulo)){cfg[campo]=c[1]||"";indices[campo]=linha}
      }
    }else if(cur&&chave!=="horario"){
      const r=linhaHora(c,av,cur.nome);
      if(r){cur.itens.push({r,linha});cur.inserir=linha}
    }
  }
  for(const [d,nome] of NOMES.entries()){
    if(!dias[d]){dias[d]={nome,tema:"",itens:[]};av.push(`${nome} não está no cronograma`)}
    const b=[];
    for(const it of dias[d].itens){
      if(it.r)b.push(it.r);
      else if(comp.has(it.usar))b.push(...comp.get(it.usar).itens.map(i=>i.r));
      else av.push(`Bloco compartilhado não encontrado: “${it.orig}”`);
    }
    b.sort((x,y)=>toMin(x[0])-toMin(y[0]));
    for(let i=1;i<b.length;i++)if(toMin(b[i][0])<toMin(b[i-1][1]))av.push(`${nome}: “${b[i-1][2]}” e “${b[i][2]}” se sobrepõem`);
    dias[d].b=b;
  }
  return {texto,linhas,indices,cfg,dias,comp,av};
}

// Mude apenas as linhas editadas. Referências, comentários e outras opções ficam intactos.
function escreveCron(doc){
  const {indices,cfg,dias,comp}=doc,linhas=doc.linhas.slice();
  const novas=[];
  for(const [campo,rotulo] of Object.entries(campos)){
    const i=indices[campo],valor=paraCelula(cfg[campo]);
    if(i===undefined)novas.push(`| ${rotulo} | ${valor} |`);
    else if(celulas(linhas[i])[1]!==cfg[campo])linhas[i]=`| ${rotulo} | ${valor} |`;
  }
  if(novas.length){
    if(indices.tabela===undefined)novas.unshift("","| Opção | Valor |","| ----- | ----- |");
    if(indices.titulo===undefined)novas.unshift("","## Configurações");
    linhas[indices.tabela??indices.titulo??0]+="\n"+novas.join("\n");
  }
  for(const grupo of [...Object.values(dias),...comp.values()]){
    const novas=[];
    for(const {linha,r,removida} of grupo.itens){
      if(!r)continue;
      if(removida){if(linha!==undefined)linhas[linha]=null;continue}
      const [inicio,fim,nome]=r;
      const faixa=inicio==="00:00"&&fim==="24:00"?"Livre":inicio+"–"+fim;
      const escrita=`| ${faixa} | ${paraCelula(nome)} |`;
      if(linha===undefined)novas.push(escrita);
      else{
        const original=linhaHora(celulas(linhas[linha]),[],grupo.nome);
        if(r.some((v,i)=>v!==original[i]))linhas[linha]=escrita;
      }
    }
    if(!novas.length)continue;
    if(grupo.inserir===undefined)novas.unshift("","| Horário | Atividade |","| ------- | --------- |");
    const i=grupo.inserir??grupo.linha;
    if(i===undefined)linhas.push("","### "+grupo.nome,...novas);
    else linhas[i]=[linhas[i],...novas].filter(l=>l!==null).join("\n");
  }
  const saida=linhas.filter(l=>l!==null).join("\n");
  return doc.texto.includes("\r\n")?saida.replace(/\n/g,"\r\n"):saida;
}
