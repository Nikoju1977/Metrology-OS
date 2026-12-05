/* Tables d'ingénierie : unités SI explicites et hypothèses de calcul. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.EngineeringTables=api})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const p=(v)=>{if(!Number.isFinite(v)||v<=0)throw Error('Valeur strictement positive requise');return v};
const n=(v)=>{if(!Number.isFinite(v))throw Error('Nombre fini requis');return v};
const table=[
{id:'stress',name:'Traction / compression',fields:[['F','Effort (N)'],['A','Section (mm²)']],unit:'MPa',formula:'σ = F/A',assumptions:'Contrainte moyenne axiale, section homogène.',calc:({F,A})=>n(F)/p(A)},
{id:'elongation',name:'Allongement élastique',fields:[['F','Effort (N)'],['L','Longueur (mm)'],['A','Section (mm²)'],['E','Module Young (MPa)']],unit:'mm',formula:'ΔL = FL/(AE)',assumptions:'Élasticité linéaire uniaxiale, sans flambement.',calc:({F,L,A,E})=>n(F)*p(L)/(p(A)*p(E))},
{id:'beam',name:'Flèche poutre simplement appuyée',fields:[['F','Charge centrale (N)'],['L','Portée (mm)'],['E','Module Young (MPa)'],['I','Moment quadratique (mm⁴)']],unit:'mm',formula:'δ = FL³/(48EI)',assumptions:'Charge ponctuelle centrale, petites déformations, Euler-Bernoulli.',calc:({F,L,E,I})=>n(F)*p(L)**3/(48*p(E)*p(I))},
{id:'inertia',name:'Moment quadratique rectangle',fields:[['b','Largeur (mm)'],['h','Hauteur (mm)']],unit:'mm⁴',formula:'I = bh³/12',assumptions:'Axe centroidal parallèle à la largeur.',calc:({b,h})=>p(b)*p(h)**3/12},
{id:'thermal',name:'Dilatation thermique',fields:[['L','Longueur (mm)'],['a','Coefficient (1/K)'],['dT','Écart température (K)']],unit:'mm',formula:'ΔL = LαΔT',assumptions:'Dilatation libre, coefficient constant.',calc:({L,a,dT})=>p(L)*n(a)*n(dT)},
{id:'torque',name:'Couple mécanique',fields:[['F','Force (N)'],['r','Bras perpendiculaire (m)']],unit:'N·m',formula:'M = Fr',assumptions:'Force perpendiculaire au bras.',calc:({F,r})=>n(F)*p(r)},
{id:'power',name:'Puissance arbre',fields:[['M','Couple (N·m)'],['rpm','Vitesse (tr/min)']],unit:'W',formula:'P = 2πMn/60',assumptions:'Puissance instantanée mécanique signée.',calc:({M,rpm})=>2*Math.PI*n(M)*n(rpm)/60},
{id:'pressure',name:'Pression hydraulique',fields:[['F','Force (N)'],['A','Surface (mm²)']],unit:'MPa',formula:'p = F/A',assumptions:'Pression uniforme, effort normal positif.',calc:({F,A})=>p(F)/p(A)},
{id:'flow',name:'Débit volumique',fields:[['d','Diamètre intérieur (mm)'],['v','Vitesse moyenne (m/s)']],unit:'L/min',formula:'Q = πd²v/4 × 0,06',assumptions:'Section circulaire pleine ; vitesse moyenne.',calc:({d,v})=>Math.PI*p(d)**2*n(v)*.06/4},
{id:'ohm',name:'Loi Ohm',fields:[['U','Tension (V)'],['R','Résistance (Ω)']],unit:'A',formula:'I = U/R',assumptions:'Résistance ohmique.',calc:({U,R})=>n(U)/p(R)},
{id:'electric',name:'Puissance électrique DC',fields:[['U','Tension (V)'],['I','Courant (A)']],unit:'W',formula:'P = UI',assumptions:'Courant continu, valeurs signées.',calc:({U,I})=>n(U)*n(I)},
{id:'joule',name:'Énergie effet Joule',fields:[['I','Courant (A)'],['R','Résistance (Ω)'],['t','Durée (s)']],unit:'J',formula:'E = I²Rt',assumptions:'Courant et résistance constants.',calc:({I,R,t})=>n(I)**2*p(R)*p(t)},
{id:'rc',name:'Constante de temps RC',fields:[['R','Résistance (Ω)'],['C','Capacité (µF)']],unit:'s',formula:'τ = RC × 10⁻⁶',assumptions:'Circuit RC du premier ordre.',calc:({R,C})=>p(R)*p(C)*1e-6},
{id:'density',name:'Masse volumique',fields:[['m','Masse (kg)'],['V','Volume (L)']],unit:'kg/m³',formula:'ρ = 1000m/V',assumptions:'Volume et masse du même échantillon.',calc:({m,V})=>1000*p(m)/p(V)},
{id:'uncert',name:'Propagation indépendante de deux incertitudes',fields:[['u1','u1 (unité commune)'],['u2','u2 (unité commune)'],['k','Facteur de couverture']],unit:'unité commune',formula:'U = k√(u1²+u2²)',assumptions:'Entrées indépendantes et coefficients de sensibilité unitaires.',calc:({u1,u2,k})=>{if(n(u1)<0||n(u2)<0)throw Error('Incertitudes négatives interdites');return p(k)*Math.hypot(u1,u2)}}
];
function calculate(id,values){const row=table.find(x=>x.id===id);if(!row)throw Error('Calcul inconnu');return n(row.calc(values))}
return {table,calculate};
});
