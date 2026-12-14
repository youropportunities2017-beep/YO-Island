(function(root){
 'use strict';
 const objects=Object.freeze([
 {id:'center',title:'YO Youth Center',description:'Բացահայտիր կենտրոնի հարկերն ու ծառայությունները։',view:'center',district:'center'},
 {id:'services',title:'YO Administrative and Services Center',description:'Կենտրոնի վարչական և սպասարկման ծառայություններ։',view:'services',district:'center'},
 {id:'expo',title:'YO EXPO',description:'Բացահայտիր կազմակերպություններին և միջազգային համագործակցության հնարավորությունները։',view:'educationroom:49',district:'center'},
 {id:'plaza',title:'Կենտրոնական հրապարակ',description:'Քաղաքի քարտեզը և թաղամասերի տեղեկությունները։',view:'map',district:'center'},
 {id:'latest',title:'Վերջին հրապարակումներ',description:'YO-ի վերջին հրապարակումները։',view:'youthlatest',district:'center'},
 {id:'deadlines',title:'Թեժ վերջնաժամկետներ',description:'Առաջիկա երեք օրերի վերջնաժամկետները։',view:'youthhot',district:'center'},
 {id:'events',title:'Միջոցառումներ',description:'Միջոցառումների տեղեկատու։',view:'directory',district:'center'},
 {id:'notices',title:'Հայտարարություններ',description:'Կենտրոնի ծանուցումները։',view:'youthupdates',district:'center'},
 {id:'harbor',title:'YO Harbour',description:'Ծանոթացիր քաղաքի տրանսպորտային համակարգին։',view:'transport',district:'coast'}
 ].map(Object.freeze));
 function resolve(action,closed=[]){if(typeof action!=='string'||!action.startsWith('world:'))return null;const o=objects.find(o=>action==='world:'+o.id);return o&&!closed.includes(o.district)?o:null}
 root.YOInteractiveWorld=Object.freeze({objects,resolve});
})(globalThis);
