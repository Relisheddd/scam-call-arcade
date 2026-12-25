/* Arcade mode. Edit here, then run: python3 build.py */
(() => {
'use strict';
/* Each row: level, theme, channel, from, what you know (or 0), text, tactic (0 = the message is real), tell (copied exactly from text), why */
const CARDS = [
  [1,'delivery','text','(202) 555-0143',0,'Parcel held. Pay the $1.99 redelivery fee: parcel-fix.example','small','$1.99 redelivery fee','The $1.99 is bait. They want your card number.'],
  [1,'gov','call','Officer Brandt',0,'You missed jury duty and there’s a warrant. Pay in gift cards today and I can make it go away.','authority','gift cards','No court takes gift cards. Ever.'],
  [1,'money','text','Prize Office','You haven’t entered any contests.','You won $25,000! Just cover a $199 release fee.','toogood','You won $25,000','Real prizes never charge you to collect them.'],
  [1,'family','text','(303) 555-0172',0,'Hi Grandma, I dropped my phone in the lake. This is my new number. Can you send $480? I’ll explain later','panic','This is my new number','New number plus money. Ring the old number first.'],
  [1,'account','email','security@acc0unt-help.example',0,'We locked your email. Confirm your password within 24 hours or all your family photos will be deleted.','urgency','Confirm your password','The countdown is there so you don’t stop and think.'],
  [1,'account','text','(415) 555-0126','A sign-in code just landed on your phone.','Hello dear, I typed your number in by mistake. Can you send me the 6-digit code you just got?','code','send me the 6-digit code','That code opens your account, not theirs.'],
  [1,'bank','text','(617) 555-0109',0,'$912.40 spent. Not you? Call our fraud team on 555-0118 now.','loop','Call our fraud team on 555-0118','Their number leads back to them. Use the one on your card.'],
  [1,'friend','text','Captain Rick','You’ve never met him in person.','I can’t video chat from the oil rig, darling. Please keep this between us, but I need $200 to get home.','secrecy','keep this between us','Love that must stay secret and needs money is a script.'],
  [1,'family','text','Your daughter','Same chat you’ve used for years.','Call me when you can, Mom. Not an emergency at all, I just need your pot roast recipe before I ruin dinner',0,'Not an emergency','Her usual chat, no rush, no money. Just pot roast.'],
  [1,'account','text','Mailbox','You just tapped Sign in on your email.','Your sign-in code is 204 611. Don’t share it with anyone, including us. Ignore this if you didn’t ask.',0,'Don’t share it with anyone','You asked for it, and it tells you to keep it to yourself.'],
  [1,'delivery','text','Bloom Seed Co','You ordered tulip bulbs.','Good news, your tulip bulbs arrive today between two and four. Nothing to pay, and you don’t need to be home.',0,'Nothing to pay','You ordered it, and it asks you for nothing.'],
  [1,'family','text','Grandson Leo',0,'GRANDMA how do you make the gravy. Everyone is watching me. This is an emergency',0,'how do you make the gravy','A gravy emergency. No money, no links.'],
  [1,'friend','text','Bev (bridge club)',0,'Harold is cheating at cards again. I have PROOF. Call me now!!',0,'cheating at cards','Urgent gossip from a saved friend. Enjoy it.'],
  [1,'friend','call','Frank next door',0,'Your tomatoes are taking over my fence! Come get them now or I’m making salsa.',0,'taking over my fence','You can check this one by looking out the window.'],
  [1,'family','text','Your son',0,'Mom. You replied-all to the whole neighborhood again. With a photo of your foot.',0,'replied-all','Mortifying, but harmless. Delete the foot.'],
  [1,'health','call','Maple Street Pharmacy','You dropped off a refill on Monday.','Hello, your prescription is ready for pickup at the back counter. We’re open until seven, so no need to hurry.',0,'ready for pickup','Expected, and it asks for nothing but a visit.'],
  [1,'health','text','Dr. Patel’s office','You booked a checkup last month.','Reminder: checkup Tuesday at 10:15. Reply C to confirm. Please bring your medicine list.',0,'Reply C to confirm','It matches your booking and wants nothing private.'],
  [1,'shop','text','Library','You’ve had that mystery since June.','Friendly note: your mystery is overdue. Drop it at the front desk. The fine is $2, pay when you come in.',0,'pay when you come in','Real debt, real desk, no link.'],

  [2,'bank','call','Your bank',0,'I’m with the fraud team. To keep your savings safe, move them to a new account while I stay with you.','authority','move them to a new account','Banks never ask that. The name on your screen can be faked.'],
  [2,'family','call','Unknown',0,'Grandma, it’s me. I crashed the car and I’m at the police station. I need bail. Please don’t tell Dad.','secrecy','Please don’t tell Dad','Ring his dad, or ring your grandson’s own number.'],
  [2,'delivery','text','(646) 555-0131','You aren’t waiting for a package.','Reply Y, then open the link: track-my-box.example','loop','Reply Y, then open the link','Their link, their rules. Look in the store’s own app.'],
  [2,'shop','text','Buyer','You’re selling an old sewing machine.','I’ll take it! Oh no, I’ve paid you $150 too much for the courier. Could you send the difference back?','toogood','send the difference back','Their payment is fake and will vanish. Yours won’t return.'],
  [2,'account','call','Your phone company',0,'We’re upgrading your plan for free. I’ve sent a code to prove it’s you. Could you read it out for me?','code','read it out for me','Read that code out and they can take over your number.'],
  [2,'friend','text','(718) 555-0155',0,'Dorothy, are we still on for lunch Friday? Oh, sorry, wrong number! You seem kind, though. I’m Richard.','friend','You seem kind, though','The wrong number is the opening move. Money talk comes later.'],
  [2,'gov','call','Benefits Office',0,'Your Social Security number has been suspended for crimes. Press 1 now or officers will visit.','panic','Press 1 now','Numbers don’t get suspended. Hang up.'],
  [2,'health','call','Medicare Card Desk','You never asked for a new card.','Medicare is sending new plastic cards. I just need your current number to activate yours.','authority','your current number','Medicare doesn’t ring out of the blue for your number.'],
  [2,'gov','text','Toll Desk','You haven’t driven in weeks.','You have an unpaid toll of $6.35: toll-desk.example','small','unpaid toll of $6.35','Small enough to pay without thinking. That’s the trick.'],
  [2,'money','call','Power Company',0,'Your electricity will be cut off in 30 minutes unless you pay now with a prepaid card.','urgency','in 30 minutes','Hang up and call the number on your bill.'],
  [2,'account','email','nobody@dark-mail.example',0,'I recorded you. Pay $900 or your family sees it all.','panic','or your family sees it all','It’s a mass email and there’s no video. Tell someone.'],
  [2,'account','text','PC Alert','A loud warning froze your tablet.','VIRUS DETECTED! Do not close this page. Call Support at 555-0164 to save your files.','loop','Call Support at 555-0164','Real warnings don’t give you a phone number to ring.'],
  [2,'money','text','Heartland Relief','A storm was on the news.','Please, families have nothing tonight. Send gift cards now, and God bless you.','panic','Send gift cards now','Give through a charity you look up yourself.'],
  [2,'bank','text','Your bank','You’re buying a recliner. The card just declined.','Did you try to spend $640.00 at Comfy Chairs? Reply YES or NO. We’ll never ask for your PIN.',0,'Reply YES or NO','It fits the moment and only needs a yes or no.'],
  [2,'gov','text','City Water',0,'URGENT: water goes off on Elm Street in one hour. Fill a kettle now. Updates are on the city website.',0,'Updates are on the city website','Real urgency gives you a place to look it up yourself.'],
  [2,'family','text','Your daughter',0,'At urgent care with Sam. Just a sprain, don’t panic. Can you feed Biscuit tonight?',0,'feed Biscuit','Her own chat, and she knows the dog. Just dog food.'],
  [2,'delivery','call','(312) 555-0188','Your new recliner is due this morning.','Hi, I’m out front with your new recliner but the gate is latched. Can you come and let me in when you’re ready?',0,'out front with your new','Unknown number, but you can see the truck from the window.'],
  [2,'friend','text','Marge',0,'Lost all my money at bingo. $12. I’m devastated. Lunch is on you',0,'Lost all my money at bingo','A tragedy, not a scam. Buy her a sandwich.'],
  [2,'work','text','Garden Club',0,'The zucchini has gotten out of hand. Each member MUST take six. No excuses. Meeting Thursday.',0,'Each member MUST take six','Bossy, but all it wants is your fridge space.'],
  [2,'family','call','Your sister',0,'It’s your turn to host Thanksgiving. Don’t argue. I have it written down from 1998.',0,'your turn to host','Her number, her grudge, no money. Sorry.'],
  [2,'health','call','Lakeside Clinic','You had blood work last week.','Your results are in and there’s no rush at all. Please call the front desk whenever you get a chance this week.',0,'no rush','Expected, calm, and you ring a desk you know.'],
  [2,'shop','email','receipts@garden-barn.example','You bought a hose yesterday.','Receipt: $24.50 for one garden hose. Returns accepted in store within 30 days.',0,'Returns accepted in store','Matches what you bought and asks for nothing.'],
  [2,'account','text','Photo Album','Your grandson just set up your new tablet.','New sign-in on a tablet near you. If this was you, there’s nothing to do.',0,'there’s nothing to do','Fits what just happened, with no link to tap.'],
  [2,'money','text','Your son',0,'I owe you $20 for the pizza. It’s in the cookie jar. Don’t spend it all at once',0,'in the cookie jar','Money coming to you, in a jar you can check.'],

  [3,'money','text','Victoria','You met online a month ago. Never in person.','No rush at all, sweetheart, but I turned $500 into $4,000. Want me to show you how?','friend','Want me to show you how','Gentle and patient is still a pitch.'],
  [3,'money','call','Gold Secure',0,'Your account is compromised. Turn your savings into gold and our courier will collect it for safety.','authority','our courier will collect it','No agency ever collects cash or gold at your door.'],
  [3,'bank','call','Bank Security',0,'Don’t tell the teller why you’re withdrawing. We think someone at your branch is involved.','secrecy','Don’t tell the teller','The teller is the one who’d stop it.'],
  [3,'family','call','Your grandson’s voice','He’s on a flight until eight.','Grandpa, quick, I need the bank password. They’re closing the account tonight.','panic','I need the bank password','Voices can be copied. Call him when he lands.'],
  [3,'account','text','(470) 555-0103','You’re selling a lawn chair online.','Is it still available? I’m sending a code to check you’re a real person. Read it back to me.','code','Read it back to me','That code makes an account in your name.'],
  [3,'account','email','refunds@pc-care.example',0,'Your $399 computer plan renewed. To cancel, call us and let our agent connect to your screen.','loop','call us and let our agent connect','There’s no plan. The call hands them your computer.'],
  [3,'gov','email','claims@tax-desk.example',0,'Good news: a $612 refund is waiting. Enter your bank details to receive it.','toogood','Enter your bank details','Tax offices don’t email links to hand out refunds.'],
  [3,'gov','text','Parking Office',0,'A photo of your car is attached to your ticket. View and settle it at cityparking-pay.example','loop','View and settle it at','Look up the city’s own site. Never theirs.'],
  [3,'health','call','Senior Health Line',0,'You qualify for a free back brace. No cost at all. I just need your Medicare number.','small','your Medicare number','“Free” gear is a way to bill Medicare in your name.'],
  [3,'friend','text','Jean',0,'it’s Jean. I’m stuck overseas and lost my wallet. could you wire $300? please don’t call, phone’s broken','secrecy','please don’t call','Her account may be taken. Call her anyway.'],
  [3,'money','email','desk@estate-law.example',0,'A cousin left you $1.2 million. A small filing fee frees it.','small','A small filing fee','The fee is the whole scam. There’s no cousin.'],
  [3,'shop','text','Pet Finder','Your cat is missing. You posted flyers.','I found your cat! Text me the code I just sent so I know you’re the real owner.','code','Text me the code','Ask for a photo. Never hand over a code.'],
  [3,'bank','text','(737) 555-0191',0,'Card 4471 is frozen. Restore access before 5 PM by confirming your details: bank-unlock.example','urgency','before 5 PM','Ring the number on your card instead.'],
  [3,'friend','text','Robert','Three weeks of lovely chats. You’ve never met.','My daughter needs surgery and my card is stuck abroad. I hate to ask you, but could you help?','friend','I hate to ask you','Weeks of charm, then a crisis. Don’t send it.'],
  [3,'family','text','Your grandson',0,'Grandma I’m at your door with soup. Your doorbell is broken. Please let me in, it’s hot',0,'at your door with soup','Open the door and there he is, or isn’t.'],
  [3,'gov','text','County Elections',0,'Reminder: polls close at 8 PM. Check your polling place on the county website.',0,'on the county website','No link, no money. You look it up yourself.'],
  [3,'bank','email','statements@yourbank.example','You get this email every month.','Your monthly statement is ready. Sign in the way you normally do to view it.',0,'the way you normally do','Routine, and it sends you nowhere new.'],
  [3,'health','text','Maple Street Pharmacy','You use their text reminders.','Your refill is delayed a day. Questions? Call the number on your pill bottle.',0,'number on your pill bottle','It points you to a number you already have.'],
  [3,'work','text','Church Volunteers',0,'URGENT: we are 40 pies short for Saturday! Please bake. Cherry preferred. Do not send store bought.',0,'40 pies short','A real crisis. It costs only flour.'],
  [3,'account','text','Streaming','You signed up for a free month yesterday.','Welcome! Your free month ends on the 24th. Change or cancel any time in Settings.',0,'any time in Settings','You signed up, and it sends you to your own app.'],
  [3,'shop','call','Hardware store','You ordered a porch light.','Your porch light came in. It’s paid for already, so just bring your name to the counter.',0,'paid for already','Your order, nothing owed, pick up in person.'],
  [3,'money','text','Grandson Leo',0,'can u pay me back the $8 for your crossword book whenever. no rush. love u',0,'whenever. no rush','A real debt, a real kid, zero pressure.'],
].map(([level, theme, channel, from, ctx, text, tactic, tell, why], id) => ({id, level, theme, channel, from, ctx:ctx || '', text, scam:!!tactic, tactic:tactic || 'alarm', tell, why}));

const TRICKS = {
  urgency:['The countdown', 'A deadline is there to stop you thinking.'],
  secrecy:['“Don’t tell anyone”', 'They fear what a second person would say.'],
  authority:['The badge', 'Titles, logos and caller ID can all be faked.'],
  toogood:['The sweetener', 'A nice surprise makes the odd request feel normal.'],
  panic:['The panic button', 'Fear switches off the part of you that checks.'],
  small:['The tiny ask', 'The $2 isn’t the prize. Your details are.'],
  loop:['The fake check', 'Their number or link leads back to them.'],
  code:['The code grab', 'A code you read out is a key you hand over.'],
  friend:['The slow friend', 'Weeks of kindness, then a money problem.']
};
const FALSE_ALARM = ['The false alarm', 'Scary isn’t the same as fake. Ask what it wants from you, and where it sends you.'];

/* who you ask when you tap Check: name, scam answer, real answer */
const KNOWN = {
  delivery:['The store’s own app', 'No delivery problem here.', 'Yes, that’s your order.'], gov:['The official website', 'We didn’t send that.', 'Yes, that notice is ours.'],
  money:['Your grown-up child', 'That’s a scam. Don’t send a thing!', 'Yes, that’s fine.'], family:['Their saved number', 'Not us! Everyone’s fine.', 'Yep, that’s true.'],
  account:['The app’s own settings', 'No alerts on your account.', 'Yes, this one came from us.'], bank:['The number on your card', 'That wasn’t us. Your money’s fine.', 'Yes, that was us.'],
  friend:['Someone you trust', 'Oh no. That’s a classic scam.', 'Ha, yes, that’s real.'], work:['The club secretary', 'That wasn’t me!', 'Yes, that’s real.'],
  shop:['The store’s own app', 'That isn’t from us.', 'Yes, that’s from us.'], school:['The school’s saved number', 'We didn’t call you.', 'Yes, that was us.'], health:['The clinic’s saved number', 'We didn’t call you.', 'Yes, that was us.']
};

const MISSIONS = [
  {text:'Catch 3 delivery scams', goal:3, add:(o, r) => o.caught && o.card.theme === 'delivery'},
  {text:'Get a streak of 8', goal:8, top:r => r.combo},
  {text:'Trust 6 real messages', goal:6, add:o => o.right && !o.card.scam},
  {text:'Handle a phone call well', goal:1, add:o => o.bossWon},
  {text:'Catch 3 scams from “family” or “friends”', goal:3, add:o => o.caught && /family|friend/.test(o.card.theme)},
  {text:'Reach level 4', goal:4, top:r => r.level},
  {text:'Catch 4 fake calls', goal:4, add:o => o.caught && o.card.channel === 'call'},
  {text:'Use Check 3 times', goal:3, add:o => o.action === 'check'},
  {text:'Catch 3 code or account scams', goal:3, add:o => o.caught && o.card.theme === 'account'}
];

/* ---------- RUN LOGIC (no page needed) ---------- */
const HEARTS = 3, CHARGES = 3, WAVE = 5, PER_LEVEL = 4, DAILY_CARDS = 20;
function random(seed){
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const dayKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
/* easy cards first, loosely mixed; cards you've met often come later */
function buildDeck(rnd, seen, from){
  return CARDS.filter(c => c.level >= from).map(c => [c.level + rnd() * 1.3 + Math.min(3, seen[c.id] || 0) * .5, c]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
}
function startRun({seed, daily = false, warm = 0, seen = {}}){
  const rnd = random(seed);
  const deck = buildDeck(rnd, daily ? {} : seen, 1);
  if (warm) for (const scam of [false, true]){ const i = deck.findIndex(c => c.level === 1 && c.scam === scam); deck.unshift(deck.splice(i, 1)[0]); }
  return {rnd, daily, deck, warm, count:0, hearts:HEARTS, checks:CHARGES, score:0, combo:0, longest:0, level:1, marks:[], fooled:{}, caught:[], bosses:0, boss:false, over:false};
}
const cardOf = run => run.deck[0];
const multiplier = run => Math.min(5, 1 + Math.floor(run.combo / 3));
/* seconds: enough to read it, then less as you level up */
const secondsFor = run => { const c = cardOf(run); return (8 + (c.text.length + c.ctx.length) / 14) * Math.max(.7, 1.3 - .06 * (run.level - 1)); };
function hurt(run){ run.combo = 0; if (--run.hearts <= 0) run.over = true; }
/* action: 'scam', 'real', 'check' or 'timeout'. left: share of the timer remaining. */
function judge(run, action, left = 0){
  const card = cardOf(run), warm = run.warm > 0;
  if (run.over || (action === 'check' && run.checks < 1)) return null;
  const right = action === 'check' || action === (card.scam ? 'scam' : 'real');
  const o = {card, action, right, warm, caught:right && card.scam, points:0, levelUp:false};
  if (action === 'check'){ run.checks--; o.points = 40; }
  else if (right){ run.combo++; run.longest = Math.max(run.longest, run.combo); o.points = (100 + Math.round(50 * left)) * multiplier(run); }
  else if (!warm){ hurt(run); const t = card.scam ? card.tactic : 'alarm'; run.fooled[t] = (run.fooled[t] || 0) + 1; }
  if (run.daily && warm) o.points = 0;
  run.score += o.points;
  if (o.caught) run.caught.push(card.tactic);
  run.deck.shift();
  if (!run.deck.length) run.deck = buildDeck(run.rnd, {}, 2);
  if (warm){ run.warm--; return o; }
  run.count++;
  run.marks.push(action === 'check' ? 'c' : right ? 'y' : 'n');
  const level = 1 + Math.floor(run.count / PER_LEVEL);
  if (!run.over){
    o.levelUp = level > run.level; run.level = level;
    if (run.daily && run.count >= DAILY_CARDS) run.over = true; else run.boss = run.count % WAVE === 0;
  }
  return o;
}
/* A boss is worth it: win and heal, lose and it hurts. Skipping changes nothing. */
function bossDone(run, points){
  run.boss = false; run.bosses++;
  if (points === null) return {bossWon:false, skipped:true};
  const bossWon = points >= 60;
  if (bossWon){ run.score += 500; run.hearts = Math.min(HEARTS, run.hearts + 1); run.checks++; } else hurt(run);
  return {bossWon};
}
function shareDaily(day, run){
  const rows = run.marks.map(m => ({y:'🟩', n:'🟥', c:'🟦'}[m])).join('').match(/(?:🟩|🟥|🟦){1,10}/gu) || [];
  return 'Scam Call Arcade, daily run ' + day + '\n' + rows.join('\n') + '\n' + run.score + ' points, longest streak ' + run.longest;
}
if (typeof module !== 'undefined') module.exports = {CARDS, TRICKS, KNOWN, MISSIONS, DAILY_CARDS, random, dayKey, buildDeck, startRun, cardOf, secondsFor, judge, bossDone, shareDaily};
if (typeof document === 'undefined' || !window.SCA) return;

/* ---------- INTERFACE ---------- */
const S = window.SCA, {el, icon, show, sfx, store, guard, calm} = S;
const HEART = 'M12 20.5S3.5 15.4 3.5 9.3A4.6 4.6 0 0 1 12 6.9a4.6 4.6 0 0 1 8.5 2.4c0 6.1-8.5 11.2-8.5 11.2z', FLAME = 'M12.5 2c.6 4-4.8 6-4.8 11a2.6 2.6 0 0 0 3 2.6C9 13 11.5 11 12 9c3 2 5.500 4.500 5.500 8A5.600 5.600 0 0 1 12 22a7 7 0 0 1-7-7C5 9 10.500 7 12.500 2z',
  TICK = 'M5 12.5l5 5L19 7.5', CROSS = 'M6.5 6.5l11 11M17.5 6.5l-11 11', PAUSE = 'M9 6v12M15 6v12', SHIELD = 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2.200 2.200L15.200 10',
  PHONE = 'M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z', MAIL = 'M4 6h16v12H4zM4 7l8 6 8-6', CHAT = 'M4 5h16v11H10l-4 4v-4H4z';
const button = (cls, text, on, ...more) => el('button', {type:'button', class:cls, on}, ...[text, ...more]);

/* saved on this device only */
const CAREER = [[0, 'Rookie'], [1500, 'Call Screener'], [5000, 'Skeptic'], [12000, 'Scam Spotter'], [25000, 'Scam Buster'], [50000, 'Unfoolable']];
const save = Object.assign({xp:0, heard:{}, best:0, runs:0, seen:{}, caught:[], missions:[0, 1, 2].map(id => ({id, n:0})), next:3, daily:null, relaxed:false},
  (() => { try { const v = JSON.parse(store.get('arcade-save')); return v && Array.isArray(v.caught) && Array.isArray(v.missions) && v.missions.every(m => MISSIONS[m.id]) ? v : {}; } catch (e) { return {}; } })());
const keep = () => store.set('arcade-save', JSON.stringify(save));

let run = null, ui = null, day = '', fresh = [];

function missionList(){
  return el('ul', {class:'rows missions'}, ...save.missions.map(m => {
    const goal = MISSIONS[m.id].goal, done = m.n >= goal;
    return el('li', {class:done ? 'done' : ''}, el('span', {}, MISSIONS[m.id].text), el('b', {}, done ? icon(TICK, true) : null, Math.min(m.n, goal) + '/' + goal));
  }));
}
function track(o){
  for (const m of save.missions){
    const q = MISSIONS[m.id];
    if (m.n >= q.goal) continue;
    m.n = q.top ? Math.max(m.n, q.top(run)) : m.n + (q.add(o) ? 1 : 0);
    if (m.n >= q.goal){ const gift = !run.daily; if (gift) run.checks++; note('Mission done' + (gift ? ': +1 Check' : '')); }
  }
  if (o.caught && !save.caught.includes(o.card.tactic)){ save.caught.push(o.card.tactic); fresh.push(o.card.tactic); note('New in your collection: ' + TRICKS[o.card.tactic][0]); }
  if (o.card) save.seen[o.card.id] = (save.seen[o.card.id] || 0) + 1;
  keep();
}

function career(){
  const i = CAREER.reduce((n, [at], j) => save.xp >= at ? j : n, 0), next = CAREER[i + 1];
  const fill = el('i'); fill.style.width = (next ? Math.round((save.xp - CAREER[i][0]) / (next[0] - CAREER[i][0]) * 100) : 100) + '%';
  return el('div', {class:'career'}, el('div', {}, el('b', {}, CAREER[i][1]), el('span', {}, next ? (next[0] - save.xp) + ' to ' + next[1] : 'Top rank')), el('div', {class:'meter', 'aria-hidden':'true'}, fill));
}
function help(){
  const block = (head, lines) => el('section', {class:'card'}, el('h2', {}, head), ...lines.map(t => el('p', {}, t)));
  show('light', el('div', {class:'page help'},
    el('div', {}, el('h1', {class:'display ask'}, 'Got a real one?'), el('p', {class:'lead'}, 'It happens to smart people. Move fast, and don’t feel embarrassed.')),
    block('Someone is pressuring you now', ['Hang up or stop replying. Call back on a number you already know.']),
    block('You sent money or card details', ['Call the bank or card company right away.']),
    block('You shared a password or code', ['Change the password, sign out other devices and turn on two-step sign-in.']),
    block('Report it (United States)', ['Go to ReportFraud.ftc.gov. Forward scam texts to 7726.', 'Age 60 or over? National Elder Fraud Hotline: 1-833-372-8311, weekdays 10 to 6 Eastern.']),
    block('Privacy', ['No accounts, no ads, no tracking. Your scores stay on this device.'])), 'Home');
}
function home(){
  stop(); run = null;
  S.progress.textContent = '';
  const get = id => document.getElementById(id).content.cloneNode(true);
  const timer = button('plain', '', () => { save.relaxed = !save.relaxed; keep(); paint(); });
  const paint = () => { timer.textContent = save.relaxed ? 'Relaxed: no timer' : 'Timer: on'; };
  paint();
  show('wall', el('div', {class:'page title arc-home'}, get('hero'),
    el('div', {class:'brand'}, get('art'), el('h1', {class:'display'}, 'Scam Call Arcade')),
    el('p', {}, 'Your phone won’t stop buzzing. Scam or real? You’ve got seconds.'),
    button('big', 'Play', () => begin(false)),
    el('div', {class:'grid2'}, button('plain', 'Daily run', () => begin(true)), button('plain', 'Collection ' + save.caught.length + '/' + Object.keys(TRICKS).length, collection),
      button('plain', 'Story calls', () => S.title(true)), timer),
    save.runs ? career() : null,
    el('p', {class:'small'}, save.best ? 'Your best: ' + save.best + ' points' : 'Every person and company in here is made up.'),
    button('link', 'Got a real scam? Get help', help)));
}
S.home = home;
S.restart = () => begin(run && run.daily);

function collection(){
  show('light', el('div', {class:'page'},
    el('div', {}, el('h1', {class:'display ask'}, 'Scam Collection'), el('p', {class:'lead'}, 'Catch a trick in a run to unlock its card. ' + save.caught.length + ' of ' + Object.keys(TRICKS).length + ' so far.')),
    el('ul', {class:'tricks'}, ...Object.entries(TRICKS).map(([id, [name, tip]]) => save.caught.includes(id)
      ? el('li', {class:'card got'}, icon(TICK, true), el('b', {}, name), el('p', {}, tip)) : el('li', {class:'card'}, el('b', {}, name), el('p', {}, 'Not caught yet')))),
    el('section', {}, el('h2', {}, 'Missions'), missionList())), 'Home');
}

function begin(daily){
  day = dayKey(new Date()); fresh = [];
  save.missions = save.missions.map(m => { if (m.n < MISSIONS[m.id].goal) return m; const id = save.next % MISSIONS.length; save.next++; return {id, n:0}; });
  run = startRun({seed:daily ? day : Date.now() + ':' + Math.random(), daily, warm:save.runs ? 0 : 2, seen:save.seen});
  /* short calls first, unheard ones before repeats; the long story calls join after */
  const long = new Set(SCENARIOS.map(s => s.id));
  run.bossOrder = SCENARIOS.concat(CALLS).map(s => [run.rnd() + (long.has(s.id) ? 1 : 0) + (!daily && save.heard[s.id] || 0) * 2, s]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  run.relaxed = save.relaxed; run.missed = [];
  table(); deal();
}

/* the play screen: built once, then cards come and go */
function table(){
  stop();
  const u = ui = {phase:'off', left:0, total:1, last:Date.now(), notes:0};
  u.hearts = el('div', {class:'hp', role:'img'}); u.score = el('b', {class:'pts-now'}, String(run.score)); u.combo = el('b', {class:'combo'}); u.pips = el('div', {class:'pips', 'aria-hidden':'true'});
  u.bar = el('i'); u.time = el('div', {class:'time', 'aria-hidden':'true'}, u.bar);
  u.stage = el('div', {class:'stage'}); u.deck = el('div', {class:'deck'}); u.fx = el('div', {class:'fx', role:'status'});
  u.root = el('div', {class:'arc-play'}, el('h1', {class:'sr'}, 'Arcade run'),
    el('div', {class:'hud'},
      el('div', {class:'stat'}, el('small', {}, 'Health'), u.hearts),
      el('div', {class:'stat mid'}, el('small', {}, 'Score'), u.score),
      el('div', {class:'stat end'}, el('small', {}, 'Streak'), u.combo, u.pips)), u.time, u.stage, u.deck, u.fx);
  show('wall live arc', u.root, null);
  S.homeBtn.hidden = false; S.homeBtn.replaceChildren(icon(PAUSE, true), el('span', {class:'sr'}, 'Pause'));
  hud();
  u.tick = setInterval(() => {
    const now = Date.now(), d = Math.min(300, now - u.last); u.last = now;
    if (u.phase !== 'card' || !u.timed || u.paused) return;
    const before = Math.ceil(u.left); u.left -= d / 1000;
    if (u.left <= 0) return answer('timeout');
    u.bar.style.transform = 'scaleX(' + u.left / u.total + ')';
    u.time.classList.toggle('low', u.left < 3.5);
    if (u.left < 3 && Math.ceil(u.left) < before) sfx.tone(660, 0, .05, 'square', .04);
  }, 100);
}
function stop(){ if (ui){ clearInterval(ui.tick); clearTimeout(ui.auto); ui = null; } }
function hud(){
  ui.hearts.replaceChildren(icon(HEART), ...Array.from({length:HEARTS}, (_, i) => el('i', {class:i < run.hearts ? 'on' : ''})));
  ui.hearts.className = 'hp h' + Math.max(0, run.hearts);
  ui.hearts.setAttribute('aria-label', run.hearts + ' of ' + HEARTS + ' hearts');
  ui.score.textContent = String(run.score);
  const m = multiplier(run);
  ui.combo.className = 'combo' + (m > 1 ? ' hot' : '') + (m > 3 ? ' blaze' : '');
  ui.combo.replaceChildren(icon(FLAME), 'x' + m);
  /* three pips fill toward the next multiplier */
  ui.pips.replaceChildren(...[0, 1, 2].map(i => el('i', {class:m >= 5 || i < run.combo % 3 ? 'on' : ''})));
  const toCall = WAVE - run.count % WAVE;
  S.progress.textContent = (run.daily ? 'Daily ' + Math.min(DAILY_CARDS, run.count + 1) + '/' + DAILY_CARDS : 'Level ' + run.level) + (toCall === 1 ? ' · call next' : ' · call in ' + toCall);
}
/* short-lived text on top of the card. Effects never block a tap. */
function pop(cls, text, ms){ if (!ui) return; const n = el('div', {class:cls}, text), u = ui; u.fx.append(n); setTimeout(() => n.remove(), ms); return n; }
/* rewards are listed inside the answer panel, so they never cover the hearts or the message */
function note(text){ const r = ui && ui.deck.querySelector('.reason'); if (r) r.append(el('p', {class:'earned'}, text)); }
function sparks(){
  if (calm.matches) return;
  for (let i = 0; i < 12; i++){ const s = pop('spark', '', 700), a = i / 12 * 6.28; s.style.setProperty('--x', Math.cos(a) * 130 + 'px'); s.style.setProperty('--y', Math.sin(a) * 110 + 'px'); }
}

function deal(){
  if (run.over) return results();
  if (run.boss) return offer();
  const u = ui, c = cardOf(run), warm = run.warm;
  u.fx.replaceChildren(); /* nothing from the last card may cover this one */
  u.phase = 'card'; u.ok = guard(250); u.timed = !warm && !run.relaxed;
  u.total = u.left = secondsFor(run); u.last = Date.now();
  u.time.classList.toggle('off', !u.timed); u.time.classList.remove('low'); u.bar.style.transform = 'scaleX(1)';
  const kind = {text:['Text', CHAT], call:['Call', PHONE], email:['Email', MAIL]}[c.channel];
  u.body = el('p', {class:'said'}, c.text);
  u.card = el('article', {class:'ncard ' + c.channel, tabindex:'-1'},
    el('header', {}, el('span', {class:'chan'}, icon(kind[1], c.channel !== 'call')), el('b', {}, c.from), el('small', {}, kind[0])),
    c.ctx && el('p', {class:'ctx'}, c.ctx), u.body,
    el('span', {class:'stampy no', 'aria-hidden':'true'}, 'SCAM'), el('span', {class:'stampy yes', 'aria-hidden':'true'}, 'REAL'));
  swipe(u.card);
  const hint = warm ? (warm === 2 ? 'Smells fishy? Swipe left or tap Scam.' : 'Looks fine? Swipe right or tap Real.')
    : !save.runs && !run.count && u.timed ? 'Now the timer’s on. Not sure? Check it first.' : null;
  u.stage.replaceChildren(...[hint ? el('p', {class:'coach'}, hint) : null, u.card].filter(Boolean));
  u.stage.scrollTop = 0;
  const check = button('judge check', icon(SHIELD, true), () => answer('check'), 'Check it first', el('small', {}, run.checks + (run.checks === 1 ? ' use left' : ' uses left')));
  check.disabled = run.checks < 1;
  u.deck.className = 'deck';
  u.deck.replaceChildren(button('judge no', icon(CROSS, true), () => answer('scam'), 'Scam'), button('judge yes', icon(TICK, true), () => answer('real'), 'Real'), check);
  u.card.focus({preventScroll:true});
  hud();
  if (run.hearts === 1) sfx.tone(72, 0, .14, 'sine', .25), sfx.tone(62, .2, .18, 'sine', .2);
  if (c.channel === 'call') sfx.tone(700, 0, .08, 'triangle', .08), sfx.tone(560, .1, .08, 'triangle', .08), sfx.buzz([60, 40, 60]); else sfx.ping();
}

/* the card follows the finger; far enough or fast enough counts as an answer */
function swipe(card){
  let x0 = null, t0 = 0, dx = 0;
  const move = d => { dx = d; card.style.transform = d ? 'translateX(' + d + 'px) rotate(' + d / 22 + 'deg)' : ''; card.style.setProperty('--no', String(Math.min(1, Math.max(0, -d / 90)))); card.style.setProperty('--yes', String(Math.min(1, Math.max(0, d / 90)))); };
  const end = e => {
    if (x0 === null) return;
    const d = dx, fast = Math.abs(d) > 35 && Math.abs(d) / (Date.now() - t0 + 1) > .6;
    x0 = null; card.classList.remove('drag'); move(0);
    if (e.type === 'pointerup' && (Math.abs(d) > 90 || fast)){ sfx.unlock(); answer(d < 0 ? 'scam' : 'real'); }
  };
  card.addEventListener('pointerdown', e => { if (!ui || ui.phase !== 'card' || e.button) return; x0 = e.clientX; t0 = Date.now(); card.classList.add('drag'); try { card.setPointerCapture(e.pointerId); } catch (x) {} });
  card.addEventListener('pointermove', e => { if (x0 !== null && ui && ui.phase === 'card') move(e.clientX - x0); });
  card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
}

function answer(action){
  const u = ui;
  if (!u || u.phase !== 'card' || u.paused || (action !== 'timeout' && !u.ok())) return;
  const o = judge(run, action, u.timed ? Math.max(0, u.left / u.total) : 0);
  if (!o) return;
  const c = o.card, i = c.text.indexOf(c.tell);
  if (!o.right && !o.warm) run.missed.push(c);
  u.phase = 'why'; u.out = c.scam ? 'out-left' : 'out-right'; u.levelUp = o.levelUp;
  u.card.style.transform = '';
  u.card.classList.add('judged', c.scam ? 'is-scam' : 'is-real');
  u.body.replaceChildren(c.text.slice(0, i), el('mark', {}, c.tell), c.text.slice(i + c.tell.length));
  const truth = c.scam ? 'scam' : 'real', k = KNOWN[c.theme];
  const head = action === 'check' ? 'Checked. It’s ' + (c.scam ? 'a scam' : 'real') : action === 'timeout' ? 'Too slow. It was ' + (c.scam ? 'a scam' : 'real')
    : o.right ? (c.scam ? 'Caught it!' : 'Yes, it’s real') : c.scam ? 'That was a scam' : 'That one was real';
  const go = button('big', run.over ? 'See how you did' : 'Next', next);
  u.deck.className = 'deck why';
  u.deck.replaceChildren(el('div', {class:'card reason ' + (o.right ? 'good' : 'bad'), role:'status'},
    action === 'check' ? el('div', {class:'blue-chat'}, el('small', {}, k[0]), el('p', {class:'me'}, 'Is this real?'), el('p', {}, c.scam ? k[1] : k[2])) : null,
    el('b', {}, icon(o.right ? TICK : CROSS, true), head), el('p', {}, c.why)), go);
  u.ok = guard(350);
  go.focus({preventScroll:true});
  hud(); track(o);
  const mark = u.body.querySelector('mark'); if (mark && mark.scrollIntoView) mark.scrollIntoView({block:'nearest'});
  if (o.points) pop('points', '+' + o.points, 1000);
  if (o.right){
    const n = Math.min(run.combo, 12);
    sfx.tone(440 * Math.pow(2, n / 12), 0, .12, 'triangle', .13); sfx.tone(660 * Math.pow(2, n / 12), .08, .18, 'triangle', .12); sfx.buzz(20);
    if (action !== 'check'){ sparks(); if (run.combo % 3 === 0 && run.combo <= 12) note('Streak of ' + run.combo + ': x' + multiplier(run) + ' points'); }
    /* a right answer moves on by itself; a wrong one waits for you */
    if (!run.relaxed && !o.warm && action !== 'check') u.auto = setTimeout(() => { if (ui === u && u.phase === 'why' && !u.paused) next(true); }, 1500 + c.why.length * 38);
  } else {
    sfx.bad(); sfx.buzz([90, 50, 160]);
    if (!o.warm){ pop('ouch', '', 700); u.root.classList.add('shake'); setTimeout(() => u.root.classList.remove('shake'), 450); }
  }
}
function next(auto){
  const u = ui;
  if (!u || u.phase !== 'why' || (auto !== true && !u.ok())) return;
  clearTimeout(u.auto); u.phase = 'off';
  u.card.classList.add(u.out);
  const up = u.levelUp && !run.boss;
  setTimeout(() => { if (ui !== u) return; deal(); if (up) banner(); }, calm.matches ? 0 : 170);
}
function banner(){ if (run.daily) return; pop('level display', 'Level ' + run.level, 1300); [523, 659, 784, 1047].forEach((f, i) => sfx.tone(f, i * .07, .16, 'triangle', .1)); }

/* boss calls borrow one story scenario */
function offer(){
  const s = run.bossOrder[run.bosses % run.bossOrder.length], level = run.level;
  stop();
  save.heard[s.id] = (save.heard[s.id] || 0) + 1; keep();
  const back = (points, result) => {
    const o = bossDone(run, points);
    if (o.skipped){ table(); deal(); return; }
    const end = result.s.ends[result.run.end];
    track(o);
    show('wall', el('div', {class:'page boss'}, el('div', {class:'boss-top'},
      el('div', {class:'seal ' + (o.bossWon ? 'won' : 'lost'), 'aria-hidden':'true'}, icon(o.bossWon ? TICK : CROSS, true)),
      el('h1', {class:'display'}, o.bossWon ? 'Nailed it!' : 'That one cost you'),
      el('p', {class:'lead'}, (s.legit ? 'It was real. ' : 'It was a scam. ') + end.text),
      el('p', {class:'gain'}, o.bossWon ? '+500 points, +1 Check and a heart back' : 'You lost a heart')),
      button('big', run.over ? 'See how you did' : 'Back to the run', () => { if (run.over) return results(); table(); deal(); })), null);
    S.progress.textContent = '';
    if (o.bossWon) sfx.good(); else { sfx.bad(); sfx.buzz(200); }
  };
  show('dark', el('div', {class:'page boss'}, el('div', {class:'boss-top'},
    el('div', {class:'avatar ringing', 'aria-hidden':'true'}, icon(PHONE)),
    el('h1', {class:'display'}, 'Phone’s ringing'), el('p', {class:'lead'}, s.from + '. Talk it through, no timer.'),
    el('ul', {class:'rows'}, el('li', {}, 'Win: +500, +1 Check and a heart back'), el('li', {}, 'Lose: one heart'))),
    el('div', {class:'boss-go'}, button('big', 'Take it on', () => S.playStory(s, back)), button('plain', 'Let it ring', () => back(null)))), null);
  S.progress.textContent = 'Level ' + level;
  sfx.ring();
}

function results(){
  stop();
  const r = run, before = save.best, best = !r.daily && r.score > before, first = r.daily && (!save.daily || save.daily.day !== day);
  save.runs++;
  const was = CAREER.filter(([at]) => save.xp >= at).length;
  save.xp += r.score;
  const rankUp = CAREER.filter(([at]) => save.xp >= at).length > was;
  if (best) save.best = r.score;
  if (first) save.daily = {day, score:r.score, text:shareDaily(day, r)};
  keep();
  const worst = Object.entries(r.fooled).sort((a, b) => b[1] - a[1])[0], trick = worst && (TRICKS[worst[0]] || FALSE_ALARM);
  const right = r.marks.filter(m => m !== 'n').length, points = el('span', {'aria-hidden':'true'});
  const said = el('p', {role:'status'}), out = el('p', {class:'copy', tabindex:'0', hidden:''});
  const line = r.daily ? (first ? 'That’s your daily score for today.' : 'Practice. Today’s score stays at ' + save.daily.score + '.') : best ? (before ? 'New best! It was ' + before + '.' : 'Your first score. Beat it?') : 'Your best: ' + save.best;
  const row = (a, b) => el('li', {}, el('span', {}, a), el('b', {}, String(b)));
  S.progress.textContent = '';
  show('light', el('div', {class:'page footed arc-end'},
    el('div', {class:'rank'}, el('p', {class:'score'}, points, el('span', {class:'sr'}, String(r.score)), ' points'), el('h1', {class:'display'}, r.daily ? 'Daily run done' : 'You reached level ' + r.level), el('p', {class:'sum'}, line)),
    r.daily ? el('div', {class:'extras'}, button('plain', 'Share today’s result', () => S.share(save.daily.text, said, out)), said, out) : null,
    el('section', {class:'card'}, el('h2', {}, trick ? 'What fooled you' : 'Nothing fooled you'), trick ? el('p', {}, el('b', {}, trick[0] + '. '), trick[1]) : el('p', {}, 'Not one slip. Nice.')),
    el('section', {class:'card'}, el('h2', {}, rankUp ? 'Rank up!' : 'Your rank'), career()),
    r.missed && r.missed.length ? el('section', {class:'misses'}, el('h2', {}, 'Messages that got you'), ...r.missed.slice(-3).map(c => {
      const i = c.text.indexOf(c.tell);
      return el('div', {class:'card miss ' + (c.scam ? 'is-scam' : 'is-real')}, el('b', {}, c.from + (c.scam ? ' · scam' : ' · real')),
        el('p', {}, c.text.slice(0, i), el('mark', {}, c.tell), c.text.slice(i + c.tell.length)), el('p', {class:'small'}, c.why));
    })) : null,
    el('ul', {class:'rows listing'}, row('Longest streak', r.longest), row('Right answers', right + ' of ' + r.marks.length), row('Scam Collection', save.caught.length + '/' + Object.keys(TRICKS).length + (fresh.length ? ' (' + fresh.length + ' new)' : ''))),
    el('section', {}, el('h2', {}, 'Missions'), missionList()),
    el('div', {class:'foot'}, button('big', r.daily ? 'Play an arcade run' : 'One more run', () => begin(false)))), 'Home');
  S.countUp(points, r.score);
  if (best || !trick) sfx.good();
}

/* pause: by button, by key, or when you leave the tab */
const relax = button('plain', '', () => { run.relaxed = save.relaxed = !save.relaxed; keep(); if (ui && ui.phase === 'card' && !run.warm){ ui.timed = !run.relaxed; ui.time.classList.toggle('off', run.relaxed); } paintRelax(); });
const paintRelax = () => { relax.textContent = save.relaxed ? 'Turn the timer on' : 'Relaxed: no timer'; };
const paused = el('dialog', {'aria-labelledby':'paused-title'}, el('h2', {id:'paused-title'}, 'Paused'), el('p', {}, 'Take your time.'),
  button('big', 'Keep playing', () => paused.close()), relax, button('plain', 'End this run', () => { paused.close(); run.over = true; results(); }));
document.body.append(paused);
paused.addEventListener('close', () => { if (!ui) return; ui.paused = false; ui.last = Date.now(); });
function pause(){
  if (!ui || paused.open || !paused.showModal) return;
  ui.paused = true; clearTimeout(ui.auto); paintRelax(); sfx.quiet(); paused.showModal();
}
S.onHome = () => { if (!ui) return false; pause(); return true; };
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
document.addEventListener('keydown', e => {
  if (!ui || ui.paused || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  const act = {ArrowLeft:'scam', ArrowRight:'real', ArrowUp:'check', ArrowDown:'check'}[e.key];
  if (act){ e.preventDefault(); if (ui.phase === 'why') next(); else answer(act); }
  else if (e.key === 'Escape' || e.key === 'p'){ e.preventDefault(); pause(); }
});
home();
})();
