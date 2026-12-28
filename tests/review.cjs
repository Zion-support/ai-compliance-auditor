const assert = require('node:assert/strict');
const {test} = require('node:test');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const read = file => readFileSync(join(__dirname, '..', file), 'utf8');
const languages = ['', 'pt/', 'fr/', 'de/', 'es/'];
const suite = ["ai-compliance-auditor", "security-awareness-coach", "zion-ai-vendor-risk", "zion-ai-threat-modeler"];
for (const path of languages) {
  const page = read(path + 'index.html');
  test((path || 'en') + ' review form, translations and related apps', () => {
    assert.equal(page.match(/type="checkbox"/g).length, 4);
    assert.equal(page.match(/aria-current="page"/g).length, 1);
    const header = page.match(/<header>[\s\S]*?<\/header>/)[0];
    assert.equal(header.match(/<a [^>]*hreflang=/g).length, 5);
    assert.equal(page.match(/<a [^>]*hreflang=/g).length, path ? 7 : 6);
    assert.match(page, /method="dialog"/);
    for (const app of suite) {
      assert.ok(page.includes('https://ziontechgroup.com/' + app + '/' + path + '"'));
    }
    assert.ok(page.includes('/discovery/#dq'));
    assert.doesNotMatch(page, /discovery-written-pilot-brief|\$99/);
    assert.doesNotMatch(read('review.js'), /fetch\(|localStorage|innerHTML|XMLHttpRequest/);
  });
}

const vm = require('node:vm');
const contracts = {
  "en": {
    "note": "Literal keyword matches do not interpret negation or context. For example, “Automated routing” and “No automated routing” both suggest 1 of 4 topics; “Manual review” suggests 0 of 4. The count reflects matching groups, not risk, compliance, missing requirements or pilot approval. Review all four topics with a qualified reviewer.",
    "label": "Review the separate readiness assessment and its governance limits",
    "cases": [
      "Automated routing",
      "No automated routing",
      "Manual review"
    ],
    "href": "https://ziontechgroup.com/ai-readiness-assessment/#assessment-boundary",
    "lang": "en"
  },
  "pt": {
    "note": "As palavras-chave são comparadas literalmente, sem interpretar negação ou contexto. Por exemplo, “Roteamento automatizado” e “Sem roteamento automatizado” sugerem 1 de 4 tópicos; “Revisão manual” sugere 0 de 4. A contagem indica grupos encontrados, não risco, conformidade, requisitos faltantes ou aprovação do piloto. Revise os quatro tópicos com um responsável qualificado.",
    "label": "Consulte a avaliação separada de prontidão e seus limites de governança",
    "cases": [
      "Roteamento automatizado",
      "Sem roteamento automatizado",
      "Revisão manual"
    ],
    "href": "https://ziontechgroup.com/ai-readiness-assessment/index-pt-br.html#assessment-boundary",
    "lang": "pt-BR"
  },
  "es": {
    "note": "Las palabras clave se comparan literalmente, sin interpretar negación ni contexto. Por ejemplo, «Enrutamiento automatizado» y «Sin enrutamiento automatizado» sugieren 1 de 4 temas; «Revisión manual» sugiere 0 de 4. El recuento indica grupos encontrados, no riesgo, cumplimiento, requisitos faltantes ni aprobación del piloto. Revise los cuatro temas con un responsable cualificado.",
    "label": "Consulte la evaluación independiente de preparación y sus límites de gobernanza",
    "cases": [
      "Enrutamiento automatizado",
      "Sin enrutamiento automatizado",
      "Revisión manual"
    ],
    "href": "https://ziontechgroup.com/ai-readiness-assessment/index-es.html#assessment-boundary",
    "lang": "es"
  },
  "fr": {
    "note": "Les mots-clés sont comparés littéralement, sans interprétation de la négation ou du contexte. Par exemple, « Routage automatisé » et « Sans routage automatisé » suggèrent 1 sujet sur 4 ; « Revue manuelle » en suggère 0 sur 4. Le nombre indique les groupes correspondants, pas le risque, la conformité, les exigences manquantes ou l’autorisation du pilote. Examinez les quatre sujets avec une personne qualifiée.",
    "label": "Consultez l’évaluation distincte de préparation et ses limites de gouvernance",
    "cases": [
      "Routage automatisé",
      "Sans routage automatisé",
      "Revue manuelle"
    ],
    "href": "https://ziontechgroup.com/ai-readiness-assessment/index-fr.html#assessment-boundary",
    "lang": "fr"
  },
  "de": {
    "note": "Schlüsselwörter werden wörtlich verglichen, ohne Verneinung oder Kontext zu interpretieren. Beispielsweise ergeben „Automatische Weiterleitung“ und „Keine automatische Weiterleitung“ jeweils 1 von 4 vorgeschlagenen Themen; „Manuelle Prüfung“ ergibt 0 von 4. Die Anzahl beschreibt gefundene Gruppen, nicht Risiko, Konformität, fehlende Anforderungen oder Pilotfreigabe. Prüfen Sie alle vier Themen mit einer qualifizierten Person.",
    "label": "Die separate Bereitschaftsbewertung und ihre Governance-Grenzen ansehen",
    "cases": [
      "Automatische Weiterleitung",
      "Keine automatische Weiterleitung",
      "Manuelle Prüfung"
    ],
    "href": "https://ziontechgroup.com/ai-readiness-assessment/index-de.html#assessment-boundary",
    "lang": "de"
  }
};
function boundary(page,v) {
  assert.ok(page.includes('<p id="keyword-boundary">'+v.note+'</p>'));
  assert.match(page, /<input id="p" aria-describedby="keyword-boundary"/);
  const link='<a id="readiness-review-link" href="'+v.href+'" lang="'+v.lang+'" hreflang="'+v.lang+'">'+v.label+'</a>';
  assert.equal(page.split(link).length,2);
  assert.equal((page.match(/(?:^|\s)id="readiness-review-link"/g)||[]).length,1);
  assert.ok(read('README.md').includes(v.href));
  assert.equal(new URL(v.href).search,'');
}
function keywordFixture(page){
  const nodes=new Map();
  const element=()=>({textContent:'',children:[],value:'',checked:false,fn:{},
    addEventListener(event, fn){this.fn[event]=fn;},
    append(...items){this.children.push(...items);},
    replaceChildren(...items){this.children=items;},
    focus(){this.focused=true;},
    reportValidity(){return this.value!==false;}
  });
  const get=id=>{if(!nodes.has(id))nodes.set(id,element());return nodes.get(id);};
  get('labels').textContent=page.match(/id="labels" type="application\/json">([^<]+)/)[1];
  const fields=[...page.matchAll(/<label><input type="checkbox"><span>([^<]+)<\/span><\/label>/g)].map(x=>{
    const e=element(); e.closest=()=>({textContent:x[1]});return e;
  });
  assert.equal(fields.length,4);
  vm.runInNewContext(read('review.js'),{document:{
    getElementById:get,querySelectorAll:()=>fields,createElement:element
  }});
  const event=()=>({preventDefault(){this.prevented=true;}});
  return {get,fields,labels:JSON.parse(get('labels').textContent),submit(text){
    get('p').value=text; const e=event(); get('screen').fn.submit(e);assert.ok(e.prevented);
    return {heading:get('o').children[0].textContent, lines:get('o').children[1].children.map(x=>x.textContent)};
  }};
}
for(const [key,v] of Object.entries(contracts)){
  test(key+' literal negation, zero matches, untouched checklist and native readiness boundary',()=>{
    const page=read((key==='en'?'':key+'/')+'index.html');
    boundary(page,v);
    assert.throws(()=>boundary(page.replace(v.href,'https://ziontechgroup.com/ai-readiness-assessment/'),v));
    assert.throws(()=>boundary(page.replace('id="readiness-review-link"','data-id="readiness-review-link"'),v));
    assert.throws(()=>boundary(page.replace(v.note,'Automatic approval'),v));
    const f=keywordFixture(page);
    const first=f.submit(v.cases[0]),second=f.submit(v.cases[1]),third=f.submit(v.cases[2]);
    assert.deepEqual(first,second);
    assert.equal(first.heading,f.labels[12]+' · 1 / 4');
    assert.equal(first.lines.length,2);
    assert.equal(first.lines[1],f.labels[13]);
    assert.equal(third.heading,f.labels[12]+' · 0 / 4');
    assert.deepEqual(third.lines,[f.labels[13]]);
    assert.equal(f.fields.filter(e=>e.checked).length,0);
    assert.equal(f.get('progress').textContent,f.labels[2]+' · 0 / 4');
    assert.equal(f.get('o').focused,true);
    f.fields[0].checked=true;
    f.get('review').fn.input();
    assert.equal(f.get('progress').textContent,f.labels[2]+' · 1 / 4');
    f.get('review').fn.reset({preventDefault(){}});
    assert.equal(f.get('progress').textContent,f.labels[2]+' · 0 / 4');
  });
}
