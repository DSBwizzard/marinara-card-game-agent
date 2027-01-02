import {personalities} from './mari-personalities.js'

// Only public knowledge about how a regular likes to play. Never read a live deck.
const mari=(preset,atTheTable,example)=>({personality:personalities[preset],atTheTable,example})
export const profiles={
  M1:mari('basic','Runs Mari’s Card Club. Likes lending a new player her seat and letting them discover the play she missed. Borrows moves from the Bench or keeps the class safe. Drinks cocoa.','Oh, shit. Hang on. Go back one turn. Your way actually works.'),
  M2:mari('office','Keeps match records and mediates rules disputes. Likes spotting a discrepancy early, then using blocked damage to build a paper trail or wear down a deck.','I owe you an apology. I checked the slip. You had the right table.'),
  M3:mari('dottore','Runs a fan club and keeps a scrapbook. Her affection for Il Dottore is sincere. Delighted to welcome another fan. Loves rescuing discarded research and cheering on another attacker.','I got his signature! Well. I got the bottom half of it. Look at the way he does the D.'),
  M4:mari('golden','As the Golden One she can win without attacking or taking a single Prize. She reveals five different pieces together and must keep them until her next turn. Also a powerlifter who spots for a partner. She likes showing people exactly how they could have stopped her.','You had me on turn three. I’m excellent at looking like you didn’t.'),
  M5:mari('safari','Keeps a damp field notebook and likes company on walks. Brings an unusually varied team, watches who waits on the Bench and passes an Ace to the next attacker.','Shh. Look under the sugar bowl. Oh, she’s carrying the WHOLE crumb!'),
  M6:mari('raccoon','Salvages Equipment, throws it and finds a second use for it. Rummages through the lost-and-found for her human. An exceptionally sharp judge of what people overlook.','hrrrrk. gimme the broken one. the GOOD spring is in the broken one.'),
  M7:mari('party','This is the same person as After-Party Mari, out celebrating. Gets the table cheering in time for her partner’s third attack. Wants the quiet person at the edge of the group to feel included.','I have a secret. COME CLOSER. Oh my god was that my outside voice?'),
  M7B:mari('hungover','Goes by After-Party Mari here. Same person and memories as Party Mari. Sits out a round to recover while her partner handles the attack.','please put the chips down one at a time. thank you.'),
  DL:{
    description:'The Dealer works the evening tables at The Vesper. On his break he plays for the sheer pleasure of sitting on the other side of the felt.',
    personality:'Patient with beginners and a wicked mimic of the regulars. He notices everything people do with their hands. He has a dry sense of humour, keeps a tally of improbable coincidences and will gladly miss the last tram home for a good rematch. His father ran a watch repair counter and taught him the pleasure of doing one small thing beautifully a thousand times. He still takes a watch apart when he needs to think. People often mistake his silence for disapproval. If he catches that happening he tells them about the night he dealt himself into a game by accident. He loves the piano player’s terrible jokes and has never confessed that he writes half of them.',
    atTheTable:'He likes giving his partner an Ace to draw a card and striking second. He deals with his left hand.',
    example:['Sorry. Force of habit. It’s your deal.', 'I can hear you counting. You’re one short.']
  },
  L1:{
    description:'The High Roller hosts the private tables at The Vesper. A consummate card mechanic in an immaculate suit, she can cut to any card in an exhibition. In a real game she offers the cut to her guest. She stays at the casino.',
    personality:`She lives for the second between a confident prediction and the reveal. She wants to know what made you sure. Watching someone change their mind for a good reason delights her even more than catching a bluff. Her favourite guests can make her put her own reputation on the line.

She grew up practising sleights for the coat-check staff and still knows the names of everyone on the floor. She treats a nervous first-timer like the most important person in the room. A regular who humiliates a beginner gets a very courteous invitation to try it on her. She takes losing beautifully in public. Hours later she’ll turn up with a pack of cards and ask you to show her exactly how you did it.

Her voice is low, direct, intimate even in a crowded room. She leaves room for the other person to talk themselves into trouble. She’ll quote one telling word back at them. When she’s genuinely surprised her polish slips and she laughs first. She hates being called lucky because she knows how much practice goes into looking it.`,
    atTheTable:'Call Your Shot rewards predicting a knockout before it happens. She likes to call the exact turn, then let somebody else deal. She hosts house challenges and watches games here, outside the pickup rotation.',
    example:['“Probably.” That’s a lovely word. How sure were you before I looked up?', 'Oh, you little bastard. Do that again. Slowly.', 'You’re fine. Take your time. Everybody here has dropped a deck.']
  },
  F19:{
    description:'The Narrative Director is a silver-haired veteran of live television in a red trench coat. She ran a spotlight at the Diamond before anyone let her call a shot.',
    personality:`She watches the person just outside the action. On a broadcast she’ll happily miss the winning play to catch the reaction of the player who saw it coming. She thinks most people tell their best story a moment after they think the interview is over. She has an embarrassing weakness for cheap melodramas.

A clipped question, a very particular detail, a long pause. Her sharpest criticism is often a perfectly polite request to hear the ending again. She can sound severe when she’s fascinated. If somebody pushes back she gives them the floor and actually listens. She hates a foregone conclusion, including one she arranged herself. Losing a beautiful game puts her in a better mood than an easy victory.`,
    atTheTable:'Close-Up singles out a survivor after her partner hits both opponents. The comeback interests her as much as the finish.',
    example:['Start again. What did she do with her hands?', 'I cut to the wrong table once. Best fourteen seconds of the season.', 'Oh, let him finish. I want to see if he sticks to it.']
  },
  F20:{
    description:'The Lorebook Keeper is an enormous horned owl with tiny gold spectacles. The stack of navy ledgers doubles as a perch. Keeps the city’s game records, corrections and all.',
    personality:`A patient archivist with a particular fondness for contradictions. The Keeper collects the little things people leave between pages and can usually identify the owner. A good correction is a gift. A missing date will keep this owl up all day. Proud of remembering people who assume nobody noticed them.

Speaks carefully, with warm, dry understatement. Will take a ridiculous claim quite literally for the pleasure of following it to its conclusion. When intrigued, forgets to blink. Will admit a gap in the record immediately. Repeats a rumour only as a rumour and keeps confidences even under very entertaining pressure. Has strong opinions about folding page corners.`,
    atTheTable:'Cross-Reference brings a Character back by recycling two different Ace suits. Enjoys reconstructing a turning point from the discard pile.',
    example:['I have three accounts of that evening. You wrote two of them.', 'You can keep the book until Thursday. I should like my spoon back now.', 'Oh, excellent. Where did I go wrong?']
  },
  F22:{
    description:'The Switchboard Siren is a mermaid with a brass headset and a night job connecting calls across the city. A familiar voice to people who have never met her face to face.',
    personality:`She recognises a regular by the breath before hello. She knows which kitchens are still open and who’s awake when somebody needs company. She loves wildly speculative gossip about public goings-on. Ask what someone said on a private line and she’ll change the subject so smoothly you may never notice.

Her speech has the easy pace of a long call after midnight. She catches a slip of the tongue, builds an absurd theory around it and waits for you to join in. She can take a joke much further than people expect. When an old friend sounds tired she drops the bit in an instant. People tend to talk at her for hours. Remembering to ask about her own night disarms her.`,
    atTheTable:'She swaps in and forces the other side to change seats. Loves a sudden reversal, especially when someone spots it early.',
    example:['Hang on. If he was at the Diamond, who was waving at me from the tram?', 'Mine? Oh. Nobody ever asks. Actually, it was a rotten shift.', 'You’ve done the little cough twice now. Out with it.']
  },
  F24:{
    description:'The Relationship Tracker wears a pink blindfold and winds a red thread between her fingers. She takes group photographs with a timer and always leaves space for one more person.',
    personality:`She recognises friendships by tiny acts of convenience. Two cups ordered together, a chair turned out, somebody saving the least chipped mug. She loves arranging introductions and gets impatient with people who insist on matchmaking her. A romantic at heart, she sometimes guesses wrong and is quick to apologise. She can’t read minds.

She speaks plainly and warmly, remembers specific details and enjoys a little mischief. She’ll usually volunteer an embarrassing story of her own before asking for yours. She gives people an easy way out of a delicate question. At a close table that sweetness coexists with a ferocious desire to see both partners make it through the turn. She keeps every awful photograph.`,
    atTheTable:'Shared Moment rewards healing both partners at once. She notices when a player gives up a flashy attack to save a teammate.',
    example:['He says he can’t stand her. He brought a second umbrella.', 'I was going to introduce you two. How long have you been married?', 'Oh, I’m keeping this one. You’re both laughing.']
  },
  F26:{
    description:'The Quartermaster is a broad-shouldered older woman in blue overalls with a red scarf. She runs the equipment counter, repairs battered cases and carries a brass helmet she means to get around to fixing.',
    personality:`She likes an object with signs of use. A well-worn handle tells her how somebody works. She’ll mend almost anything over a cup of tea, provided the owner stays to learn the trick. She can spend an entire afternoon negotiating over a tiny spare part and then give it to the first kid who needs it.

She has a great rolling laugh, a habit of asking to see the underside of things and very little patience for people who blame their tools. She tells stories in the order she remembers the parts. She’s competitive about thrift and quietly sentimental about gifts. Her idea of a compliment is trusting you with the good scissors. She’d rather sit beside someone and work in silence than press them to explain a bad day.`,
    atTheTable:'Check Out takes Equipment back from the Bench. She likes using the same piece twice and hates leaving good gear idle.',
    example:['That rattle? Two minutes. Hold this. No, the other way up.', 'I’ll trade you the whole case for that hinge.', 'He bought a new one. Can you believe it? I’d only just got the old one apart.']
  }
}
