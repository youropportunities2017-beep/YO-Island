/* Local educational activities. No accounts or personal data. */
(function(root){
 const defs=[
 [8,'Սովորելու պլան',['Ընտրիր մեկ ուսումնական նպատակ։','Բաժանիր թեման փոքր քայլերի։','Բացատրիր սովորածը սեփական բառերով։','Ամփոփիր հաջորդ քայլը։']],
 [9,'Կենտրոնացված ուսում',['Ընտրիր հանգիստ միջավայր։','Որոշիր փոքր առաջադրանք։','Կատարիր այն առանց ավելորդ շեղումների։','Հանգստացիր և գնահատիր սովորածը։']],
 [10,'Ընթերցանության ուղեցույց',['Ընտրիր հետաքրքրող թեմա։','Ստուգիր հեղինակի և աղբյուրի վստահելիությունը։','Առանձնացրու երեք կարևոր գաղափար։','Համեմատիր մեկ այլ աղբյուրի հետ։']],
 [11,'Լեզուների ուսուցում',['Ընտրիր առօրյա թեմա։','Սովորիր նոր բառեր համատեքստում։','Կազմիր սեփական նախադասություններ։','Կրկնիր սովորածը։']],
 [12,'Թվային գրագիտություն',['Ստուգիր տեղեկության աղբյուրը։','Համեմատիր անկախ աղբյուրներ։','Մի հրապարակիր գաղտնաբառեր կամ անձնական տվյալներ։','Ստուգիր փաստերը նախքան տարածելը։']],
 [13,'Կարիերայի ուսումնասիրություն',['Առանձնացրու քեզ հետաքրքրող ոլորտները։','Ուսումնասիրիր դրանց անհրաժեշտ հմտությունները։','Ընտրիր փոքր ուսումնական նախագիծ։','Գնահատիր՝ ինչ սովորեցիր։']],
 [14,'Հայտադիմումի ստուգաթերթ',['Կարդա մասնակցության պայմանները։','Ստուգիր վերջնաժամկետը և պահանջվող փաստաթղթերը։','Պատրաստիր պատասխանների սևագիրը։','Վերանայիր հայտը ներկայացնելուց առաջ։']],
 [15,'Քաղաքացիական մասնակցություն',['Ընտրիր համայնքային խնդիր։','Ուսումնասիրիր տարբեր տեսակետներ։','Մտածիր խաղաղ և օրինական լուծումների մասին։','Նախագծիր փոքր կամավորական նախաձեռնություն։']]
 ];
 const activities=Object.freeze(defs.map(([id,title,steps])=>Object.freeze({id,title,steps:Object.freeze(steps)})));
 const links=Object.freeze({8:[['Khan Academy','https://www.khanacademy.org/']],10:[['Project Gutenberg','https://www.gutenberg.org/']],11:[['BBC Learning English','https://www.bbc.co.uk/learningenglish']],12:[['GCFGlobal','https://edu.gcfglobal.org/en/']],13:[['Europass','https://europa.eu/europass/en']],15:[['Council of Europe · Youth','https://www.coe.int/en/web/youth']]});
 const get=id=>activities.find(a=>a.id===id)||null;
 const resources=id=>get(id)?(links[id]||[]).map(([title,url])=>({title,url})):[];
 const normalize=(id,values)=>{const a=get(id);return a?a.steps.map((_,i)=>values?.[i]===true):[]};
 const progress=(id,values)=>{const steps=normalize(id,values);return {completed:steps.filter(Boolean).length,total:steps.length}};
 root.YOLearning=Object.freeze({get,resources,normalize,progress});
})(globalThis);
