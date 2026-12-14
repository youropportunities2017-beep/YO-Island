/* Youth sector workbench: local worksheets, no accounts, messaging or submissions. */
(function(root){
 const defs=[
 [35,'Համագործակցության քարտեզ','Համատեղ նպատակը','Ինչ կարող են առաջարկել կողմերը','Համատեղ առաջին քայլը'],
 [36,'Գրասենյակի աշխատանքային պլան','Աշխատանքային նպատակը','Անհրաժեշտ ռեսուրսները','Առաջնահերթ գործողությունը'],
 [37,'Coworking աշխատանքային պլան','Նախագծի թեման','Աշխատանքային առաջադրանքները','Հաջորդ արդյունքը'],
 [38,'Դրամաշնորհի նախապատրաստում','Նախագծի նպատակը','Ֆինանսավորվող գործողությունները','Ակնկալվող արդյունքը'],
 [39,'Մասնագիտական ռեսուրսների քարտ','Ռեսուրսի թեման','Հիմնական գաղափարները','Կիրառման եղանակը'],
 [40,'Գործընկերության առաջարկ','Համագործակցության գաղափարը','Կողմերի հնարավոր ներդրումը','Հաջորդ համաձայնեցվող քայլը'],
 [41,'Երիտասարդական աշխատանքի գործիքակազմ','Գործիքի նպատակը','Կիրառման քայլերը','Արդյունքի գնահատումը'],
 [42,'Արխիվային նկարագրություն','Նյութի անվանումը','Նյութի համառոտ նկարագրությունը','Թեմատիկ հիմնաբառերը']
 ];
 const templates=Object.freeze(defs.map(([id,title,...labels])=>Object.freeze({id,title,labels:Object.freeze(labels)})));
 const get=id=>templates.find(t=>t.id===id)||null;
 const amount=n=>{const v=Number(n);return Number.isFinite(v)&&v>=0?Math.min(1000000000,Math.round(v)):0};
 function normalize(id,d){const t=get(id);if(!t)return null;return {fields:t.labels.map((_,i)=>typeof d?.fields?.[i]==='string'?d.fields[i].slice(0,400):''),budget:id===38?[0,1,2,3].map(i=>amount(d?.budget?.[i])):[]}}
 function budget(id,d){const v=normalize(id,d);return id===38&&v?v.budget.reduce((a,b)=>a+b,0):0}
 function exportDraft(id,d){const t=get(id),v=normalize(id,d);if(!t)return null;return {version:1,room:id,template:t.title,status:'local-draft-not-submitted',fields:t.labels.map((label,i)=>({label,value:v.fields[i]})),...(id===38?{currency:'AMD',budget:budgetLabels.map((label,i)=>({label,amount:v.budget[i]})),total:budget(id,v)}:{})}}
 const budgetLabels=Object.freeze(['Նյութեր և սարքավորումներ','Ծառայություններ','Տրանսպորտ','Այլ ծախսեր']);
 root.YOSector=Object.freeze({get,normalize,budget,exportDraft,budgetLabels});
})(globalThis);
