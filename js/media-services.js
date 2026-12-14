/* Local media and international cooperation workbench. No uploads, recording, publishing or messaging. */
(function(root){
 const defs=[
 [44,'YO Radio · հաղորդման պլան',['Հաղորդման թեմա','Բացման խոսք և հիմնական բովանդակություն','Ամփոփիչ ուղերձ']],
 [45,'YO Podcast · թողարկման պլան',['Թողարկման թեմա','Հիմնական հարցեր և քննարկման թեմաներ','Եզրափակիչ միտք']],
 [46,'Մեդիա խմբագրական պլան',['Հրապարակման թեմա','Փաստեր և ստուգվող աղբյուրներ','Նախատեսվող բովանդակություն']],
 [47,'Միջազգային համագործակցության հայեցակարգ',['Համատեղ նպատակը','Համագործակցության հնարավոր ձևաչափը','Ակնկալվող արդյունքը']],
 [48,'Երկրի ուսումնասիրության քարտ',['Երկրի անվանումը','Մշակույթ և կրթական հնարավորություններ','Պաշտոնական աղբյուրների նշումներ']],
 [49,'EXPO · տաղավարի հայեցակարգ',['Նախաձեռնության կամ ցուցադրության անվանումը','Ցուցադրվող գաղափարը','Այցելուների համար նախատեսվող տեղեկատվությունը']]
 ];
 const templates=Object.freeze(defs.map(([id,title,labels])=>Object.freeze({id,title,labels:Object.freeze(labels)})));
 const segmentLabels=Object.freeze(['Բացում','Հիմնական մաս','Ամփոփում']);
 const get=id=>templates.find(t=>t.id===id)||null;
 const minute=n=>{const v=Number(n);return Number.isFinite(v)&&v>=0?Math.min(180,Math.round(v)):0};
 function normalize(id,d){const t=get(id);if(!t)return null;return {fields:t.labels.map((_,i)=>typeof d?.fields?.[i]==='string'?d.fields[i].slice(0,600):''),segments:[44,45].includes(id)?[0,1,2].map(i=>minute(d?.segments?.[i])):[]}}
 function duration(id,d){const v=normalize(id,d);return v?v.segments.reduce((a,b)=>a+b,0):0}
 function exportDraft(id,d){const t=get(id),v=normalize(id,d);if(!t)return null;return {version:1,room:id,template:t.title,status:'local-draft-not-published',fields:t.labels.map((label,i)=>({label,value:v.fields[i]})),...([44,45].includes(id)?{segments:segmentLabels.map((label,i)=>({label,minutes:v.segments[i]})),totalMinutes:duration(id,v)}:{})}}
 root.YOMedia=Object.freeze({get,normalize,duration,exportDraft,segmentLabels});
})(globalThis);
