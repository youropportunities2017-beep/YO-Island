/* Local initiative and event planning templates; no booking, payment or submission. */
(function(root){
 const defs=[
 [26,'Նախաձեռնության պլան','Նախաձեռնության գաղափար',['Սահմանել համայնքային կարիքը','Նշել ակնկալվող փոփոխությունը','Ընտրել առաջին իրագործելի քայլը']],
 [27,'Նախագծի պլան','Նախագծի նպատակ',['Սահմանել արդյունքները','Հստակեցնել անհրաժեշտ ռեսուրսները','Նախատեսել գնահատման եղանակը']],
 [28,'Համաժողովի պլան','Համաժողովի թեմա',['Սահմանել թեմատիկ բաժինները','Կազմել ծրագրի հերթականությունը','Նախատեսել մատչելի մասնակցություն']],
 [29,'Դասընթացի պլան','Ուսուցման նպատակ',['Սահմանել ուսումնական արդյունքները','Ընտրել գործնական վարժությունները','Նախատեսել հետադարձ կապ']],
 [30,'Քննարկման պլան','Քննարկման հարց',['Կազմել բաց հարցեր','Սահմանել հարգալից քննարկման կանոններ','Նախատեսել ամփոփում']],
 [31,'Ներկայացման պլան','Ներկայացման գաղափար',['Ընտրել հիմնական ուղերձը','Կազմել ներկայացման կառուցվածքը','Փորձարկել ներկայացումը']],
 [32,'Մրցույթի պլան','Մրցույթի թեմա',['Սահմանել մասնակցության պայմանները','Սահմանել թափանցիկ գնահատման չափանիշները','Նախատեսել հավասար հասանելիություն']],
 [33,'Տարածքի ամրագրման նախապատրաստում','Միջոցառման նպատակը',['Ընտրել անհրաժեշտ տարածքի տեսակը','Ստուգել նախատեսվող ձևաչափը և տևողությունը','Ճշտել կազմակերպչի պաշտոնական պայմանները']]
 ];
 const templates=Object.freeze(defs.map(([id,title,label,steps])=>Object.freeze({id,title,label,steps:Object.freeze(steps)})));
 const formats=Object.freeze(['Առցանց','Առկա','Հիբրիդային']);
 const durations=Object.freeze([30,45,60,90,120]);
 const get=id=>templates.find(t=>t.id===id)||null;
 function normalize(id,d){const t=get(id);if(!t)return null;return {title:typeof d?.title==='string'?d.title.slice(0,100):'',format:formats.includes(d?.format)?d.format:formats[0],duration:durations.includes(d?.duration)?d.duration:60,steps:t.steps.map((_,i)=>d?.steps?.[i]===true)}}
 function exportDraft(id,d){const t=get(id),v=normalize(id,d);return t?{version:1,room:id,template:t.title,status:'local-draft-not-submitted',title:v.title,format:v.format,durationMinutes:v.duration,checklist:t.steps.map((label,i)=>({label,done:v.steps[i]}))}:null}
 root.YOEventPlanner=Object.freeze({get,normalize,exportDraft,formats,durations});
})(globalThis);
