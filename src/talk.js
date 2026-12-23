// What people say. Subtitles only: one line at a time, near the bottom of the screen. Nobody repeats himself until his lines run out.
// Each bank: me = Hayato; inv = the invaders; ron = the masterless swords they hired; then lines for one kind of fighter, one general, one duel.
import { set } from './save.js';
const B = {
  me: {
    place: {
      shore: ['Same tide. Same ships.', 'They landed here. They end here.', 'Burn the boats. Nobody leaves.'],
      lilies: ['Red flowers. You will not show.', 'Good soil for graves.', 'Lie down among them.'],
      plain: ['Room to swing.', 'Nowhere to hide. For you.', 'The wind is behind me.'],
      paddies: ['Mud on both sides. Nowhere to run.', 'The water will go red.', 'Do not run. You will slip.'],
      bamboo: ['I hear you breathing.', 'Come out. Or do not.', 'It is quiet. That is your fault.'],
      temple: ['No prayers. Too late.', 'Even here.', 'I will ring the bell for you.'],
      village: ['You lit this. You burn in it.', 'I will not be long.', 'I counted the doors. I will count you.'],
      river: ['Pretty place to die.', 'The river takes everyone home.', 'Mind the flowers.'],
      pass: ['Cold keeps meat well.', 'Follow my footprints. They stop here.', 'Snow hides nothing red.'],
      camp: ['I came to your door this time.', 'Put the kettle down.', 'Your tents burn well.'],
      deck: ['Your ship. Your grave.', 'The sea is hungry.'],
      falls: ['Nobody will hear you.', 'Good. Water to wash in.', 'It is loud. Scream anyway.'],
      bridge: ['One bridge. You will not cross it.', 'Mind the edge.', 'It is a long way down. Tell me how it ends.'],
      town: ['They hung these for the children.', 'Lights are on. Nobody is home. Your work.', 'I used to buy rice here.'],
      castle: ['You broke the wall. You did not break this.', 'Forty days. It ends tonight.', 'You wanted in. Come in.'],
      cedars: ['These trees have seen worse than you.', 'Step out from behind it.', 'Quiet. You are standing in a temple.'],
      wisteria: ['Do not bleed on the flowers.', 'She planted this. You will feed it.', 'Too beautiful for you.'],
      lake: ['The ice is thin. So is your luck.', 'Tread softly.', 'There is room under it.'],
      ash: ['Even the mountain wants you gone.', 'You brought fire here. It had plenty.', 'Hot enough for you?'],
      graves: ['Ten thousand swords. Pick one.', 'They are listening.', 'I know some of these names.'],
      harbor: ['Your boats will not wait.', 'Swim. If you can.', 'Watch your step.'],
      tea: ['Somebody worked for this. Get off it.', 'Good ground. It will drink you.', 'Keep your boots off the rows.'],
      any: ['Again.', 'One more field.', 'Begin.', 'Do not blink.', 'Nobody walks home.', 'I brought no rope. No prisoners.'] },
    stand: ['Come.', 'Look at me. Only me.', 'Your move. Your last.', 'Draw.', 'I can wait.', 'One breath.'],
    start: ['You came a long way to die.', 'Leave. Or stay for good.', 'Who is first?', 'All of you, then.', 'You should have stayed on the water.', 'I know how this ends.', 'Say goodbye to each other.'],
    more: ['More.', 'Good. I was not finished.', 'Keep coming.', 'Line up.', 'Step over your friends.'],
    kill: ['Next.', 'Stay down.', 'One less.', 'Sleep.', 'Your turn.', 'You were warned.', 'Tell the dead I am late.', 'Nobody will sing about you.', 'Too slow.', 'Bleed quietly.'],
    sever: ['You will not need that.', 'Leave it.', 'The rest of you, watch.', 'I will take the other one too.'],
    streak: ['Is that all?', 'Run. It will not help.', 'I am not even tired.', 'Count them. Then count yourselves.'],
    parry: ['Slow.', 'Too early.', 'No.', 'Again.', 'I saw that.'],
    broken: ['Open.', 'Kneel.', 'There you are.', 'Now.'],
    low: ['Not yet.', 'Still here.', 'You should have finished it.', 'That is all you get.'],
    heal: ['Again, then.', 'I am not done.', 'It closes.'],
    power: ['Dawn.', 'Stand in a line.', 'Do not move.'],
    dread: ['Look at me.', 'Run.', 'I am what the tide left behind.', 'You are already dead.'],
    last: ['You are alone now.', 'Only you.', 'Pick up your sword.', 'Everyone you came with is dead.', 'Beg. It changes nothing.'],
    clear: ['Rest now.', 'The gulls will come.', 'Quiet.', 'Send more.', 'Not enough of you.', 'Walk on.'],
    dead: ['Not… here…', 'Again… then…', 'I will… remember you.'],
    revive: ['No. Not yet.', 'I did not say you could.'],
  },
  inv: {
    start: ['One samurai. I will send his head back in a sack.', 'Take him alive. I want to hear him scream.', 'Cut out his tongue first. Then the rest.', 'The last village begged. Will you?', 'Bring me his hands. The Khan likes a gift.', 'Hang him from the gate with the others.', 'Leave enough of him to put on a stake.', 'There! Skin him and fly it from the mast!'],
    more: ['Bleed him! Slowly!', 'He is tired. Open his belly!', 'Trample the dead! Get to him!', 'I want an ear! Leave me an ear!', 'Drown him in his own blood!', 'Break his legs! Then we play!'],
    idle: ['Your people died on their knees.', 'We barred the doors before we lit the roof.', 'I still have your lord’s teeth. Want to see?', 'They screamed your name, samurai. You were late.', 'We fed your priests to the dogs.', 'The river is full of your friends.', 'I will wear your scalp on my belt.', 'I killed forty at the shore. I got bored.', 'I am going to take you apart a finger at a time.', 'The old ones burned fastest.', 'We salted the wells. Whoever hides will die thirsty.', 'When you are dead I will burn whatever you loved.', 'Kneel. I will only take the head.', 'I made your captain dig his own grave. He was slow.', 'Smell that? That is your home.', 'There is a stake by the road with your name on it.'],
    attack: ['Die, dog!', 'Bleed!', 'Your head is mine!', 'Open him up!', 'Squeal!', 'Down in the dirt!', 'Scream for me!'],
    hit: ['I will gut you for that!', 'Is that all? I have cut myself shaving worse!', 'You will pay in skin!', 'Dog! You dare?', 'Hah! More!'],
    broken: ['I will… rip out your throat…', 'Curse you!', 'Do it, then! Do it!', 'My arms… you filth!'],
    sever: ['Leave him! He was weak!', 'I will do the same to you, twice!', 'Now you owe us an arm!', 'Step on him! Kill the samurai!', 'Good. More loot for me.'],
    fear: ['Why will this one not die?', 'Do not back off, or I kill you myself!', 'He butchers like one of us.', 'Kill it! Kill it now!', 'Burn him! Burn the whole field!'],
    dread: ['What is that thing?', 'We burned you! I watched you burn!', 'Get away from me!', 'My legs… move! Move!', 'Demon! Demon!', 'Kill it! Somebody kill it!', 'It is looking at me!'],
    last: ['I will choke you with my own hands!', 'Kill me. Ten thousand more are burning your home.', 'I will drag you down with me!', 'They were weak! I am not!', 'Your people died crying. I will not!', 'I have killed better than you before breakfast!'],
    won: ['Put his head with the others.', 'He is still breathing. Good. Bring the hooks.', 'Burn the village. Leave nobody.', 'Hah! They always bleed the same.'],
  },
  ron: {
    start: ['Kuga’s son. I helped them kill your father.', 'Your head is worth thirty silver. Hold still.', 'I opened the gate for them. I would do it again.', 'You still serve the dead? Go and join them.', 'I never liked killing peasants. Too easy. You, though.', 'They want you alive. I told them no.'],
    more: ['Our turn. Nobody else touches the head.', 'Let the dogs tire him. Then we cut.', 'Take his legs. I take the rest.'],
    idle: ['I sold them the map to your village.', 'Your master cried at the end. I was holding the sword.', 'Honour. I hear that word a lot from corpses.', 'I have cut down whole schools for less silver.', 'You drop your elbow. I will take it off.', 'I burned my banner and slept well.', 'I killed my own lord. You think I will stop at you?', 'I will sell your sword and spit on your grave.', 'Nobody is coming. I made sure of that.', 'I like it when they are brave. It takes longer.'],
    attack: ['Too slow!', 'Die like your father!', 'Your neck, boy!', 'Bleed!', 'That arm is mine!'],
    hit: ['I will have your eyes for that.', 'Tch. Lucky.', 'Now I am going to enjoy this.', 'Not deep enough, boy.'],
    broken: ['You little…', 'I will cut your heart out!', 'Damn you!', 'Finish it, coward!'],
    sever: ['More silver for the rest of us.', 'He was always useless.', 'Leave him to rot. Get Kuga!', 'Pretty. I will do it slower.'],
    fear: ['Throw the foreigners at him first!', 'He enjoys this more than we do.', 'Stand and fight, or I cut you down myself!'],
    dread: ['I killed you. I killed you!', 'My hand… it will not close.', 'Get back in your grave!', 'That is no man. Cut it! Cut it!'],
    last: ['I should have cut your throat in your cradle.', 'I will see you in hell, Kuga!', 'I sold them your home. I would sell it twice!', 'Come on, then! One of us rots here!'],
    won: ['Take his head. Leave the rest for the crows.', 'His father died better.', 'Thirty silver. Hardly worth the walk.'],
  },
  kind: {
    shield: ['I crushed a man’s skull with this rim. Today, yours.', 'Break your sword on me. Then I break you.', 'I will grind your face into this shield!', 'Hit it. The last man hit it too.'],
    spear: ['I put three on this spear at once. There is room for you.', 'I will pin you to the ground and leave you there.', 'Come. Walk onto the point.'],
    brute: ['I will wear your teeth.', 'I will pull your arms off like wings!', 'I will fold you until you snap!', 'The last one popped. Will you?', 'I want to hear your spine!'],
    archer: ['I shot them as they ran. The slow ones first.', 'First your knee. Then I take my time.', 'I will put one through your eye.', 'Crawl for me, samurai. I like a moving target.'],
    bomber: ['Burn! Burn like the rest of them!', 'I love the smell when it catches the hair.', 'I lit your temple with the monks inside!', 'I want to see you run around on fire!'],
    twin: ['One blade for your belly. One for your throat.', 'I will carve you like a feast.', 'I skin faster with two.'],
    lancer: ['I will open you from the hip to the jaw.', 'I reaped a whole village with this. Like barley.'],
    breaker: ['I cut a man in half with this. He watched.', 'I will split you down to the saddle.', 'One swing. Two pieces.'],
    hunter: ['I hunted your people through these hills. Good sport.', 'Run. I like it when they run.', 'I will hang you by the heels and let you drain.'],
  },
  who: {
    Toghan: { reply: ['Then start with me.'], mid: ['I used your gatekeepers as my hammer!', 'I will beat you flat and march over you!', 'Scream! I cannot hear you over the drums!', 'Your bones will be my drumsticks!', 'I broke your captain over my knee! He begged!'], me: ['You swing at where I was.', 'Louder. You will not hear me coming.', 'The bigger the tree.'], phase: ['ENOUGH! I will stamp you into paste!'], end: ['The Khan… will burn… everything…'], after: ['The walls are still standing. You are not.'] },
    Kagen: { reply: ['And what did it buy you?'], mid: ['I taught boys like you. I buried them too.', 'There. That is the cut that killed your father.', 'I opened the gates and listened to them scream.', 'I sold your whole village for a bag of silver.', 'Your mother asked me for mercy. I laughed.'], me: ['You were samurai once.', 'You will die poor.', 'Count your silver. I will wait.'], phase: ['Fine. Now I cut you the way I cut him.'], end: ['Your father… lasted longer…'], after: ['Your silver stays here.'] },
    Saran: { reply: ['Come down here and say it.'], mid: ['I will feed your eyes to my falcon!', 'I let them run first. It is more fun.', 'Bleed for me! Slower!', 'Dance, little samurai! Dance!', 'I keep a braid from everyone I kill. Yours is next.'], me: ['Birds get tired.', 'You talk a great deal for someone bleeding.', 'I only need you to land once.'], phase: ['No more games! I will tear you open!'], end: ['My birds… will pick you clean…'], after: ['Fly home.'] },
    Nayan: { reply: ['One is enough.'], mid: ['I drowned a city because it bored me!', 'I will hang your corpse from my mast until it falls apart!', 'I chained your lords to the hull and set sail!', 'I will leave nothing alive on this island!', 'Kneel, and I burn only half of it!'], me: ['Listen. The wind is turning.', 'You brought ships. I brought a sword.', 'I have killed you before.', 'Your sea is behind you. Look at it.'], phase: ['BURN IT! BURN IT ALL! LEAVE NOTHING!'], end: ['More ships… will come… you will all burn…'], after: ['Then I will be here.'] },
    'Old Jinbei': { reply: ['Drink first, old man. It may be your last.'], mid: ['I have killed so many I drink to forget the count.', 'I will use your skull for a cup.', 'I cut my own students down for wine money!'], me: ['Put the cup down.'], end: ['Damn… you spilled it…'], after: ['Nobody will pour for you.'] },
    'Red Omine': { reply: ['You will die with it on.'], mid: ['I ate well in your village!', 'I will hang your face beside this one!', 'Louder! The others screamed louder!'], me: ['A mask cannot bleed. You can.'], end: ['I will… come back for you…'], after: ['Then I will kill you again.'] },
    'The Silent Priest': { reply: ['Say your prayer, then.'], mid: ['One. Your hands.', 'Two. Your eyes.', 'Five. Your tongue.', 'Eight. Your heart.'], me: ['Count faster.'], end: ['…Nine.'], after: ['Now I know.'] },
    Shiranui: { reply: ['Then you know how it ends.'], mid: ['I lit this lantern to watch them drown.', 'I will float your head down the river.', 'Every light on that water was somebody. I put them out.'], me: ['Put out the light.'], end: ['The dark… has your name…'], after: ['It can wait.'] },
    Baatar: { reply: ['They sent me.'], mid: ['I will snap your back over my knee!', 'I tore a man’s jaw off for this belt!', 'Yes! Bleed! I want to feel it break!'], me: ['Third time, then.'], end: ['I should have… crushed you…'], after: ['You talked too much.'] },
    Kurobei: { reply: ['I saw you at the first.'], mid: ['They gave me bread. I gave them the knife.', 'I cut sleeping throats. You are awake. How rude.', 'I will wear your clothes tomorrow.'], me: ['Good wrists. I will take them.'], end: ['Should have… cut you… sleeping…'], after: ['I do not sleep.'] },
  },
  // short talks: who speaks first, then the answer
  duo: { inv: [['We killed everyone in the last village.', 'You missed one.'], ['Your lord squealed like a pig.', 'You will not have time to.'], ['I will put your head on a stake!', 'You will need your arms for that.'], ['Kneel, and I will make it quick!', 'I will not offer you the same.'], ['We burned your temples!', 'Then nobody will pray for you.'], ['There is nobody left for you to save!', 'I did not come to save anyone.'], ['I will cut you to pieces!', 'Start.'], ['Look at the smoke, samurai! That is your people!', 'Look at me.']],
    ron: [['I opened the gate for them.', 'I will close it behind you.'], ['I killed your father, boy.', 'I have been looking for you.'], ['Your village paid for my new sword.', 'I will bury you with it.'], ['Honour got them all killed.', 'Silver will do the same for you.'], ['I will sell your corpse by the pound.', 'You will be lying next to it.']] },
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
    else if (n === 'stand') this.me('stand', 3, .6);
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
