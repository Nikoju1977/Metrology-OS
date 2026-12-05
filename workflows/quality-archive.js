/* Portable report integrity and password-protected backup. No identity signature. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.QualityArchive=api})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
function bytes(h,n){if(typeof h!=='string'||h.length%2||!/^[a-f0-9]+$/.test(h)||(n!==undefined&&h.length!==2*n))throw Error('Encodage invalide');return Uint8Array.from(h.match(/../g),x=>parseInt(x,16))}
function api(){if(!globalThis.crypto?.subtle)throw Error('Web Crypto indisponible : HTTPS ou localhost requis');return globalThis.crypto}
async function digest(v){return hex(await api().subtle.digest('SHA-256',typeof v==='string'?enc.encode(v):v))}
async function seal(report){const payload=JSON.stringify(report);return {schema:'metrology-quality-report-v1',payload,sha256:await digest(payload)}}
async function verify(envelope){if(envelope?.schema!=='metrology-quality-report-v1'||typeof envelope.payload!=='string'||envelope.payload.length>4000000||typeof envelope.sha256!=='string')throw Error('Rapport invalide');if(await digest(envelope.payload)!==envelope.sha256)throw Error('Empreinte différente : intégrité non vérifiée');return JSON.parse(envelope.payload)}
async function key(password,salt){if(typeof password!=='string'||password.length<12||password.length>1024)throw Error('Mot de passe de 12 caractères minimum');const subtle=api().subtle,base=await subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey']);return subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
const aad=enc.encode('metrology-quality-encrypted-v1');
async function encrypt(data,password){const json=JSON.stringify(data);if(json.length>4000000)throw Error('Archive trop volumineuse');const c=api(),salt=c.getRandomValues(new Uint8Array(16)),iv=c.getRandomValues(new Uint8Array(12)),k=await key(password,salt);const cipher=await c.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad},k,enc.encode(json));return {schema:'metrology-quality-encrypted-v1',salt:hex(salt),iv:hex(iv),ciphertext:hex(cipher)}}
async function decrypt(a,password){if(a?.schema!=='metrology-quality-encrypted-v1'||typeof a.ciphertext!=='string'||a.ciphertext.length>32000032)throw Error('Archive invalide');const salt=bytes(a.salt,16),iv=bytes(a.iv,12),cipher=bytes(a.ciphertext),k=await key(password,salt);let plain;try{plain=await api().subtle.decrypt({name:'AES-GCM',iv,additionalData:aad},k,cipher)}catch{throw Error('Mot de passe incorrect ou archive altérée')}return JSON.parse(dec.decode(plain))}
return {digest,seal,verify,encrypt,decrypt};
});
