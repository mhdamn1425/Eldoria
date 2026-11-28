import kit from './trial-data.js';
import { TrialFoe } from './trials-enemies.js';
import { buildFloor, drawFixture, drawSpikes, roomTorches } from './trials-art.js';
import { inAttack } from './combat.js';
import { language } from './i18n.js';

export const say = (ms,en) => language()==='ms'?ms:en;
const local = value => value[language()];
const tile = p => p.tile_xy_proposed.map(n=>n*8);
const rect = p => p.rect_tile_xywh.map(n=>n*8);
const inside = (x,y,[a,b,w,h],pad=0) => x>=a-pad && x<=a+w+pad && y>=b-pad && y<=b+h+pad;
const flags = ['goblin_room_cleared','orc_room_cleared','gauntlet_room_cleared','warlord_defeated'];
const blocks = kit.return_journey.sequential_roadblocks;
const villageCenters = [[640,169],[640,319],[650,427]];
const villageSafe = [[640,99],[640,229],[640,363],[690,501]];
const altar = [628,524];
const ledger = (s,id) => {if (!s.one_time_event_ledger.includes(id)) s.one_time_event_ledger.push(id)};
function migrate(defaults,old) {
  if(Array.isArray(defaults)) return Array.isArray(old)?old.slice():defaults.slice();
  if(defaults && typeof defaults==='object') {
    return Object.fromEntries(Object.entries(defaults).map(([k,v])=>[k,migrate(v,old?.[k])]));
  }
  return old!=null && (defaults===null || typeof old===typeof defaults)?old:defaults;
}
export class Trials {
  constructor(player,api) {
    this.player=player;
    this.api=api;
    this.s=player.new_story=migrate(kit.initial,player.new_story);
    this.f=this.s.quest_flags;
    if(player.stage===6) this.f.dungeon_unlocked=true;
    this.reset();
  }
  reset() {this.foes=[];this.wave=null;this.clock=0;this.guard=0;this.delay=.4;this.lastTrap='';this.trapStates=[];}
  get index(){return kit.rooms.findIndex(r=>r.room_id===this.s.node_id)}
  get map(){return kit.rooms[this.index]}
  get room(){return kit.dungeon_rooms[this.index]}
  get invasion(){return this.s.world_state==='under_attack'}
  get active(){return this.index>=0 || this.invasion}
  get block(){return blocks.findIndex(b=>!this.f[b.clear_flag])}
  get heart(){return this.s.quest_items.heart_of_eldoria}
  get boss(){return this.foes.find(e=>e.id==='orc_warlord' && e.hp>0)}
  get label(){return this.room?local(this.room.name):say('Kampung dalam bahaya','Village Under Attack')}
  checkpoint(id){
    const defs=kit.definitions;
    const i=defs.findIndex(d=>d.checkpoint_id===id);
    if(i<0 || i<=defs.findIndex(d=>d.checkpoint_id===this.s.last_safe_checkpoint_id))return;
    this.s.last_safe_checkpoint_id=id;
    this.s.checkpoint={...defs[i]};
  }
  commit(){this.s.last_committed_revision++;this.api.commit()}
  story(n,modal=false){
    const scene=kit.story_scenes[n];
    if(this.s.cutscene_seen_ids.includes(scene.scene_id))return;
    this.s.cutscene_seen_ids.push(scene.scene_id);
    this.api.story(local(scene.dialogue),modal,this.label);
  }
  blocked(x,y){
    if(!this.map)return false;
    const [w,h]=this.map.size_tiles;
    return x<16 || y<16 || x>w*8-16 || y>h*8-16 || (this.map.obstacles||[]).some(o=>inside(x,y,rect(o),3));
  }
  safe([x,y],avoid=[]){
    for(let r=0;r<=180;r+=6)for(let i=0;i<(r?16:1);i++){
      const a=i*Math.PI/8,px=Math.round(x+r*Math.cos(a)),py=Math.round(y+r*Math.sin(a));
      if(!this.api.blocked(px,py) && avoid.every(e=>Math.hypot(e.x-px,e.y-py)>26))return [px,py];
    }
    return [Math.round(x),Math.round(y)];
  }
  place(node,pos){
    this.s.node_id=node;
    this.player.scene=this.map?'dungeon':'village';
    this.reset();
    const start=pos || (this.map?tile(this.map.entry):villageSafe[0]);
    [this.player.x,this.player.y]=this.safe(start);
    this.api.arrive();
  }
  recover(death=false){
    if(!this.active)return;
    const cp=kit.definitions.find(d=>d.checkpoint_id===this.s.last_safe_checkpoint_id);
    const node=cp?.scene_node_id??this.s.node_id;
    if(death || this.player.hp<=0) this.player.hp=cp?.hp_on_retry.mode==='preserve_or_minimum_fraction'?Math.max(50,this.player.hp):100;
    this.place(node,this.invasion?villageSafe[this.block<0?3:this.block]:null);
    if(this.index===3 && !this.f.warlord_defeated)this.checkpoint('checkpoint_before_warlord');
    this.commit();
  }
  routes(){return kit.transitions.filter(t=>t.from_node_id===this.s.node_id)}
  allowed(tr){return tr && tr.requires_flags.every(k=>this.f[k])}
  travel(tr){
    if(!this.allowed(tr))return;
    if(tr.to_node_id==='village_under_attack'){
      this.s.world_state='under_attack';this.f.village_state_under_attack=true;ledger(this.s,'story:village_under_attack');
    }
    if(tr.to_node_id==='village_restored'){
      if(!this.heart.currently_carried || this.f.crystal_restored)return;
      this.s.world_state='restored';this.f.crystal_restored=true;this.heart.currently_carried=false;this.heart.placed_on_altar=true;
      ledger(this.s,'story:eldoria_restored');
    }
    this.place(tr.to_node_id,tr.to_node_id==='village_restored'?villageSafe[3]:null);
    this.checkpoint(tr.checkpoint_to_commit);
    this.guard=.6;
    this.api.sound('door');
    if(this.map)this.story([1,5,8,15][this.index],true);
    if(this.invasion)this.story(23,true);
    if(this.s.world_state==='restored'){
      this.api.fx(...altar);
      const scene=kit.story_scenes[27];
      const firstRestore=!this.s.cutscene_seen_ids.includes(scene.scene_id);
      if(firstRestore)this.s.cutscene_seen_ids.push(scene.scene_id);
      if(firstRestore && this.api.restore){
        this.api.restore(altar,local(scene.dialogue));
      } else {
        this.api.sound('victory');
        this.story(27,true);
      }
    }
    this.commit();
  }
  get objects(){
    if(this.map){
      return [{kind:'entry',p:tile(this.map.entry)}, {kind:'exit',p:tile(this.map.exit)},...(this.map.interactables||[]).map(o=>({kind:o.kind,p:tile(o),id:o.id}))];
    }
    if(this.invasion || this.f.crystal_restored)return [{kind:'altar',p:altar}];
    if(this.player.stage===6 && this.player.scene==='village')return [{kind:'gate',p:[640,65]}];
    return [];
  }
  near(){return this.objects.find(o=>Math.hypot(this.player.x-o.p[0],this.player.y-o.p[1])<(o.kind==='gate'?64:32))}
  guideTarget(){
    if(this.map){
      if(this.index===3 && !this.f.warlord_defeated){
        if(!this.sealsDone()){
          const seal=this.objects.find(o=>o.kind==='seal' && !this.isOn(o));
          if(seal)return seal.p;
        }
        if(this.boss && this.boss.hp>0)return [this.boss.x,this.boss.y];
      }
      if(this.index===3 && !this.f.heart_of_eldoria_collected){
        const heart=this.objects.find(o=>o.kind==='quest_item');
        if(heart)return heart.p;
      }
      if(this.index===2 && this.s.encounters.gauntlet_wave_2.cleared){
        const sw=this.objects.find(o=>o.kind==='switch' && !this.isOn(o));
        if(sw)return sw.p;
      }
      if(this.s.rooms[this.room.room_id].cleared)return tile(this.map.exit);
      const foe=this.foes.find(e=>e.hp>0);
      if(foe)return [foe.x,foe.y];
      return tile(this.map.exit);
    }
    if(this.invasion){
      if(this.block===-1)return altar;
      const foe=this.foes.find(e=>e.hp>0);
      return foe?[foe.x,foe.y]:villageCenters[this.block];
    }
    return null;
  }
  isOn(o){
    switch(o.kind){
      case 'entry':return this.canBack();
      case 'exit':return this.allowed(this.routes().find(t=>!t.transition_id.includes('back')));
      case 'switch':return this.s.gauntlet_switches[o.id+'_activated'];
      case 'seal':return this.f[o.id+'_disabled'];
      case 'quest_item':return this.f.warlord_defeated;
      case 'altar':return this.f.crystal_restored;
      default:return true;
    }
  }
  canBack(){return this.index===3?!this.boss && (!this.sealsDone()||this.f.warlord_defeated):this.s.rooms[this.room.room_id].cleared}
  sealsDone(){return this.room.special_mechanics.seals.every(k=>this.f[k.saved_flag])}
  prompt(o=this.near()){
    if(!o)return '';
    const labels={gate:say('Masuk ke kurungan','Enter dungeon'),entry:say('Kembali','Go back'),exit:say('Buka pintu','Open door'),switch:say('Aktifkan suis','Activate switch'),seal:say('Pecahkan meterai','Break seal'),quest_item:say('Ambil Kristal Eldoria','Collect the Heart'),altar:say('Pulihkan Kristal Eldoria','Restore the Heart')};
    if(o.kind==='altar'&&this.f.crystal_restored || o.kind==='quest_item'&&this.heart.ever_collected || ['switch','seal'].includes(o.kind)&&this.isOn(o))return '';
    return labels[o.kind];
  }
  interact(){
    const o=this.near();if(!o)return this.active;
    if(!this.prompt(o))return this.active;
    if(this.guard>0)return true;
    const lock=()=>this.api.story(say('Masih terkunci. Selesaikan objektif dahulu.','Still locked. Complete the current objective first.'));
    if(['entry','exit','altar','gate'].includes(o.kind)){
      const tr=this.routes().find(t=>t.transition_id.includes('back')===(o.kind==='entry'));
      if(!this.allowed(tr) || o.kind==='entry'&&!this.canBack())lock();else this.travel(tr);
    }else if(o.kind==='switch' || o.kind==='seal'){
      if(o.kind==='switch'&&!this.s.encounters.gauntlet_wave_1.cleared){lock();return true}
      const num=Number(o.id.slice(-1));
      if(o.kind==='switch')this.s.gauntlet_switches[o.id+'_activated']=true;
      else this.f[o.id+'_disabled']=true;
      ledger(this.s,o.kind+':'+o.id);this.story((o.kind==='switch'?10:15)+num);
      this.api.fx(...o.p);this.api.sound('crystal');this.guard=.3;this.commit();
    }else if(o.kind==='quest_item'){
      if(!this.f.warlord_defeated){lock();return true}
      this.heart.ever_collected=this.heart.currently_carried=this.f.heart_of_eldoria_collected=true;
      ledger(this.s,'quest_item:heart_of_eldoria:pickup');this.api.fx(...o.p);this.api.sound('crystal');this.story(22,true);this.commit();
    }
    return true;
  }
  objective(){
    const quest=n=>local(kit.quests[n].title);
    if(this.map){
      if(this.index===3 && !this.f.warlord_defeated){
        if(!this.sealsDone())return quest(4)+' · '+this.room.special_mechanics.seals.filter(k=>this.f[k.saved_flag]).length+'/3';
        return quest(5);
      }
      if(this.index===3 && !this.f.heart_of_eldoria_collected)return quest(6);
      if(this.s.rooms[this.room.room_id].cleared)return say('Pergi ke pintu utara','Reach the north door');
      if(this.index===2 && this.s.encounters.gauntlet_wave_2.cleared)return say('Aktifkan suis','Activate switches')+' · '+Object.values(this.s.gauntlet_switches).filter(Boolean).length+'/3';
      return this.label+' · '+say('Gelombang','Wave')+' '+Math.min(this.room.mandatory_encounters.length,1+this.room.mandatory_encounters.filter(w=>this.s.encounters[w.wave_id].cleared).length)+'/'+this.room.mandatory_encounters.length;
    }
    if(this.invasion)return this.block===-1?quest(8):quest(7)+' · '+(this.block+1)+'/3';
    return this.f.crystal_restored?say('Kampung telah dipulihkan','Eldoria restored'):quest(0);
  }
  add(id,p){
    const [x,y]=this.safe(p,[this.player,...this.foes.filter(e=>e.hp)]);
    this.foes.push(new TrialFoe(id,kit.enemies[id],x,y,this.foes.length));
  }
  spawn(w){
    this.wave=w;let count=0;
    for(const g of w.spawn_groups)for(let j=0;j<g.count;j++){
      const zone=this.map?.spawn_zones[g.spawn_zone];
      const center=villageCenters[this.block];
      const p=zone?tile(zone[j%zone.length]):[center[0]+(count-1)*29,center[1]+(count%2)*12];
      this.add(g.enemy_id,p);count++;
    }
    if(this.index===3)this.story(19,true);
    else if(this.index===0)this.story(w===this.room.mandatory_encounters[0]?2:3);
    else if(this.index===1)this.story(6);
    else if(this.index===2 && w===this.room.mandatory_encounters[1])this.story(9);
    else if(this.invasion)this.story(24+this.block);
    this.commit();
  }
  completeRoom(){
    const r=this.s.rooms[this.room.room_id];if(r.cleared)return;
    r.cleared=true;this.f[flags[this.index]]=true;
    if(!r.reward_claimed){
      const reward=this.room.one_time_reward;
      this.player.gold+=reward.gold;for(const item of reward.items)this.player.potions+=item.quantity;
      r.reward_claimed=true;ledger(this.s,'room_clear:'+this.room.room_id);
    }
    if(this.index<3){
      this.checkpoint(this.room.checkpoint.id);
      this.api.milestone?.(this.label);
    }
    else {this.s.boss.defeated=true;ledger(this.s,'boss:warlord:defeated');}
    this.api.sound('victory');this.story([4,7,14,21][this.index],true);this.commit();
  }
  nextWave(){
    if(this.invasion)return blocks[this.block];
    if(this.index===3 && !this.sealsDone())return;
    return this.room.mandatory_encounters.find(w=>!this.s.encounters[w.wave_id].cleared);
  }
  finishWave(){
    const w=this.wave;
    this.s.encounters[w.wave_id??w.encounter_id].cleared=true;
    if(this.invasion){
      this.f[w.clear_flag]=true;this.checkpoint(w.checkpoint_id);ledger(this.s,'blockade_clear:'+w.encounter_id);this.api.sound('sideComplete');
    }
    if(w.wave_id==="gauntlet_wave_1")this.story(10);
    this.wave=null;this.delay=.8;this.commit();
  }
  trapPhase(i){
    const t=this.room.special_mechanics.traps;
    const age=(this.clock+i*.7)%(t.warning_seconds+t.active_seconds+t.repeat_cooldown_seconds);
    return age<t.warning_seconds?'warn':age<t.warning_seconds+t.active_seconds?'active':'off';
  }
  barrier(){return this.invasion && this.block>=0?villageCenters[this.block][1]+54:Infinity}
  step(dt){
    this.guard=Math.max(0,this.guard-dt);
    if(!this.active)return;
    this.clock+=dt;this.delay-=dt;
    this.foes=this.foes.filter(e=>e.hp>0 || e.deadAge<.85);
    if(this.wave && (this.index===3?!this.boss:!this.foes.some(e=>e.hp>0))){
      if(this.index===3)this.foes=this.foes.filter(e=>e.id==='orc_warlord');
      this.finishWave();
    }
    if(!this.wave && this.delay<=0){
      const w=this.nextWave();
      if(w)this.spawn(w);
      else if(this.map && (this.index!==3||this.sealsDone()) && (this.index!==2||Object.values(this.s.gauntlet_switches).every(Boolean)))this.completeRoom();
    }
    if(this.api.paused())return;
    for(const e of [...this.foes]){
      e.step(dt,this.player,{move:this.api.move,damage:this.api.damage,enemies:this.foes,
        canAttack:!this.foes.some(f=>f!==e && f.hp>0 && f.attacking),
        phase:()=>{this.s.boss.phase_last_entered=2;this.story(20);this.api.sound('heavy');this.commit()},
        sound:this.api.sound,summon:()=>{if(!this.foes.some(f=>f.hp>0&&f.id==='goblin_scout'))this.add('goblin_scout',tile(this.map.spawn_zones.vault_summon_left[0]))}});
      if(this.api.paused())return;
    }
    if(this.index===2 && !this.f.gauntlet_room_cleared){
      this.map.traps.forEach((trap,i)=>{
        const phase=this.trapPhase(i),r=rect(trap),tag=i+':'+Math.floor((this.clock+i*.7)/3.85);
        if(this.trapStates[i]!==phase && inside(this.player.x,this.player.y,r,28)){
          if(phase==='warn')this.api.sound('unavailable');
          if(phase==='active')this.api.sound('heavy');
        }
        this.trapStates[i]=phase;
        if(phase==='active'&&this.lastTrap!==tag&&inside(this.player.x,this.player.y,r)){
          this.lastTrap=tag;this.api.damage(this.room.special_mechanics.traps.damage,0,0);
        }
      });
    }
  }
  hit(swing){
    let hit=false;
    for(const e of this.foes)if(e.hp && inAttack(this.player.x,this.player.y,e.x,e.y,swing,e.radius) && e.hit(swing,this.api.move)){
      this.api.hit(e.x,e.y,swing.data.damage);
      if(!e.hp) this.api.kill?.(e);
      hit=true;
    }
    const o=this.near();
    if(o?.kind==='seal'&&!this.isOn(o)&&inAttack(this.player.x,this.player.y,...o.p,swing,4))this.interact();
    return hit;
  }
  victoryStats(){
    const flagsMap=this.f||{};
    const mainDone=kit.quests.filter(q=>q.required_flags.every(k=>Boolean(flagsMap[k]))).length;
    const sideDone=(this.player.gardenQuest==='completed'?1:0)+(this.player.fishingQuest==='completed'?1:0);
    const totalQuests=kit.quests.length+2;
    const encounterKills={};
    for(const room of kit.dungeon_rooms){
      for(const w of room.mandatory_encounters||[]){
        encounterKills[w.wave_id]=(w.spawn_groups||[]).reduce((sum,g)=>sum+(g.count||0),0);
      }
    }
    for(const b of kit.return_journey.sequential_roadblocks||[]){
      encounterKills[b.encounter_id]=(b.spawn_groups||[]).reduce((sum,g)=>sum+(g.count||0),0);
    }
    let clearedFloor=0;
    for(const [id,count] of Object.entries(encounterKills)){
      if(this.s.encounters?.[id]?.cleared) clearedFloor+=count;
    }
    const enemies=Math.max(this.player.enemiesDefeated||0, clearedFloor);
    return {
      questsDone: mainDone+sideDone,
      questsTotal: totalQuests,
      mainDone,
      sideDone,
      enemiesDefeated: enemies,
      playTime: Math.max(0, Math.round(this.player.playTime||0)),
      gold: this.player.gold||0,
    };
  }
  ground(){return buildFloor(this.index,this.map)}
  paint(ctx,objects,time,eco=false){
    if(this.map?.traps)for(const [i,tr] of this.map.traps.entries())drawSpikes(ctx,rect(tr),this.f.gauntlet_room_cleared?'off':this.trapPhase(i),time);
    if(this.invasion){
      const y=this.barrier();
      ctx.fillStyle='#531b3930';ctx.fillRect(0,0,1280,1024);
      if(Number.isFinite(y))for(let x=510;x<772;x+=8){ctx.fillStyle=x%16===6?'#bf634c':'#5f3939';ctx.fillRect(x,y,6,3);}
    }
    for(const o of this.objects){
      if(o.kind==='gate'||o.kind==='quest_item'&&this.heart.ever_collected)continue;
      objects.push({y:o.p[1],draw:()=>drawFixture(ctx,o.kind,...o.p,this.isOn(o),time)});
    }
    for(const e of this.foes)objects.push({y:e.y,draw:()=>e.draw(ctx,this.api.draw,time)});
    // Live flickering dungeon torches & atmospheric motes
    if(this.map){
      const vault=this.index===3;
      const torches=roomTorches(this.index,this.map);
      for(let i=0;i<torches.length;i++){
        const [tx,ty]=torches[i];
        const flicker=Math.sin(time*11+i*2.3)*0.5+Math.sin(time*19+i)*0.5;
        if(!eco){
          const r=26+flicker*4;
          const g=ctx.createRadialGradient(tx,ty,1,tx,ty,r);
          g.addColorStop(0,vault?'rgba(122,232,246,0.22)':'rgba(255,190,102,0.22)');
          g.addColorStop(1,'rgba(0,0,0,0)');
          ctx.fillStyle=g;ctx.fillRect(tx-r,ty-r,r*2,r*2);
        }
        const sp=(time*0.9+i*0.31)%1;
        ctx.fillStyle=vault?(sp<0.5?'#d9ffff':'#67d9f2'):(sp<0.5?'#ffe99e':'#f08d42');
        ctx.fillRect(Math.round(tx+Math.sin(time*6+i)*2),Math.round(ty-2-sp*10),1,1);
      }
      const [rw,rh]=this.map.size_tiles.map(n=>n*8);
      const count=eco?10:22;
      const moteColor=vault?'#8ef2ff':this.index===2?'#9fd6c8':this.index===1?'#ffb673':'#c8d8a2';
      for(let i=0;i<count;i++){
        const u=(time*(0.06+(i%4)*0.02)+i*0.23)%1;
        const mx=Math.round(24+((i*97)%Math.max(1,rw-48))+Math.sin(time*0.9+i)*6);
        const my=Math.round(24+((1-u)*(rh-48)));
        ctx.fillStyle=i%3===0?'#fff5d6':moteColor;
        ctx.fillRect(mx,my,1,1);
      }
      if(this.boss && this.boss.phaseNumber===2){
        const bx=Math.round(this.boss.x),by=Math.round(this.boss.y-14);
        for(let i=0;i<(eco?4:8);i++){
          const a=time*3.2+i*(Math.PI/4);
          ctx.fillStyle=i%2?'#ff7b52':'#ffe084';
          ctx.fillRect(Math.round(bx+Math.cos(a)*16),Math.round(by+Math.sin(a)*9),2,2);
        }
      }
    }
  }
}
