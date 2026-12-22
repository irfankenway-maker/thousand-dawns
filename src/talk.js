// What people say. Subtitles only: one line at a time, near the bottom of the screen. Nobody repeats himself until his lines run out.
// Each bank: me = Hayato; inv = the invaders; ron = the masterless swords they hired; then lines for one kind of fighter, one general, one duel.
import { set } from './save.js';
const B = {
  me: {
    place: {
      shore: ['Same tide. Same ships.', 'The sand remembers every one of us.', 'They landed here first. They end here too.', 'I counted the sails once. I stopped.'],
      lilies: ['Red flowers. They will not show the blood.', 'My mother said never to pick these.', 'Walk softly. This field is a grave.'],
      plain: ['Grass this high hides a hundred men.', 'Good. Room to swing.', 'The wind is behind me today.'],
      paddies: ['Someone planted this rice. I mean to let them harvest it.', 'Watch the water. It shows who is behind you.', 'Mud on both sides. Nowhere to run. Good.'],
      bamboo: ['Too quiet. Bamboo is never quiet.', 'Come out. I can hear you breathing.', 'I trained on a road like this one.'],
      temple: ['No blood on the steps. I will try.', 'The monks are gone. I will ring the bell for them.', 'Even here.'],
      village: ['Too late for the roofs.', 'There were children in this village.', 'I smell pine smoke. And worse.', 'Whoever lit this is still here.'],
      any: ['Again.', 'One more field.', 'Stay behind me, crane.', 'Let us begin.', 'My hands know the way.', 'I have died on better ground than this.', 'The sun is not even up.', 'Breathe in. Draw. Breathe out.'] },
    start: ['You came a long way to die.', 'Turn your ships around.', 'I will say it once. Leave.', 'Who is first?', 'All of you, then.', 'You should have stayed on the water.', 'I know how this ends. You do not.', 'Two at a time. Try to keep up.'],
    more: ['More of them.', 'Good. I was not finished.', 'Keep coming.', 'How many mothers did you leave weeping?', 'Line up.'],
    kill: ['Next.', 'Stay down.', 'Go home that way.', 'You were warned.', 'One less.', 'That was for the village.', 'Quick enough for you?', 'Sleep.', 'Your turn.', 'Tell the dead I am late.', 'Nobody will sing about you.', 'You held it wrong.'],
    sever: ['You will not need that.', 'Leave it. It is not yours any more.', 'Steel through bone. It never gets quieter.', 'Look away if you must.', 'The rest of you, watch.'],
    streak: ['Is that all?', 'You are breathing hard. I am not.', 'Who taught you? Ask for your silver back.', 'I have done this a thousand mornings.'],
    parry: ['Slow.', 'I saw that yesterday.', 'Too early.', 'You showed me your shoulder.', 'Again. Better this time.'],
    broken: ['Open.', 'Your guard is a story you tell yourself.', 'There you are.', 'Now.'],
    low: ['Not yet.', 'I have bled more than this.', 'Stand up. Stand up.', 'One breath. That is enough.', 'Still here.'],
    heal: ['Breathe.', 'It closes. It always closes.', 'Again, then.'],
    power: ['Dawn.', 'Move, or do not.', 'Stand in a line.'],
    dread: ['Look at me.', 'Now you see it.', 'Run. I like it better when you run.', 'I am what the tide left behind.'],
    last: ['You are alone now.', 'Only you. Pick up your sword.', 'Everyone you came with is dead.', 'Do you want to live? Then why are you still holding that?'],
    clear: ['It is quiet.', 'Rest now. All of you.', 'The gulls will come.', 'Wipe the blade. Walk on.', 'I do not even know their names.', 'One field. Not a war.', 'Not a cloud. What a waste of a morning.'],
    dead: ['Not… here…', 'Again… then…', 'So it was you… this time.', 'The sky is so clear…'],
    revive: ['No. Not yet.', 'I did not say you could.'],
  },
  inv: {
    start: ['There! One man!', 'One samurai? They send one?', 'The Khan pays in gold for that sword!', 'Take his head to the ships!', 'Spread out! Do not let him pick!', 'That is him. The one who does not stay dead.', 'Form up! Shields forward!', 'He bleeds like anyone. Go!'],
    more: ['Second rank, in!', 'He is tired! Now!', 'For the Khan!', 'Step over them! Keep going!', 'Drums! Louder!', 'Push him to the water!'],
    idle: ['Come closer, little lord.', 'You first.', 'No, you go first!', 'Watch his feet, not the blade.', 'He is only one man. Only one.', 'My brother died on that sword.', 'I walked across half the world for this.', 'Your walls are already burning.', 'Look at him. He is not even angry.', 'We ate your horses this morning.', 'Kneel and it is quick.', 'Circle him. Slowly.', 'I was promised farmers.', 'Someone get behind him!'],
    attack: ['Die!', 'Now!', 'Take this!', 'For the Khan!', 'Hah!', 'Got you!'],
    hit: ['Aagh!', 'I am cut!', 'My side…', 'He is fast!', 'That is nothing!'],
    broken: ['My arms…', 'I cannot hold it!', 'Wait! Wait!', 'He broke right through!'],
    sever: ['His arm! He took his arm!', 'Heaven and earth…', 'What are you?', 'Do not look at it! Look at him!', 'I did not sail for this!'],
    fear: ['He is not a man.', 'Back! Get back!', 'He cut them down like barley.', 'Where is the captain?', 'Why is he still standing?', 'I want to go home.'],
    dread: ['No. No, no, no.', 'The dead one! It is the dead one!', 'Stay away from me!', 'My legs will not move!', 'Mother…', 'Please. Please.', 'It has no face!'],
    last: ['Please. I have a daughter.', 'All of them? You killed all of them?', 'I will tell them you died! I swear it!', 'Then we go together, samurai!', 'I am not afraid of you! I am not!', 'Take my horse. Take anything.'],
    won: ['He is down! He is down!', 'It is done. Burn it.', 'Hah! He bled after all.', 'Bring me that sword.'],
  },
  ron: {
    start: ['Nothing personal. Winter is long.', 'Kuga’s son. I knew your father.', 'You still serve? Serve whom?', 'They pay. Your lord never did.', 'Shame. You have a good stance.', 'Put the sword down. We can both eat tonight.'],
    more: ['Our turn.', 'Let the foreigners tire him. Now we cut.', 'I will take the left side.'],
    idle: ['Whose school is that?', 'I had a house once. And a name.', 'Honour does not fill a bowl.', 'You drop your elbow. I saw it.', 'Do not make me like you.', 'My master is dead. Yours too, I think.', 'I will bury you properly. That much I can do.', 'Show me the one your teacher forbade.', 'Snow, hunger, silver. That is the whole story.', 'You are younger than I thought.'],
    attack: ['Too slow!', 'Here!', 'Forgive me!', 'Watch closely!', 'Hold still!'],
    hit: ['Good cut.', 'Tch.', 'Clean…', 'Not deep enough.'],
    broken: ['My wrists…', 'So that is the real thing.', 'Damn you.', 'I felt that in my teeth.'],
    sever: ['Clean through the bone.', 'That was no school I know.', 'He trained with us for ten years…', 'Leave him! He is gone!'],
    fear: ['This is not worth the silver.', 'He fights like he has seen it before.', 'What did they do to you, boy?'],
    dread: ['That is no man. I know a ghost when I see one.', 'My hand… it will not close.', 'I should have starved.', 'Kuga… is that still you?'],
    last: ['One cut each, then. As it should be.', 'Tell no one I took their silver.', 'I always knew it would be a morning like this.', 'If I win I will hate it.'],
    won: ['He was better than all of us.', 'Close his eyes, somebody.', 'Keep your silver. I am going home.'],
  },
  kind: {
    shield: ['You cannot cut what you cannot reach!', 'Behind me! Everyone behind me!', 'This shield stopped cannon stone!', 'Hit it again. Please.'],
    spear: ['Stay on the end of it!', 'You will never get close enough.', 'Come. Walk onto the point.'],
    brute: ['I will wear your teeth.', 'Little man. Little sword.', 'I will fold you in half!', 'Hold still! I only need one!', 'You are heavier than you look. Good.'],
    archer: ['Hold him there! I have the shot!', 'Move, you fools, move!', 'One breath. Loose.', 'He has to stand still sometime.'],
    bomber: ['Fire in the hole!', 'Let us see you parry this!', 'Everything burns, samurai!', 'Stand together, it lands better!'],
    twin: ['Two blades. You have one. Think about it.', 'Left or right? Guess.', 'Nobody has seen the second one coming.'],
    lancer: ['Mind the reach, friend.', 'The long blade is patient.'],
    breaker: ['I cut a horse with this once.', 'Your sword will break before mine does.', 'One swing is all I ever practised.'],
    hunter: ['I shot deer in these hills. You are louder.', 'Do not run. It ruins the meat.', 'The wind just dropped. Bad luck.'],
  },
  who: {
    Toghan: { reply: ['Then start with me.'], mid: ['I broke stone gates with this arm!', 'Stand still, insect!', 'Drums! Let him hear his own burial!', 'You hit like rain!', 'I have eaten bigger men than you!'], me: ['You swing at where I was.', 'Louder. You will not hear me coming.', 'The bigger the tree.'], phase: ['ENOUGH! I will grind you into this beach!'], end: ['The drum… it stopped…'], after: ['The walls are still standing. You are not.'] },
    Kagen: { reply: ['And what did you promise them?'], mid: ['Your form is beautiful. It will not help.', 'I taught boys like you. I buried them too.', 'Silver is honest, Kuga. It never asks you to die.', 'There. That is the cut that killed your father’s men.', 'You could have been free, like me.'], me: ['You were samurai once.', 'You fight like a man who wants to lose.', 'Count your silver. I will wait.'], phase: ['Fine. No more teaching.'], end: ['Good… you did not hesitate…'], after: ['I would have followed you once.'] },
    Saran: { reply: ['Come down here and say it.'], mid: ['Too slow! The falcon has already turned!', 'I like you. It is a pity.', 'My arrows never miss twice.', 'Dance, samurai!', 'You blinked.'], me: ['Birds get tired.', 'You talk a great deal for someone bleeding.', 'I only need you to land once.'], phase: ['Now I stop playing!'], end: ['So this… is the ground…'], after: ['Fly home.'] },
    Nayan: { reply: ['One morning is all I ever have.'], mid: ['I command the sea itself!', 'I have drowned kingdoms before breakfast!', 'How many times have you stood here? I can see it in your eyes.', 'Lightning, to me!', 'Kill me and four thousand captains take my place!'], me: ['Listen. The wind is turning.', 'You brought ships. I brought every morning I ever lost.', 'I have killed you before. You never remember.', 'Your sea is behind you. Look at it.'], phase: ['Then drown with me! ALL OF YOU, DROWN!'], end: ['The wind… whose wind is that…'], after: ['Ours.'] },
    'Old Jinbei': { reply: ['Drink first, old man. It may be your last.'], mid: ['Hah! My knee saw that before I did.', 'You are thinking, boy. Stop that.', 'I left my cup somewhere…'], me: ['You are not drunk at all.'], end: ['Pour… one for me…'], after: ['I will leave a cup by the road.'] },
    'Red Omine': { reply: ['It would only disappoint us both.'], mid: ['Look at the mask! Everyone looks at the mask!', 'Bigger! Swing bigger!', 'I was ugly before I wore it!'], me: ['A mask cannot bleed. You can.'], end: ['Leave it… on me…'], after: ['The mask stays with you.'] },
    'The Silent Priest': { reply: ['Say your prayer, then.'], mid: ['One.', 'Two.', 'Five.', 'Eight.'], me: ['What happens at nine?'], end: ['…Nine.'], after: ['Now I know.'] },
    Shiranui: { reply: ['Tomorrow smells of smoke.'], mid: ['The lantern shows me where you will be.', 'You have stood here before. So have I.', 'Water does not hurry.'], me: ['Then you know how this goes.'], end: ['The light… keep it lit…'], after: ['I will carry it a while.'] },
    Baatar: { reply: ['The farmers are why I am here.'], mid: ['Twice I wore the belt! Twice!', 'My grandmother hits harder!', 'Yes! This! This is a fight!'], me: ['Third time, then.'], end: ['Good… good fight…'], after: ['You were worth ten of them.'] },
    Kurobei: { reply: ['I saw you at the first.'], mid: ['Spare a coin, sir?', 'Boo.', 'You looked at the hat. They all look at the hat.'], me: ['Beggars do not have wrists like that.'], end: ['Nobody… will notice…'], after: ['I noticed.'] },
  },
  // short talks: who speaks first, then the answer
  duo: { inv: [['Is that all your island has?', 'It is all it needs.'], ['Name yourself, samurai!', 'You will not live to use it.'], ['We are thousands!', 'Then I will be here all morning.'], ['Surrender and serve the Khan!', 'I have a lord. He is under that hill.'], ['Look behind you. Your friends are dead.', 'I know. I buried them. Many times.'], ['Why do you smile?', 'You stepped where he stepped yesterday.'], ['Your gods have left you!', 'They left the wind.']],
    ron: [['We are the same, you and I.', 'No. You were paid.'], ['Walk away, Kuga. Nobody would know.', 'I would.'], ['They have already won.', 'Then why are you sweating?'], ['Your father would weep to see this.', 'He would ask why you stand on that side.'], ['How much to let us pass?', 'Everything you have left.']] },
};
export const count = () => { let n = 0; const w = (o) => (typeof o === 'string' ? n++ : Object.values(o).forEach(w)); w(B); return n; };
const bag = new Map(), pick = (L) => { if (!L?.length) return null; let b = bag.get(L); if (!b?.length) { b = L.map((_, i) => i); for (let i = b.length; i > 1;) { const j = Math.random() * i-- | 0; [b[i], b[j]] = [b[j], b[i]]; } bag.set(L, b); } return L[b.pop()]; };
const RON = ['ronin', 'lancer', 'breaker', 'hunter'], side = (f) => (RON.includes(f.kind) ? 'ron' : 'inv'), named = (f) => (f.boss || f.duel ? B.who[f.name] : null), chance = (k) => Math.random() < k;
export class Talk {
  constructor(box, F, playing) { this.box = box; this.F = F; this.playing = playing; this.q = []; this.now = null; this.t = 0; this.quiet = 0; this.streak = 0; this.sT = 0; this.cool = {}; }
  // rank: 3 story, 2 answers something big, 1 reaction, 0 chatter
  say(who, text, rank = 1, wait = 0, f = null) { if (!text || !set.subs || !this.playing()) return false; const n = this.now; if (rank < 2 && (n || this.quiet > 0 || this.q.length)) return false; if (n && rank > n.rank && !wait) this.end(); this.q = this.q.filter((e) => e.rank >= rank || e.rank === 3); if (this.q.length > 3) return false; this.q.push({ who, text, rank, wait, f }); return true; }
  me(k, rank = 1, wait = 0) { return this.say('Hayato', pick(Array.isArray(k) ? k : B.me[k]), rank, wait); }
  foe(f, k, rank = 1, wait = 0) { if (!f || f.gone) return false; const N = named(f), t = N ? pick(k === 'idle' || k === 'attack' ? N.mid : N[k]) : k === 'idle' && B.kind[f.kind] && chance(.45) ? pick(B.kind[f.kind]) : pick(B[side(f)][k]); return this.say(f.name, t, rank, wait, f); }
  every(k, s) { if (this.F.time - (this.cool[k] ?? -99) < s) return false; this.cool[k] = this.F.time; return true; }
  near(max = 11, not) { const p = this.F.hero, L = this.F.foes.filter((f) => !f.dead && f !== not && p.dist(f) < max); return L[Math.random() * L.length | 0]; }
  clear() { this.q = []; this.end(); this.quiet = 0; this.streak = 0; this.cool = {}; this.won = 0; }
  end() { this.now = null; this.box.className = ''; }
  arrive(place) { this.clear(); this.me(chance(.7) ? B.me.place[place] ?? B.me.place.any : B.me.place.any, 3, .8); }
  wave(first) { const f = this.near(60); if (!f) return; if (first && chance(.45)) { const d = pick(B.duo[side(f)]); this.say(f.name, d[0], 3, .5, f); this.say('Hayato', d[1], 3); } else if (this.foe(f, first ? 'start' : 'more', 3, .4) && chance(first ? .6 : .35)) this.me(first ? 'start' : 'more', 3); }
  meet(f, line) { this.clear(); const N = B.who[f.name]; if (N) this.me(N.reply, 3, 3.1); }
  hear(n, d) { const F = this.F, p = F.hero, f = d?.f ?? (d?.kind ? d : null);
    if (n === 'kill') { this.streak++; this.sT = 3.5; const N = named(d.f); if (N) { this.foe(d.f, 'end', 3, .5); this.me(N.after, 3, .8); } else if (d.last) this.me('clear', 3, 1.4); else { const L = F.foes.filter((g) => !g.dead); if (L.length === 1 && !F.more && !L[0].boss && !L[0].duel && chance(.75)) { if (chance(.6)) this.foe(L[0], 'last', 2, .5); else this.me('last', 2, .5); } else if (this.streak >= 3 && this.every('streak', 14)) { if (chance(.5)) this.me('streak', 1); else this.foe(this.near(12, d.f), 'fear', 1); } else if (this.every('kill', 7) && chance(.55)) this.me('kill', 1); } }
    else if (n === 'sever') { if (this.every('sever', 9)) { if (chance(.6)) this.foe(this.near(12, d), 'sever', 1); else this.me('sever', 1); } }
    else if (n === 'broken') { if (!d.dead && this.every('broken', 10)) { if (named(d) || chance(.45)) this.me('broken', 1); else this.foe(d, 'broken', 1); } }
    else if (n === 'perfect') { if (this.every('parry', 12) && chance(.6)) this.me('parry', 1); }
    else if (n === 'hit') { if (f && !f.dead && !named(f) && d.kind !== 'dot' && this.every('hit', 11) && chance(.4)) this.foe(f, 'hit', 0); }
    else if (n === 'hurt') { if (p.hp > 0 && p.hp / p.max < .34 && this.every('low', 22)) this.me('low', 2, .3); }
    else if (n === 'drink') { if (this.every('heal', 25) && chance(.5)) this.me('heal', 1); }
    else if (n === 'power') { if (this.every('power', 18) && chance(.6)) this.me('power', 1); }
    else if (n === 'art') { this.me('dread', 2, .7); this.foe(this.near(20), 'dread', 2, .2); this.cool.dread = F.time; }
    else if (n === 'phase') this.foe(d, 'phase', 3);
    else if (n === 'revive') this.me('revive', 3);
    else if (n === 'taunt') { if (this.every('idle', 6)) this.foe(d, 'idle', 0); }
    else if (n === 'dead') { this.q = []; this.end(); this.me('dead', 3, .5); const g = this.near(30); if (g && !named(g)) this.foe(g, 'won', 3, .4); } }
  update(dt) { // real seconds, so slow motion does not hold a line on the screen
    const F = this.F, p = F.hero; if (this.quiet > 0) this.quiet -= dt; if ((this.sT -= dt) < 0) this.streak = 0;
    if (this.now) { if ((this.t -= dt) <= 0) { this.end(); this.quiet = this.q.length ? .12 : 1.1; } return; }
    const n = this.q[0]; if (n) { if ((n.wait -= dt) > 0) return; this.q.shift(); this.now = n; this.t = Math.max(1.25, .75 + n.text.length * .052); this.box.children[0].textContent = n.who; this.box.children[1].textContent = n.text; this.box.className = 'on' + (n.who === 'Hayato' ? ' me' : n.f && (n.f.boss || n.f.duel) ? ' lord' : ''); return; }
    if (this.quiet > 0 || F.intro || F.cine || p.dead || !this.playing()) return; if (F.dread > 0 || F.dreadN > 0) { if (this.every('dread', 3.2)) this.foe(this.near(14), 'dread', 0); return; }
    if (this.every('chat', 5 + Math.random() * 5)) { const f = this.near(13); if (!f) return; const N = named(f); if (N && chance(.35)) this.me(N.me, 1); else this.foe(f, f.state === 'attack' ? 'attack' : 'idle', 0); } }
}
