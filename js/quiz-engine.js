/* Original educational quizzes, played locally. No accounts, rankings or prizes. */
(function(root){
 const bank=[
 ['opportunity','Ծրագրի հայտը լրացնելուց առաջ ի՞նչ ստուգել։',['Միայն գեղեցիկ նկարները','Մասնակցության պայմանները և վերջնաժամկետը','Միայն մեկնաբանությունները'],1,'Պաշտոնական պայմաններն ու վերջնաժամկետը օգնում են հասկանալ՝ կարող ես արդյոք դիմել։'],
 ['source','Ինչպե՞ս ստուգել նոր հրապարակման վստահելիությունը։',['Համեմատել վստահելի անկախ աղբյուրները','Տարածել առանց ստուգելու','Վստահել միայն վերնագրին'],0,'Աղբյուրների համեմատությունը նվազեցնում է ապատեղեկատվության տարածումը։'],
 ['privacy','Ի՞նչ չպետք է հրապարակել բաց համայնքում։',['Սովորելու թեման','Գրքի անվանումը','Գաղտնաբառը'],2,'Գաղտնաբառերը և անձնական գաղտնի տվյալները պետք է պաշտպանել։'],
 ['team','Ի՞նչն է նպաստում համագործակցությանը։',['Մյուսների կարծիքները լսելը','Մյուսների աշխատանքը յուրացնելը','Միայն սեփական որոշումները պարտադրելը'],0,'Համագործակցությունը պահանջում է փոխադարձ լսելու և համաձայնեցնելու հմտություններ։'],
 ['learn','Ի՞նչ մեթոդով կարելի է ստուգել սովորածը։',['Պարզապես փակել նյութը','Բացատրել գաղափարը սեփական բառերով','Կարդալ միայն վերնագիրը'],1,'Սեփական բառերով բացատրելը ցույց է տալիս, թե որքանով ես հասկացել գաղափարը։'],
 ['culture','Ի՞նչն է նպաստում մշակութային երկխոսությանը։',['Կարծրատիպերը','Մշակույթները դասակարգելը ըստ արժեքի','Հարգալից հետաքրքրությունը և հարցերը'],2,'Տարբեր մշակույթների նկատմամբ հարգանքը նպաստում է երկխոսությանը։']
 ].map(([id,prompt,options,correct,explanation])=>Object.freeze({id,prompt,options:Object.freeze(options),correct,explanation}));
 const quizzes=Object.freeze({17:Object.freeze({title:'YO գիտելիքների վիկտորինա',questions:Object.freeze(bank)}),18:Object.freeze({title:'Համագործակցության փորձություն',questions:Object.freeze(bank.filter(q=>['source','team','culture'].includes(q.id)))})});
 function get(id){return quizzes[id]||null}
 function normalize(id,answers){const q=get(id);return q?q.questions.map((v,i)=>Number.isInteger(answers?.[i])&&answers[i]>=0&&answers[i]<v.options.length?answers[i]:null):[]}
 function answer(id,answers,index,choice){const q=get(id),a=normalize(id,answers);if(!q||!Number.isInteger(index)||index<0||index>=a.length||a[index]!==null||!Number.isInteger(choice)||choice<0||choice>=q.questions[index].options.length)return a;a[index]=choice;return a}
 function result(id,answers){const q=get(id),a=normalize(id,answers);return {answered:a.filter(v=>v!==null).length,total:a.length,correct:q?a.filter((v,i)=>v===q.questions[i].correct).length:0}}
 root.YOQuiz=Object.freeze({get,normalize,answer,result});
})(globalThis);
