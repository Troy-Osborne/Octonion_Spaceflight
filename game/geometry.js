/* Native-coordinate geometric catalogue. All geometry is constructed before projection. */
(function(root){'use strict';
const F=typeof module!=='undefined'?require('./flight-core.js'):root.Flight;
const {add,sub,mul,dot,norm,unit,rotate,om,ou}=F, TAU=2*Math.PI;
const axis=i=>Array.from({length:8},(_,j)=>+(i===j));
function edgesAt(v,d2){let edges=[];for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++){let d=sub(v[i],v[j]);if(Math.abs(dot(d,d)-d2)<1e-9)edges.push([i,j]);}return edges}
function cube(){const vertices=Array.from({length:256},(_,i)=>Array.from({length:8},(_,j)=>(i>>j&1)?1:-1));return {vertices,edges:edgesAt(vertices,4)}}
function roots(n){let vertices=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(const a of [-1,1])for(const b of [-1,1])vertices.push(add(mul(axis(i),a),mul(axis(j),b)));if(n===8)for(let i=0;i<256;i++){let v=Array.from({length:8},(_,j)=>(i>>j&1)?.5:-.5);if(v.reduce((a,b)=>a*b,1)>0)vertices.push(v)}return {vertices,edges:edgesAt(vertices,2)}}
function qm(a,b){const [w,x,y,z]=a,[r,i,j,k]=b;return [w*r-x*i-y*j-z*k,w*i+x*r+y*k-z*j,w*j-x*k+y*r+z*i,w*k+x*j-y*i+z*r]}
function hopfFibre(a,b,q){return [...qm(a,q),...qm(b,q)]}
function fibres(){let curves=[];for(let k=0;k<9;k++){const t=(k+.5)*Math.PI/18,phase=k*2.3999632297,a=[Math.cos(t),0,0,0],b=mul([Math.cos(phase),Math.sin(phase)/Math.sqrt(3),Math.sin(phase)/Math.sqrt(3),Math.sin(phase)/Math.sqrt(3)],Math.sin(t));for(let plane=1;plane<=3;plane++){curves.push({group:k,points:Array.from({length:81},(_,i)=>{let q=[Math.cos(i*TAU/80),0,0,0];q[plane]=Math.sin(i*TAU/80);return hopfFibre(a,b,q)})})}}return curves}
function braid(){const curves=[];for(let k=0;k<7;k++){for(const right of [false,true]){curves.push({group:k,branch:+right,points:Array.from({length:97},(_,i)=>{let t=i*TAU/96,a=ou(1,t+.23),b=ou(2,2*t+k*TAU/7+.17),c=ou(4,3*t+.41);return right?om(a,om(b,c)):om(om(a,b),c)})})}}return curves}
// A Clifford torus in four independent complex planes. Two-parameter winding sheet, not all of T4.
function lattice(){let curves=[];const p=(u,v)=>[Math.cos(u),Math.sin(u),Math.cos(v),Math.sin(v),Math.cos(u+v),Math.sin(u+v),Math.cos(2*u-v),Math.sin(2*u-v)].map(x=>x/2);for(let k=0;k<14;k++)for(let j=0;j<2;j++)curves.push({group:k,points:Array.from({length:81},(_,i)=>j?p(k*TAU/14,i*TAU/80):p(i*TAU/80,k*TAU/14))});return curves}
const definitions=[
{id:'geometry-e8',name:'E8 / The Crystal of 240',kind:'polytope',d:8,color:'#ffc877',p:[-3.1,-3.8,3.2,1.1,0,0,0,0],scale:1.8,summary:'240 E8 roots; 56 neighbours per root. Rotate to reveal its hidden symmetry.',mesh:roots(8)},
{id:'geometry-cube',name:'The Eightfold Labyrinth',kind:'polytope',d:8,color:'#68e8e9',p:[-4.1,4.1,1.4,-1.2,.4,0,0,0],scale:1,summary:'An 8-cube: 256 vertices and 1,024 edges. Eight families of parallel edges.',mesh:cube()},
{id:'geometry-cell',name:'The 24-Cell Observatory',kind:'polytope',d:4,color:'#ae9dff',p:[-6,-1.3,3.1,1.4,0,0,0,0],scale:1.25,summary:'A regular four-dimensional polytope with 24 vertices, 96 edges and 24 octahedral cells.',mesh:roots(4)},
{id:'geometry-hopf',name:'The Hopf Choir',kind:'curves',d:3,color:'#80f2c4',p:[-2.8,.7,3.5,0,1.1,-.8,0,0],scale:2.3,summary:'Great circles sampled from nine S3 fibres of the quaternionic Hopf map S7 → S4. Each fibre shares one base point.',curves:fibres()},
{id:'geometry-associator',name:'The Associator Rift',kind:'curves',d:1,color:'#ff88bd',p:[-3.5,1.1,-1.4,1.7,0,.5,0,0],scale:2.1,summary:'Two different groupings of the same three octonion factors. Pink (ab)c; cyan a(bc). They separate and reunite.',curves:braid()},
{id:'geometry-torus',name:'The Impossible Loom',kind:'curves',d:2,color:'#d6aeff',p:[-5.8,-3.5,-.8,-.7,1.4,0,0,0],scale:2.1,summary:'A two-dimensional winding sheet across four complex planes, sitting in the Clifford 4-torus in R8.',curves:lattice()}
];
// Fixed isometric embedding rotation, not a nonlinear visual trick.
function orient(v,index){const x=v.slice();for(let i=0;i<8;i++)rotate(x,i,(i+3)%8,.17*(index+1)*(i%3-1));return x}
const forms=definitions.map((d,i)=>{const world=v=>add(d.p,mul(orient(v,i),d.scale));return {...d,world,worldVertices:d.mesh?.vertices.map(world),worldCurves:d.curves?.map(c=>({...c,points:c.points.map(world)}))}});
const contacts=forms.map(d=>({id:d.id,name:d.name,p:d.p.slice(),r:.045,color:d.color,kind:'landmark',d:d.d}));
function edgeIndices(edges,budget){const n=Math.min(edges.length,Math.max(0,Math.floor(budget)));return Array.from({length:n},(_,i)=>Math.floor(i*edges.length/n))}
const api={forms,contacts,cube,roots,fibres,braid,lattice,hopfFibre,edgeIndices,orient};if(typeof module!=='undefined')module.exports=api;else root.GeometryAtlas=api;
})(globalThis);
