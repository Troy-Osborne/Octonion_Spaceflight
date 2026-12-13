'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const G = require('../game/core.js');
const O = require('../game/observatory.js');
const { fleet } = require('../host.cjs');

const token = () => crypto.randomBytes(32).toString('base64url');
const motion = new Set('wasdqzerb');
const root = path.resolve(__dirname, '..');
const fail = (status, message) => Object.assign(new Error(message), {status});

function createFlight({hostKey, clock = Date.now, seed=process.env.OCTO_UNIVERSE_SEED||'74021',
  destinations=require('./universe.cjs').generate(seed),surveyDir=process.env.OCTO_SURVEY_DIR}) {
  if (!hostKey || hostKey.length < 32) throw Error('Set OCTO_HOST_KEY to a random secret of at least 32 characters');
  const invite = token(), clients = new Map();
  let host, pilot, keys = new Set(), inputAt = 0, axis = 3;
  const state = G.create();
  // Same deterministic Aster terrain used by the standalone game.
  if (!G.enableRegion(state,{seed:Number(seed)})) throw Error('Cannot initialise Aster region');
  const expedition=require('./expedition.cjs').expedition(state,destinations,require('./archive.cjs').archive(surveyDir,seed));
  // Start ready to launch, with instruments available to the first visitor.
  state.person = {...G.pad, z: 0};
  G.board(state);
  state.deck = {x: 13, y: 5};
  G.interact(state);
  function seat(id) {
    keys.clear();
    expedition.clearRotation();
    pilot = id;
  }
  function prune() {
    for (const [id, c] of clients) {
      if (clock() - c.seen > 90000) {
        clients.delete(id);
        if (pilot === id) seat(clients.has(host) ? host : null);
      }
    }
  }
  function join(key) {
    prune();
    const captain = key === hostKey;
    if (!captain && key !== invite) throw fail(403, 'Open a current invitation link');
    if (!captain && [...clients.values()].filter(c => !c.captain).length >= 8)
      throw fail(409, 'All eight crew seats are occupied. Try again in 90 seconds.');
    const id = token(), label = crypto.randomBytes(3).toString('hex');
    clients.set(id, {captain, label, seen:clock(), avatar:expedition.passenger(), seq:-1, window:clock(), requests:0});
    if (captain) {
      clients.delete(host);
      host = id;
      seat(id);
    }
    return {id};
  }
  function exchange(id, b) {
    prune();
    const c = clients.get(id);
    if (!c) throw fail(401, 'Reconnect using your flight link');
    if (clock()-c.window >= 1000) { c.window=clock(); c.requests=0; }
    if (++c.requests>30) throw fail(429,'Slow down');
    if (!Number.isSafeInteger(b.seq) || b.seq <= c.seq) throw fail(409, 'Stale controls');
    if (!Array.isArray(b.actions) || b.actions.length > 16 || !Array.isArray(b.keys) || b.keys.length > 9)
      throw fail(400, 'Invalid controls');
    c.seq = b.seq;
    c.seen = clock();
    const scenic=b.scenic===true;
    const personal=b.walk===true || c.avatar.place!=='ship';
    c.avatar.keys=new Set(personal&&!scenic?b.keys.filter(k=>motion.has(k)):[]);
    c.avatar.at=clock();
    if (id === pilot) {
      expedition.rotate(personal||scenic?null:b.rotation,clock());
      keys = new Set(personal||scenic?[]:b.keys.filter(k => motion.has(k)));
      inputAt = clock();
      if (Number.isInteger(b.axis) && b.axis >= 3 && b.axis <= 7) axis = b.axis;
    }
    for (const a of scenic?[]:b.actions) {
      if (!a || typeof a !== 'object') continue;
      expedition.act(a,c,id===pilot,clients);
      if (a.op === 'seat' && c.captain) {
        const next = [...clients].find(([,v]) => v.label === a.target);
        if (next) seat(next[0]);
      } else if (a.op === 'observed') {
        if (a.profile && typeof a.profile === 'object')
          O.markObserved(state, a.id, a.profile, 'Scope '+c.label);
      } else if (id === pilot && c.avatar.place==='ship') {
        switch (a.op) {
          case 'board': G.board(state); break;
          case 'interact': G.interact(state); break;
          case 'leaveScreen': G.leaveScreen(state); break;
          case 'chooseCraft': G.chooseCraft(state, a.value); break;
          case 'landHome': G.landHome(state); break;
          case 'roll': if (a.value === 1 || a.value === -1) G.frameTurn(state.ship.frame,1,2,a.value*Math.PI/12); break;
          case 'mode': if (['plane','octonion'].includes(a.value)) state.turnMode=a.value; break;
          case 'cancel': state.route=null; state.ship.orbitSpeed=0; break;
          case 'route':
            if (Array.isArray(a.value) && a.value.length===8 && a.value.every(n=>Number.isFinite(n)&&Math.abs(n)<1e7))
              G.startRoute(state,a.value,a.align===true);
            break;
          case 'mark': O.mark(state,a.id,'Helm'); break;
          case 'unmark': O.unmark(state,a.id); break;
        }
      }
    }
    const {ship, person, deck, aboard, screen, tick, route, radar, turnMode} = state;
    const {place,x,y}=c.avatar;
    const people=[...clients.values()].filter(v=>v.avatar.place===place && clock()-v.seen<5000)
      .map(v=>({label:v.label,x:v.avatar.x,y:v.avatar.y}));
    return {label:c.label,avatar:{place,x,y},people,...expedition.status(),
      ...(b.catalog || (Number.isInteger(b.revision) && b.revision!==expedition.revision)?{ports:expedition.ports,revision:expedition.revision}:{}),world:{ship,person,deck,aboard,screen,tick,route,radar,turnMode,region:state.region}, pilot:id===pilot,
      ...(c.captain ? {invite, seats:[...clients.values()].map(v=>({label:v.label,host:v.captain,active:v===clients.get(pilot)}))} : {})};
  }
  function step() {
    if (clock()-inputAt > 500) keys.clear();
    expedition.step(keys,axis,clients,clock());
  }
  return {join,exchange,step};
}

function createServer(options) {
  const flight = createFlight(options);
  const template = fs.readFileSync(path.join(root,'game/PLAY.html'),'utf8');
  const html = template.replace('</head>','<link rel="stylesheet" href="/crew.css"><script src="/wonders.js"></script><script src="/octo-keys.js"></script><script src="/cinema.js"></script><script src="/deck.js"></script><script src="/scenic.js"></script><script src="/flight.js"></script></head>');
  let last = performance.now(), acc = 0;
  const timer = setInterval(()=>{
    const now = performance.now();
    acc += Math.min(.25,(now-last)/1000);
    last = now;
    while (acc >= G.DT) { flight.step(); acc -= G.DT; }
  }, 16);
  const server = http.createServer({requestTimeout:10000,headersTimeout:10000},async(req,res)=>{
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('X-Frame-Options','DENY');
    function reply(status,type,data) {res.writeHead(status,{'Content-Type':type});res.end(data);}
    try {
      if (req.method==='GET') {
        if (req.url==='/') return reply(200,'text/html; charset=utf-8',html);
        const assets=new Map([['/wonders.js','wonders.js'],['/octo-keys.js','octo-keys.js'],['/deck.js','deck.js'],['/scenic.js','scenic.js'],['/cinema.js','cinema.js'],['/crew.css','crew.css']]);
        if (assets.has(req.url)) return reply(200,req.url.endsWith('.css')?'text/css':'text/javascript',fs.readFileSync(path.join(__dirname,assets.get(req.url))));
        if (req.url==='/flight.js') return reply(200,'text/javascript',fs.readFileSync(path.join(__dirname,'client.js')));
        if (req.url==='/geometry-lab'||req.url==='/geometry-lab/') return reply(200,'text/html; charset=utf-8',fs.readFileSync(path.join(root,'game/hypercomplex-lab.html')));
        if (['/hypercomplex.js','/hypercomplex-ui.js','/geometry-lab/hypercomplex.js','/geometry-lab/hypercomplex-ui.js'].includes(req.url)) return reply(200,'text/javascript',fs.readFileSync(path.join(root,'game',path.basename(req.url))));
        const showcaseAssets=['split-showcase.html','split-pilot.js','split-showcase-data.js','split-showcase.js','split-showcase-ui.js','hypercomplex-lab.html'];
        const showcasePath=req.url.split('?')[0];
        if (showcasePath==='/split-showcase'||showcasePath==='/geometry-lab/split-showcase') return reply(200,'text/html; charset=utf-8',fs.readFileSync(path.join(root,'game/split-showcase.html')));
        if (showcaseAssets.some(name=>showcasePath==='/'+name||showcasePath==='/geometry-lab/'+name)) return reply(200,showcasePath.endsWith('.html')?'text/html; charset=utf-8':'text/javascript',fs.readFileSync(path.join(root,'game',path.basename(showcasePath))));
        if (req.url==='/fleet.js') return fleet(res);
      }
      if (req.method!=='POST' || !['/join','/flight'].includes(req.url)) throw fail(404,'Unknown endpoint');
      if (req.headers['content-type']!=='application/json') throw fail(415,'JSON required');
      if (req.headers.origin && new URL(req.headers.origin).host!==req.headers.host) throw fail(403,'Invalid origin');
      let data='';
      for await (const chunk of req) {
        if (Buffer.byteLength(data)+chunk.length>4096) throw fail(413,'Request too large');
        data+=chunk;
      }
      const b=JSON.parse(data);
      if (!b || typeof b!=='object') throw fail(400,'Invalid request');
      const result=req.url==='/join'?flight.join(b.key):flight.exchange(req.headers.authorization,b);
      reply(200,'application/json',JSON.stringify(result));
    } catch(e) {reply(e.status||400,'application/json',JSON.stringify({error:e.status?e.message:'Invalid request'}));}
  });
  server.on('close',()=>clearInterval(timer));
  return server;
}
if (require.main===module) {
  createServer({hostKey:process.env.OCTO_HOST_KEY}).listen(Number(process.env.PORT||8780),process.env.BIND||'127.0.0.1');
}
module.exports={createServer,createFlight};
