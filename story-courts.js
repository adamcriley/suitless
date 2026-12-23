// Suitless: the story of the four courts (v0.9, first draft for Adam to edit). Only words live here; story.js plays them.
//
// Each line is [who, 'what they say']. who: '' is narration, 'hero', a companion (maren, ash, brannoc, vesper, lark, tamsin, rowan, morrow),
// 'own' (your own suit's companion), an enemy from courts.js (jackS, queenS, kingS…), 'pilgrim' (the masked one), 'sibling' or 'joker'.
// {name}, {court} (the court you came from) and {own} are filled in by the game, as in story.js.
//
// Scenes with own and guest: `own` plays when this is the court you served as Ace (always your first), `guest` when it isn't.
// When they play: arrive before stage 1, jack before 7, join after 10, queenBefore and queenAfter around 14, thread after 17, kingBefore before 20.
// DUNS play in the dungeons: before the boss, and after the first win.
// REVEALS play after each King, in the order you visit: the first King brings the first one, wherever you are.
window.COURTSTORY = (() => {
const COURTS = {
 // ==================== Spades: the Night Court ====================
 S:{
  arrive:{n:'The Lampless Gate',
   own:[
    ['', 'The gate of the Night Court has no guards and no torches. It never did. You know that, and you don’t know how.'],
    ['vesper', 'You used to come in over that wall. Third stone from the left is loose. I loosened it.'],
    ['', 'Your hand finds the third stone before you look for it.'],
    ['vesper', 'They’ll have heard us by now. Keep walking like you own the place.'],
    ['hero', 'Did I?'],
    ['vesper', 'You guarded it. Around here that’s better than owning. People ask fewer questions.']],
   guest:[
    ['', 'The road ends at a gate with nobody on it. Every window above it is dark, and every window is open.'],
    ['vesper', 'Welcome to the Night Court. Anything you say here is for sale by morning.'],
    ['maren', 'Then we say nothing.'],
    ['vesper', 'Silence costs extra.'],
    ['', 'Somewhere above, a shutter closes, very gently.']]},
  jack:{n:'The Jack of Spades',
   own:[
    ['jackS', 'Well. The stranger with my captain’s walk.'],
    ['jackS', 'I was told you were nobody. I was told it four times, by four people, and not one of them could look at me.'],
    ['vesper', 'Then step aside, Jack.'],
    ['jackS', 'I guard the door. Someone taught me that, whoever they are. They said the door doesn’t care who’s right.']],
   guest:[
    ['jackS', 'An Ace with no name, a thief with a price on their head and a door with me in front of it.'],
    ['jackS', 'I know what you want. I know who told you to want it. I even know how this ends.'],
    ['hero', 'How?'],
    ['jackS', 'Loudly. Which is a shame. We try not to be.']]},
  join:{n:'Morrow joins', lines:[
    ['', 'The last cell in the Cursed Ward has no lock. The door is chalked with warnings in six different hands.'],
    ['morrow', 'It’s open. It’s always been open. Nobody who put me here was brave enough to check.'],
    ['morrow', 'They had me curse people for them. Debtors, rivals, a cook. Then I asked what the cook had done.'],
    ['', 'Morrow looks at you, and then at the air around you, with interest.'],
    ['morrow', 'Someone has taken a very large bite out of you. I’ve never seen a hole that big before.'],
    ['morrow', 'I would like to meet whoever did it. Professionally.'],
    ['vesper', 'Oh good. Another cheerful one.']]},
  queenBefore:{n:'The Queen of Spades',
   own:[
    ['queenS', 'Sit, if you like. That was your chair.'],
    ['queenS', 'I know every secret in this realm, and there is one I paid to have taken out of my own head. Yours. I can feel the gap with my tongue.'],
    ['queenS', 'But I write things down.']],
   guest:[
    ['queenS', 'The other court’s Ace. You’ve come for what I know, and you think you’ll have to beat it out of me.'],
    ['queenS', 'You will, of course. I’d lose my reputation otherwise.']]},
  queenAfter:{n:'One drawer, no label',
   own:[
    ['', 'She slides a key across the floor. It fits a drawer with no label.'],
    ['queenS', 'Every bad winter there’s a list. Who eats, who goes. I keep it, because I keep everything.'],
    ['queenS', 'Somebody on it belonged to you. A child, twelve that winter. Their suit was fading, and we don’t feed blank cards here.'],
    ['queenS', 'I moved the name down for you. Twice. The third time you asked, the King heard us.'],
    ['', 'The paper is in her hand. Beside the one line, in ink that won’t hold still, is the word: sibling.'],
    ['hero', 'Where are they?'],
    ['queenS', 'I don’t know. Do you understand how long it’s been since I said that?']],
   guest:[
    ['queenS', 'Your court wrote to me. They had an Ace who wouldn’t stop asking questions, and they wanted to know how you make a person disappear.'],
    ['vesper', 'And you told them.'],
    ['queenS', 'I sent them a name. Not mine. There’s only one man in the realm who can do it properly, and he used to sleep in a ditch.'],
    ['queenS', 'I’ve sold worse. I’ve never sold anything that came back to my door.']]},
  thread:{n:'The pardon room', lines:[
    ['', 'Vesper stops in front of an empty chair and doesn’t make a joke.'],
    ['vesper', 'I sat there for nine days. I was eleven. I’d stolen bread, and I’d been told if I waited politely there’d be a pardon.'],
    ['vesper', 'There isn’t a pardon. There’s no one behind that door. It’s a wall. I checked, on day nine.'],
    ['vesper', 'So I learned to open doors.'],
    ['', 'Vesper turns the chair to face the window.']]},
  kingBefore:{n:'The King of Spades',
   own:[
    ['', 'The King of Spades doesn’t look up. He hasn’t spoken in ten winters, they say. A clerk stands beside him to read what he writes.'],
    ['', 'He writes for a long time. The clerk goes pale.'],
    ['kingS', '“I signed the list. I would sign it again. There was bread for four hundred and we were four hundred and one.”'],
    ['hero', 'You could have shared it.'],
    ['', 'The pen stops. For the first time in ten winters the King of Spades looks at someone.'],
    ['', 'Then he stands up and reaches for his sword.']],
   guest:[
    ['', 'The King of Spades sits with his hands folded. A clerk reads from a card that was clearly written long ago, for whoever finally came.'],
    ['kingS', '“Ten winters ago I heard them at the gate. I have very good ears. I heard every one of them, and then I heard fewer.”'],
    ['kingS', '“I have not trusted myself to speak since. Do not mistake that for being sorry.”'],
    ['', 'The clerk puts down the card and runs. The King draws his sword without a sound.']]},
 },

 // ==================== Hearts: the Tide Court ====================
 H:{
  arrive:{n:'The Tidewalk',
   own:[
    ['', 'The Tidewalk is bright with flags. Somebody has been told you’re coming, and has decided it’s a festival.'],
    ['maren', 'They did this for you every spring. You hated it. You used to hide in my infirmary until the speeches were over.'],
    ['', 'A guard smiles at you, warmly, with his hand on his spear.'],
    ['maren', 'Nobody will be unkind. That’s how you’ll know it’s going badly.']],
   guest:[
    ['', 'The road runs through the sea, and at the end of it people are waving.'],
    ['maren', 'Smile back. If you don’t, they’ll ask what’s wrong, and if you tell them, they’ll help you.'],
    ['vesper', 'That sounds nice.'],
    ['maren', 'They helped my last patient right out of the gate in his nightshirt.']]},
  jack:{n:'The Jack of Hearts',
   own:[
    ['jackH', 'There you are! Oh, look at you. Look at you. You’re so thin.'],
    ['jackH', 'I told them you’d come home. I don’t know why I said it. I don’t know who you are. I cried all night, isn’t that funny?'],
    ['maren', 'Let us by, Jack. Please.'],
    ['jackH', 'I can’t, darling. They asked me so nicely.']],
   guest:[
    ['jackH', 'A hero! We love heroes. We have a whole room for them.'],
    ['jackH', 'You’ll stay, won’t you? Everyone stays. There’s supper, and music, and then you give me that sword.'],
    ['hero', 'No.'],
    ['jackH', 'Oh, I do hope you change your mind. I’d hate to have to break your heart. I’m awfully good at it.']]},
  join:{n:'Lark joins', lines:[
    ['', 'On the stage, a singer sits with a closed mouth and a bruised hand. The front row is all guards.'],
    ['lark', 'They want the welcome song. The one about the open gate.'],
    ['lark', 'I sang it ten winters ago, on the wall, while the gate was shut. They told me it was to keep spirits up. I didn’t look down until the second verse.'],
    ['', 'Lark picks up the lute and tests a string with a thumb that won’t quite bend.'],
    ['lark', 'I’ve written a new one since. It isn’t finished. I think you’re in it.'],
    ['maren', 'Give me that hand first. Then you can be poetic.']]},
  queenBefore:{n:'The Queen of Hearts',
   own:[
    ['queenH', 'My dear. My dear. Come here and let me look at you.'],
    ['queenH', 'I don’t remember your name, and I have missed you every single day. Do you know how strange that is? To set a place at table and not know who for?'],
    ['', 'She’s really crying. She’s also standing in front of the door.']],
   guest:[
    ['queenH', 'You poor thing. They told me you’d been thrown out in the rain. I wept.'],
    ['ash', 'Did you do anything else?'],
    ['queenH', 'I wept for hours, dear.']]},
  queenAfter:{n:'Loose thread',
   own:[
    ['queenH', 'There was a child. Yours to look after. Such lovely manners, and their suit going out like a candle.'],
    ['queenH', 'A heart that stops being a heart frightens people. The King said it would be kinder if it was quick.'],
    ['hero', 'And you?'],
    ['queenH', 'I said it was a great pity. I said it beautifully. I think I believed that was the same as saying no.'],
    ['', 'From her sleeve she takes a little spool of red and gold thread, and folds your fingers round it.'],
    ['queenH', 'Your face, from the tapestry. They made me unpick it. I couldn’t make myself throw it away.']],
   guest:[
    ['queenH', 'There was a tapestry of the four Aces. You were in it. An order came from your own court to take you out, so I did it myself. Four nights, with a needle.'],
    ['maren', 'I knew it. I knew I’d seen that face.'],
    ['', 'She presses a spool of thread into your hand: red, gold, and the exact colour of your eyes.'],
    ['queenH', 'I kept you. I thought that was the kind part. It’s in a drawer, I told myself, so it isn’t gone.'],
    ['queenH', 'That’s what he does, you know. The Joker. He’d keep everyone in a drawer.']]},
  thread:{n:'The other ward', lines:[
    ['', 'Maren stands at the foot of a narrow bed. There’s a date scratched in the frame, and under it, a small drawing of a mask.'],
    ['maren', 'She was a cultist. Seventeen. She’d come to burn the place down, and she had a fever, so I gave her a bed.'],
    ['maren', 'They asked me whose side I was on. I said hers, until her temperature came down.'],
    ['maren', 'They moved her while I slept. I’ve never stopped being angry. I’ve just got very polite about it.'],
    ['', 'She strips the bed, folds the sheet, corners square, and leaves it ready for someone.']]},
  kingBefore:{n:'The King of Hearts',
   own:[
    ['kingH', 'My Ace. I want you to know, before anything else, that I forgive you.'],
    ['hero', 'For what?'],
    ['kingH', 'For making me do it.'],
    ['', 'He means it. There’s real love in his face. It’s the most frightening thing you’ve seen since the ditch.'],
    ['maren', 'Don’t listen to him. I did, for eleven years.']],
   guest:[
    ['kingH', 'I went out on the wall that winter, you know. I blessed them. All of them, down there in the snow. I want that remembered.'],
    ['maren', 'You blessed them.'],
    ['kingH', 'It was all we could spare.'],
    ['', 'Behind you, very quietly, Maren unrolls a bandage and winds it round her knuckles.']]},
 },

 // ==================== Diamonds: the Gilded Court ====================
 D:{
  arrive:{n:'The Coin Road',
   own:[
    ['', 'A clerk at the first tollgate looks you up in a book. He turns the page, turns it back, and licks his thumb.'],
    ['ash', 'There’s a hole in the book, isn’t there? Go on. Show me. Is it warm?'],
    ['', 'It’s warm.'],
    ['ash', 'This is home. I hate that it still smells like home. You used to pay the toll for whoever was behind you, every time, and it drove them mad. They couldn’t find a column for it.']],
   guest:[
    ['ash', 'Rules of the Gilded Court. Don’t sign anything. Don’t say thank you, it’s a verbal contract. Don’t say sorry, that’s an admission.'],
    ['brannoc', 'What can I say?'],
    ['ash', 'You’re perfect. Don’t change.'],
    ['', 'The road ahead is paved with coins, worn smooth. All the faces have been walked off them.']]},
  jack:{n:'The Jack of Diamonds',
   own:[
    ['jackD', 'I’ve got a receipt for you. Honest. One Ace, used, sold as is.'],
    ['jackD', 'Can’t read who signed it. Can’t read who’s on it. But I know I was sick for a week after, and I’ve never been sick over money in my life.'],
    ['ash', 'You could let us through. For free. As an experiment.'],
    ['jackD', 'Free? Here? They’d hang me.']],
   guest:[
    ['jackD', 'Stealing’s legal, if you’ve got the licence. I’ve got the licence. You’ve got a nice sword.'],
    ['vesper', 'I’d like it noted that I find this person embarrassing.'],
    ['jackD', 'And you’ve got no licence at all, have you? Naughty.']]},
  join:{n:'Tamsin joins', lines:[
    ['', 'The chain round the bench is as thick as your wrist. The person at the bench is oiling it.'],
    ['tamsin', 'Don’t touch that! It’s holding up the ceiling. I mean, it’s holding me too, but that’s less urgent.'],
    ['tamsin', 'I made them a gate once. Beautiful thing. Closes by itself in the cold. I thought that was so people inside would be warm.'],
    ['tamsin', 'They sent me the bill for it afterwards. The materials. I paid it off in two winters. The interest has had the other eight.'],
    ['', 'Tamsin pulls one small pin. The chain falls off, the guards’ boots catch fire, and the ceiling stays exactly where it is.'],
    ['tamsin', 'Finished that in the second year. I just didn’t know anybody to leave with.']]},
  queenBefore:{n:'The Queen of Diamonds',
   own:[
    ['queenD', 'You’re early. You’re also dead, or written off, which is the same page.'],
    ['queenD', 'I can tell you what you cost to train, to the penny. I can tell you what you earned us. I can’t tell you your name, and it has put the whole year out of balance.'],
    ['ash', 'She’s upset. That’s what it looks like when she’s upset.']],
   guest:[
    ['queenD', 'You’ll want to see the ledger. Everybody wants to see the ledger.'],
    ['queenD', 'There’s a fee.']]},
  queenAfter:{n:'The burned page',
   own:[
    ['queenD', 'One dependant. Younger sibling of the Ace. Suit failing, expected to be blank by spring. Upkeep rising, return none.'],
    ['', 'She reads it out the way you’d read a shopping list, and then she closes the book and keeps her hand flat on the cover.'],
    ['queenD', 'I marked the line. That’s all I do. Someone else decides what a mark means.'],
    ['ash', 'You knew what it meant. You’re the cleverest person I ever met, and you’re hiding behind a pen.'],
    ['queenD', 'Yes. It’s a very good pen.']],
   guest:[
    ['', 'The page for that winter has a hole burned clean through it, in the shape of a name.'],
    ['ash', 'That’s it. That’s the hole. A whole life of burned paper, and only two like it: this page, and yours.'],
    ['queenD', 'We were paid for our seal. All four courts were. Your own court asked, and each King put his stamp on it, and the Joker supplied the fire.'],
    ['ash', 'It needed four seals. So it isn’t something he can do alone. He can’t just take a name. Somebody has to hand it over.'],
    ['queenD', 'You’re wasted on honesty, you know.']]},
  thread:{n:'The cult’s account', lines:[
    ['', 'Ash is sitting on the floor with a ledger open across both knees, reading with one finger.'],
    ['ash', 'The Joker’s been buying things here for ten winters. I thought it would be powder. Weapons. Look.'],
    ['ash', 'Blankets. Onions. Boots, children’s sizes. Boots. Boots. Medicine, then a lot of medicine, then a small box, then no more of that size of boots.'],
    ['', 'Ash shuts the book very carefully.'],
    ['ash', 'I followed the fires because I thought whoever was setting them must be a monster. That would have been so much easier to write up.']]},
  kingBefore:{n:'The King of Diamonds',
   own:[
    ['kingD', 'I have nothing against you. I want that understood. It was arithmetic.'],
    ['kingD', 'A court is a sum. If one line costs more than it brings in, you take the line out, or everyone’s line gets shorter. I have twelve thousand lines.'],
    ['hero', 'That line was a person.'],
    ['kingD', 'They are all people. That is why somebody has to be able to do it without crying.']],
   guest:[
    ['kingD', 'I ran the numbers that winter. If we opened the gates we’d have been short by the first week of March. Short. Not starving. I’ve checked it since. I check it most nights.'],
    ['tamsin', 'And?'],
    ['kingD', 'It was the second week of March. We’d have been fine until the second week.'],
    ['', 'He takes off his rings one at a time and sets them in a line on the arm of the throne. Then he picks up a hammer.']]},
 },

 // ==================== Clubs: the Briar Court ====================
 C:{
  arrive:{n:'The Picket Line',
   own:[
    ['', 'A boy on the picket line sees you and stands to attention. Then he looks confused, and stays at attention anyway.'],
    ['brannoc', 'You drilled his whole company. Body remembers.'],
    ['', 'All down the trench, one after another, they’re getting to their feet.'],
    ['brannoc', 'Don’t salute. You’ll break their hearts. And they’ve got orders.']],
   guest:[
    ['brannoc', 'Keep behind me. They’ve a rope with my name on it.'],
    ['vesper', 'Literally?'],
    ['brannoc', 'Brass tag. Very neat. Clubs like things labelled.'],
    ['', 'In the trees beyond the trench, boots turn slowly on their laces.']]},
  jack:{n:'The Jack of Clubs',
   own:[
    ['jackC', 'Halt. Name.'],
    ['hero', 'Ace.'],
    ['jackC', 'That’s not on the list.'],
    ['jackC', 'I had an officer once who told me a list is only as good as whoever wrote it. I can’t remember who. I think about it on every watch.'],
    ['jackC', 'Still. It’s not on the list.']],
   guest:[
    ['jackC', 'Nobody has come past this post in years.'],
    ['brannoc', 'I did. Going the other way.'],
    ['jackC', '“Nobody has come past this post in years,” says the report. I wrote that report for you, Brannoc. I only had the one lie in me.']]},
  join:{n:'Rowan joins', lines:[
    ['', 'The oak is as wide as a house and burnt up one side. Someone stands in front of it with bare feet and both arms out.'],
    ['rowan', 'You’re treading on the seedlings. Everyone treads on the seedlings.'],
    ['rowan', 'They want this one for gates. It remembers the last gates. It told me, and I asked it not to tell me again.'],
    ['', 'Rowan puts a hand on the bark, listens, and nods at something.'],
    ['rowan', 'It says a forest that drops its weak trees to save the strong ones is called a field.'],
    ['rowan', 'It says I should go with you. It’ll be all right. It’s very old and it’s extremely angry.'],
    ['brannoc', 'Hm. I like the tree.']]},
  queenBefore:{n:'The Queen of Clubs',
   own:[
    ['queenC', 'You’re out of uniform.'],
    ['queenC', 'There’s a bunk in the officers’ row that nobody sleeps in. It’s made every morning. I asked who it’s for, and forty soldiers looked at their boots.'],
    ['queenC', 'I don’t like not knowing my own people. Draw.']],
   guest:[
    ['queenC', 'I held the gate that winter. My order, my voice. If you’ve come to ask whether I sleep, I don’t.'],
    ['queenC', 'I’d hold it again. An order you only follow when it’s easy isn’t an order. Draw.']]},
  queenAfter:{n:'Unfit for service',
   own:[
    ['queenC', 'There was a cadet. Twelve. Brother or sister to an officer. Suit fading, hands shaking, best shot among the cadets until then.'],
    ['queenC', 'Unfit for service. There’s a box for that, on the form. There isn’t a box for what you do next, so it goes to the King.'],
    ['brannoc', 'You could have left the box empty.'],
    ['queenC', 'I’ve thought of that. I thought of it about a day too late. It’s a very small box.'],
    ['', 'She hands you a tin whistle on a cord, the kind they give to children. It’s been in her breast pocket. She doesn’t say whose it was.']],
   guest:[
    ['queenC', 'We weren’t the only wall. All four courts had people up there that night. I could see your court’s torches across the valley.'],
    ['queenC', 'There was an Ace at your court too. Stood there all night, in front of a shut gate, like I did. Followed the order, like I did.'],
    ['queenC', 'Then, about dawn, whoever it was took off their cloak and threw it down.'],
    ['', 'Nobody says anything. You’re cold, suddenly, across the shoulders.'],
    ['queenC', 'I’ve still got my cloak.']]},
  thread:{n:'The postern', lines:[
    ['', 'Brannoc has stopped in front of a small door in the thickest part of the wall. It’s been bricked up.'],
    ['brannoc', 'Told you I deserted.'],
    ['brannoc', 'That winter. I had this door. Orders were no one in. About midnight I opened it.'],
    ['brannoc', 'Got eleven through before they caught us. Children mostly. Then they hanged the lad I was on watch with, and I ran.'],
    ['hero', 'Eleven.'],
    ['brannoc', 'There were three hundred.'],
    ['', 'He puts his palm on the bricks for a moment, the way you’d touch a horse. Then he picks up his shield.']]},
  kingBefore:{n:'The King of Clubs',
   own:[
    ['kingC', 'Ace.'],
    ['', 'He says it like a roll-call. He doesn’t know your name either. He’s just the first one honest enough to use your rank.'],
    ['kingC', 'You were the best I ever had. Then you were asked to let one person go, for the good of the rest, and you said no. To me. In front of the men.'],
    ['kingC', 'I can’t have a wall where every stone gets to choose.'],
    ['hero', 'I’m not a stone.'],
    ['kingC', 'No. That was the trouble.']],
   guest:[
    ['kingC', 'Four Kings met that night. One vote each. Open or shut. I’ll tell you how it went, since the others won’t.'],
    ['kingC', 'I looked at Hearts, Hearts looked at Diamonds, Diamonds looked at Spades, and Spades looked at me. And nobody would be the one to say open.'],
    ['kingC', 'So nobody ever said shut, either. It was shut already. We just went to bed.'],
    ['', 'He stands. He’s enormous, and he’s very tired.'],
    ['kingC', 'I’ve waited ten winters for someone to come and hit me for it. Don’t disappoint me.']]},
 },
};

// ==================== the four reveals, in the order you visit ====================
const REVEALS = [
 // 1. Always your own court: your sibling is alive, and serves him.
 {n:'The smallest mask', lines:[
  ['', 'The King is down. In the quiet, someone starts to clap, slowly, from the gallery.'],
  ['pilgrim', 'You did it. You actually came back and did it. Too late, but still.'],
  ['', 'A small white mask. You’ve seen it twice before: on Cult Road, and in the Deuce’s ashes.'],
  ['', 'They take it off.'],
  ['', 'You know the face the way you know your own hands. There’s no name to go with it. There’s only the certainty, like falling, that you taught this person to swim.'],
  ['sibling', 'They signed my death in this room. I was waiting in that corridor with my shoes in my hand. I thought: it’s all right. My Ace will come.'],
  ['sibling', 'You didn’t. He did. He carried me out in his own coat, and he’s never once asked me for anything.'],
  ['hero', 'I don’t remember.'],
  ['sibling', 'No. That’s convenient, isn’t it?'],
  ['own', 'Wait. There was more to it. I can’t… I was there, I know there was more to it.'],
  ['sibling', 'He’s going to fix it. So nobody ever stands in that corridor again. Don’t follow me. Please. I don’t want to have to be the one.'],
  ['', 'The mask goes back on. By the time you reach the gallery there’s only an open window, and on the sill, a pair of outgrown shoes.']]},
 // 2. What happened at the gates.
 {n:'Ten winters ago', lines:[
  ['', 'The King’s crown rolls across the floor and stops against a pair of patched boots.'],
  ['joker', 'Please, don’t get up. I only came to see his face. I’ve been looking forward to it, and now I’m here it doesn’t do a thing for me.'],
  ['', 'He isn’t what you expected. He’s thin, and not young, and his motley has been mended by somebody who was good at it.'],
  ['joker', 'I was born without a suit. They put me out of the gate at six. I found some others, and we found some more, and after twenty years there were three hundred of us and we had a sort of town.'],
  ['joker', 'Then there was a bad winter. I told them: the courts have fires. The courts have walls. They’re people. We’ll ask.'],
  ['joker', 'I walked them there. All four gates, one after another. I knocked. I was very polite.'],
  ['brannoc', 'Three hundred.'],
  ['joker', 'Thirty-eight, by morning. I know all the others by name. I say them at night. It takes a while.'],
  ['joker', 'Do you know what I worked out, in the snow? There was no villain. I looked for one for years. It’s just what a suit is. As long as there’s an inside, somebody’s outside it.'],
  ['joker', 'So. No more suits. I’d like you to come and help. And you, of all people, might.'],
  ['', 'He looks at your shoulders, as if something’s missing from them. Then he’s gone, and the crown is the only thing left to look at.']]},
 // 3. How the Unnaming was done.
 {n:'How to lose a name', lines:[
  ['', 'On the dead fire behind the throne there’s a scrap of card, still warm. Ash has it in the tongs before anyone can breathe.'],
  ['ash', 'This is it. This is the method. Four royal seals, one for each suit, so there’s nowhere left for the name to live. Then you burn the card, and everybody who ever held it lets go.'],
  ['vesper', 'Everybody? At once?'],
  ['ash', 'Everything. Letters. Gravestones. The bit of your mother’s voice that says it.'],
  ['sibling', 'It doesn’t hurt. He promised me it wouldn’t hurt them.'],
  ['', 'The small mask is at the far end of the hall, hands empty, keeping the length of the table between you.'],
  ['sibling', 'Yours was the first. He had to know it could be done to one person before he did it for everyone. That’s the Reshuffle. No suits, no courts, no lists. Nobody remembers they were ever thrown away.'],
  ['sibling', 'It went wrong, with you. Too much came away. He’s spent ten winters learning to do it gently, so it never goes wrong again.'],
  ['maren', 'Child, nobody will remember they were loved, either.'],
  ['sibling', 'That’s… He says that’s a fair price.'],
  ['hero', 'What’s my name?'],
  ['', 'They open their mouth. You watch them look for it. You watch them not find it, and you see that nobody had ever told them that they’d lost it too.'],
  ['', 'They run. They don’t look like someone running to anything.']]},
 // 4. The bargain you made with him.
 {n:'The bargain', lines:[
  ['', 'The last King falls, and four gates, in four courts, swing open on their own. Nobody’s left who would give the order to shut them.'],
  ['', 'A chair has been set in the middle of the hall. There’s a cloak over the back of it: an Ace’s cloak, ten winters old, darned at the collar.'],
  ['joker', 'You threw that down to me at dawn. You’d stood there all night with the gate shut behind you, and you couldn’t open it, and you couldn’t bear it. I thought it was for me. It was for the child. You wanted them wrapped up warm before you let them down the wall.'],
  ['joker', 'Then you climbed down after them, and we made our bargain in the snow. I’d have done it for nothing. I want you to know that. You were the one who insisted on paying.'],
  ['hero', 'Paying what?'],
  ['joker', 'They’d have hunted the child for as long as there was an Ace to shame. You said: then let there not be one. You asked me to take your name out of the world, and theirs out of danger with it. You held the card in the fire yourself.'],
  ['joker', 'Your court put its seal to it gladly, and found the other three. The Gilded Court charged me.'],
  ['joker', 'I let it burn too long. I’d never done it before. You went down like a dropped card, and the Discard closed over you, and I thought I’d killed the finest person I ever met.'],
  ['joker', 'Ten winters I’ve worked at it, so it never takes more than the name again. And the week I got it right, you sat up in a ditch. I’ve stopped calling that luck.'],
  ['joker', 'And you made me swear not to tell them. So I’ve had to listen to them hate you. I’d have broken my word, if you’d left me anyone to ask.'],
  ['joker', 'I put your face on the first coins I ever stamped. My people scratched it off. They’d been told you were the Ace who kept the gate shut, and I’d promised not to tell them otherwise.'],
  ['own', 'They always said he carried the child out in his own coat.'],
  ['joker', 'The child had fallen asleep in it. I never said it was mine.'],
  ['own', 'That’s what I couldn’t remember. You didn’t leave. You gave it away.'],
  ['joker', 'You thought it was worth it. Everything you were, and everyone who knew you, so that one person wouldn’t be thrown away. I thought it was the finest thing I ever saw.'],
  ['joker', 'I only want to do it for everybody.'],
  ['hero', 'You never asked them.'],
  ['', 'For the first time, he has nothing to say. He folds the cloak, and leaves it on the chair, and at the door he turns round.'],
  ['joker', 'Come and see me, Ace. The tent in the middle of the realm. I’ll tell you your name, if you want it. I’ve been keeping it for you.']]},
];

// ==================== the dungeons ====================
// before: ahead of the boss, the first time you reach it. after: the first time you win. The names are the dungeons' in dungeons.js.
const DUNS = {
 // Morrow: the cook.
 S1:{
  before:{n:'The list', lines:[
    ['', 'At the end of the corridor there’s a desk, a lamp turned low, and someone who doesn’t look up from their writing.'],
    ['wardkeeper', 'Cell forty. You’re out. That’s all right. They all come back when they’re tired.'],
    ['morrow', 'You gave me a cook.'],
    ['wardkeeper', 'I gave you four hundred and six names. I don’t choose them. I only look after them.'],
    ['morrow', 'What had the cook done?'],
    ['wardkeeper', 'Do you know, you’re the only one who ever asked.']]},
  after:{n:'The cook', lines:[
    ['', 'The list is still on the desk. Morrow turns the pages back, a long way, with one finger.'],
    ['morrow', 'Here. “Cook. Fed a child at the kitchen door.” That’s all of it. That’s what the cook had done.'],
    ['vesper', 'There was a cook who used to leave that door on the latch. Then one winter it was locked. I thought I’d been a nuisance.'],
    ['', 'Nobody says anything for a while.'],
    ['morrow', 'I can’t take it back. They only go one way.'],
    ['', 'Morrow tears out the page and folds it very small.'],
    ['morrow', 'But I can choose who gets the next one.']]}},
 // Vesper: the door that was a wall, and the man behind it.
 S2:{
  before:{n:'The front of the queue', lines:[
    ['', 'The hall is smaller than you’d think. The queue still fills it: people standing so close, for so long, that they hardly move to breathe. At the front is the door Vesper said was a wall.'],
    ['vesper', 'Told you. Wall.'],
    ['', 'But there’s a stair behind the shelves, and at the top a warm room with its back to that wall. A man sits at a desk in very clean cuffs, writing.'],
    ['clerk', 'Number?'],
    ['vesper', 'You were here. All nine days. You were right here.'],
    ['clerk', 'Every day for ten winters. Pardons are given in the King’s own voice. When he speaks again, I’ll call the next number. Until then, I keep the queue tidy.'],
    ['hero', 'He isn’t going to speak again.'],
    ['clerk', 'Then it will be a very tidy queue.'],
    ['', 'He rings a small bell. Bailiffs in Night Court grey step out from between the shelves.'],
    ['clerk', 'Please don’t push in. It isn’t fair on the others.']]},
  after:{n:'Pardoned', lines:[
    ['', 'The Clerk sits down on his own stool, carefully, and folds his hands. Nobody hit him very hard. He seems to have run out of something.'],
    ['clerk', 'I never once said no. You can ask any of them.'],
    ['vesper', 'You never once said anything.'],
    ['', 'Every petition is filed by number. Vesper finds the right drawer without counting. Inside, in a child’s capitals: I TOOK BREAD. I WAS HUNGRY. THE KITCHEN DOOR IS LOCKED NOW. SORRY.'],
    ['', 'It’s stamped RECEIVED. Nine days later, a second stamp: FILED.'],
    ['vesper', 'Right. Listen, all of you. You’re pardoned. Bread, lying, being cold in the wrong street, the lot.'],
    ['maren', 'Can you do that?'],
    ['vesper', 'Nobody else was going to.'],
    ['', 'Vesper takes the Clerk’s stamp and does them one at a time, all the way down the stair. The last is the child’s petition: PARDONED. It goes in an inside pocket.'],
    ['', 'Then they leave by the door. Vesper shows them how.']]}},
 // Lark: who kept the singing loud.
 H1:{
  before:{n:'From the top', lines:[
    ['', 'Twelve music stands in a half circle, and a thirteenth with a stool in front of it, much too small for Lark now.'],
    ['choirmaster', 'You’re flat, dear. You’ve been flat for ten winters. We’ve all been so worried.'],
    ['lark', 'There used to be a window there. You could see the gate from it.'],
    ['choirmaster', 'It was putting people off.'],
    ['lark', 'You knew, then.'],
    ['choirmaster', 'Somebody had to keep time. From the top, please.']]},
  after:{n:'The window', lines:[
    ['', 'The baton rolls under a chair. Nobody picks it up.'],
    ['choirmaster', 'I could hear them under the second verse. So I had you all sing louder. I thought, if nobody else hears it, then it’s only me who has to.'],
    ['lark', 'It wasn’t only you.'],
    ['', 'Brannoc puts a shoulder to the new plaster. Behind it is the window, and a long way down is the gate.'],
    ['lark', 'I’ve got the tune now. All of it. What I haven’t got is their names.'],
    ['lark', 'Somebody must know their names.']]}},
 // Maren: the patient who was moved.
 H2:{
  before:{n:'Every four hours', lines:[
    ['', 'The last ward has one bed in it. The paint on the wall behind has blistered, in the shape of someone sitting up.'],
    ['maren', 'That’s my writing on the chart. “Every four hours. Do not move her.”'],
    ['fever', 'You said you’d only shut your eyes for a minute.'],
    ['maren', 'I did. And when I opened them your bed was made.'],
    ['fever', 'Someone came. He had a patched coat. He held the cup for me. Then they wouldn’t let him in any more, either.'],
    ['fever', 'It’s so hot. Everyone who gets near me gets hot.'],
    ['maren', 'Then we’ll do it the hard way. Somebody find me some water.']]},
  after:{n:'The last dose', lines:[
    ['', 'The steam thins. There’s a young woman sitting on the floor, wet through, with her teeth chattering.'],
    ['maren', 'Shivering’s good. Shivering’s lovely. Open.'],
    ['', 'She takes the cup in both hands, and pulls a face.'],
    ['fever', 'That’s disgusting.'],
    ['maren', 'It was disgusting then, too. I’m sorry it’s late.'],
    ['', 'Maren sits with her for four hours, gives her the next one exactly on time, and doesn’t shut both eyes at once.']]}},
 // Tamsin: what the gate was for.
 D1:{
  before:{n:'A charge for leaving', lines:[
    ['', 'The office is one long counter. On the wall behind it, in a frame, is a child’s drawing of a gate.'],
    ['debtcollector', 'Tamsin. Materials, labour, interest, interest on the interest. And now a charge for leaving.'],
    ['tamsin', 'I paid that. In the second year. I’ve got a receipt. I built the machine that prints the receipts.'],
    ['debtcollector', 'It said you were paid up, so we had it melted down. You’ll find the coal on your bill.'],
    ['tamsin', 'That’s my drawing. I was fourteen. I did the hinges in red.'],
    ['debtcollector', 'That’s the court’s drawing.']]},
  after:{n:'Behind the drawing', lines:[
    ['', 'Tamsin lifts the frame down. A second sheet slides out from behind the first: the order for the gate.'],
    ['', '“To close by itself in hard frost. Not to be held open from outside. Maker not to be told.”'],
    ['tamsin', 'I thought it was about draughts. I was so pleased with the spring.'],
    ['ash', 'You were fourteen.'],
    ['tamsin', 'Yes. And whoever signed this wasn’t.'],
    ['', 'Tamsin turns the order over, finds a pencil, and starts to draw something with a great many legs on the back.'],
    ['tamsin', 'This one’s mine. It only does what I tell it.']]}},
 // Ash: what ought to burn.
 D2:{
  before:{n:'The reader', lines:[
    ['', 'Under the last shelf, in a nest of burned paper, something enormous is reading. It reads each page once.'],
    ['quittance', 'A scholar! Have you come to be let off?'],
    ['ash', 'You’ve eaten ten winters of records. Births. Wages. Who lived where.'],
    ['quittance', 'Who owed. Who owed. Who owed. Nobody ever wept to see a page go.'],
    ['ash', 'For some of them it was the only proof they’d been here at all.'],
    ['quittance', 'Proof is how they find you, little ember.']]},
  after:{n:'Two piles', lines:[
    ['', 'It sinks down to a flame about the size of a candle’s, and looks up at Ash.'],
    ['quittance', 'You’d have let me have the debts. I saw your face.'],
    ['ash', 'The debts. Yes.'],
    ['', 'The candle goes out. Ash works along the shelves for an hour: names on the left, debts on the right. The pile on the right is much bigger.'],
    ['brannoc', 'Is that legal?'],
    ['ash', 'Not remotely. Stand back.']]}},
 // Rowan: the last nine trees.
 C1:{
  before:{n:'Nine trees', lines:[
    ['', 'There are nine oaks left, each with a white cross painted on it. Rowan stops at every one and says something too quiet to hear.'],
    ['axemaster', 'Don’t give them names. It only makes it harder on the lads.'],
    ['rowan', 'I’m not naming them. They’re introducing themselves.'],
    ['axemaster', 'The King wants gates, and gates want oak. I’ve never missed a quota.'],
    ['rowan', 'It says you’ve never looked up, either.'],
    ['axemaster', 'Mind your heads.']]},
  after:{n:'It’s keeping that', lines:[
    ['', 'The axe is in the oldest trunk, up to the handle. The bark has already closed round it.'],
    ['axemaster', 'It won’t come out.'],
    ['rowan', 'No. It says it’s keeping that.'],
    ['', 'One acorn drops, from a long way up, straight into Rowan’s hand.'],
    ['rowan', 'It says thank you. It says if we’re ever in trouble I’m to put this in the ground and stand well back.'],
    ['vesper', 'How far back?'],
    ['rowan', 'It didn’t say. It laughed.']]}},
 // Brannoc: the lad.
 C2:{
  before:{n:'Who goes there', lines:[
    ['', 'Behind the bricks there’s a guard post no bigger than a cupboard, a lantern that isn’t lit, and a lad standing very straight.'],
    ['ladonwatch', 'Halt. Nobody in and nobody out till I’m relieved.'],
    ['brannoc', 'Evening, Jem.'],
    ['ladonwatch', 'Sergeant? You said you’d be back in an hour.'],
    ['brannoc', 'I did.'],
    ['ladonwatch', 'I’ve kept it shut ever since. I thought, if I did it properly this time, they’d let me go home.'],
    ['brannoc', 'Shields up. Go easy on him.']]},
  after:{n:'Relieved', lines:[
    ['', 'The lad’s spear is shaking. Brannoc walks right up to the point of it and stands to attention.'],
    ['brannoc', 'Private. Sergeant of the watch, come to relieve you.'],
    ['ladonwatch', 'Did they get away? The ones we let through?'],
    ['brannoc', 'Every one. There’s one who’s a baker now. Never stops talking.'],
    ['ladonwatch', 'That’s good. That’s all right, then.'],
    ['', 'He holds out the lantern. By the time Brannoc’s fingers close on the handle, there’s nobody on the other side of it.'],
    ['', 'Brannoc lights it, hangs it in the doorway, and leaves the door open.']]}},
 // ==================== the finale: the Joker's Stage ====================
 // enter: before the first fight. sibBefore / sibAfter: around the second. before / after: around the Joker. Then ENDS, below.
 J1:{
  enter:{n:'The tent', lines:[
    ['', 'The tent is sewn from four kinds of cloth. Up close, you can see they were flags.'],
    ['', 'Inside it’s warm. There are long tables, and lamps, and a great many people eating soup. One by one they stop.'],
    ['shuffler', 'He said you’d come. He said we were to let you through.'],
    ['shuffler', 'We had a talk about it.'],
    ['', 'A bench scrapes back. Then all of them do.'],
    ['shuffler', 'He’s never once asked us for anything. So we’re not going to do as we’re told.']]},
  sibBefore:{n:'The curtain', lines:[
    ['', 'There’s a curtain at the back, and somebody small in front of it.'],
    ['sibling', 'I asked you not to follow me.'],
    ['sibling', 'Tomorrow I won’t remember that corridor. I won’t remember holding my shoes. Do you know what I’d give for that?'],
    ['hero', 'What would you forget with it?'],
    ['', 'They don’t answer. They take up a guard, weight on the back foot, left hand high. You’ve seen it before. It’s yours.'],
    ['sibling', 'Somebody taught me this. I’ve never been able to think who.']]},
  sibAfter:{n:'What it cost', lines:[
    ['', 'The mask has cracked across. Without it they look about twelve, though they haven’t been for years.'],
    ['sibling', 'You hold your left hand too high. You always did. You said it was so you could see over my head.'],
    ['hero', 'You were very short.'],
    ['sibling', 'I remember that. Why do I remember that, and not your face?'],
    ['own', 'Listen to me. Your Ace came for you. They got there first, and they paid for it. The name was the price.'],
    ['own', 'They gave away everything they were, so nobody would ever come looking for you. And then they asked him not to say.'],
    ['sibling', 'He never told me.'],
    ['hero', 'He gave his word.'],
    ['', 'It takes them a long time to say the next thing.'],
    ['sibling', 'I’ve been so angry with you. It was easier than thinking you were dead.'],
    ['', 'You don’t decide to. You just cross the ring, and they let you. They still fit under your chin. They’re shaking.'],
    ['sibling', 'The shoes. In the corridor. You told me to hold them, so my hands would have something to do.'],
    ['hero', 'You held them all the way to the gate.'],
    ['sibling', 'I still have them. I never knew why.'],
    ['', 'For a while neither of you says anything. Nobody in the tent makes a sound.'],
    ['sibling', 'He’s not cruel. You should know that, before you go in. He says their names every night, and then he can’t sleep, so he mends things.'],
    ['sibling', 'Don’t make me lose you twice.'],
    ['', 'They step aside and hold the curtain open for you. They don’t let go of your sleeve until the last moment.']]},
  before:{n:'The man in the middle', lines:[
    ['', 'A swept ring, a lamp, a table. On the table there’s a deck of cards with nothing on them, thousands deep.'],
    ['joker', 'Did they give you any soup? It’s onion. I’m afraid it’s always onion.'],
    ['joker', 'One shuffle, that’s all it takes. In the morning nobody has a suit, so nobody’s on a list, and nobody has to lie awake. Not them. Not me.'],
    ['hero', 'And nobody knows anybody.'],
    ['joker', 'They’ll meet. I’ve seen strangers be very kind, you know. It’s people who knew exactly who we were that kept the gate shut.'],
    ['hero', 'You could ask them.'],
    ['joker', 'I did ask. I knocked four times.'],
    ['', 'He squares the edges of the deck with his thumbs, very gently.'],
    ['joker', 'I wish you’d sat this one out, Ace. I do hate hurting people I know.']]},
  after:{n:'The last card', lines:[
    ['', 'The deck goes up like a flock of birds, and comes down all over the ring. It’s only paper.'],
    ['', 'He looks at his hands. Then he sits down on the edge of the ring, as if somebody had let go of him.'],
    ['joker', 'Well. That’s that. I thought I’d be angry. I’m just so tired.'],
    ['sibling', 'You should have told me.'],
    ['joker', 'I’d given my word. It’s about all I had.'],
    ['', 'He takes a card out of his coat. This one isn’t blank. He keeps it face down.'],
    ['joker', 'This is yours. I’ve kept it dry. Say so, and I’ll read it out, and everyone who lost you gets you back. The courts too, mind. They’ll want their Ace.'],
    ['joker', 'Or don’t. I’d like to see somebody get to choose, for once.'],
    ['', 'Outside, it’s started to snow.']]}},
};

// ---------- the endings ----------
// After the Joker, the player picks one (ending.html), and can come back to the tent for the others.
// pick and sub: the button's words. say: one line under the ending's name at the very end.
// The third needs all eight dungeons: it's the companions' stories that make it possible.
const ENDS = {
 name:{n:'The Ace', pick:'Take your name back', sub:'Be known again, by everyone who lost you.', say:'You have a name, a chair at the table, and a list to turn over.', lines:[
  ['hero', 'Read it.'],
  ['', 'He turns the card over and says it.'],
  ['', 'It’s a short name. It fits like your own front door.'],
  ['own', 'I knew it. I knew it the whole time, it was just behind something.'],
  ['sibling', 'You taught me to swim.'],
  ['hero', 'You were terrible.'],
  ['', 'By spring the Ace is back on the wall of {court}, with a new cloak, and a chair at the long table.'],
  ['', 'The first hard winter, somebody puts a list in front of you. They’re very sorry about it.'],
  ['', 'You read every name. Then you turn it over, and on the back you start to write down who’s going to share what.'],
  ['', 'It nearly works. Next year you’ll be in the room again, and it’ll nearly work again, and you’ll be in the room the year after that.'],
  ['', 'Some nights there’s a thin man in a patched coat outside the gate. It’s open. He still knocks.']]},
 fire:{n:'The Suitless', pick:'Burn the card', sub:'Stay the one you’ve been since the ditch.', say:'Nobody’s Ace. Somebody’s neighbour.', lines:[
  ['', 'You take the card without turning it over, and hold the corner to his lamp.'],
  ['sibling', 'You don’t have to. Nobody’s hunting me any more.'],
  ['hero', 'I know. Last time I was paying for something.'],
  ['', 'It burns the way paper burns. Nobody forgets anything. Behind the curtain, somebody asks if there’s more soup.'],
  ['sibling', 'What do I call you, then?'],
  ['hero', '{name}.'],
  ['sibling', '{name}. All right. It’ll do.'],
  ['', 'That winter the courts send for their Ace. The letter comes back unopened: nobody here by that title.'],
  ['', 'There’s a town in the Discard now, where the road bends past a ditch. It has no wall. It has a gate, which Tamsin took off its hinges and made into a table.'],
  ['', 'People turn up with nothing, and somebody says: sit down. What do we call you?'],
  ['', 'A thin man in a patched coat does the soup. It’s onion.']]},
 song:{n:'The New Song', pick:'Ask him for the other names', sub:'He says them every night. Nobody else has ever heard them.', say:'It takes a while. Nobody has ever cut it short.', lines:[
  ['hero', 'Not mine. Theirs.'],
  ['', 'He doesn’t understand. Then he does, and has to put his hand flat on the table.'],
  ['joker', 'There are two hundred and sixty-two. Nobody’s ever… It takes a while.'],
  ['lark', 'I’ve got a tune. It’s been waiting for the words.'],
  ['', 'He says the first one. Lark sings it back to him.'],
  ['', 'By the tenth, the people at the tables have come in to stand round the ring. By the fiftieth they can hear it on the walls of the Briar Court. By the hundredth, all four gates are full of people standing in the snow.'],
  ['joker', 'That’s all of them.'],
  ['brannoc', 'One more. There was a lad on watch with me. Jem.'],
  ['vesper', 'And a cook. I never knew the name. Just put the cook.'],
  ['', 'Lark puts them in.'],
  ['sibling', 'And this one.'],
  ['', 'They’ve taken the last card out of his fingers. They look at you, and wait until you nod.'],
  ['', 'So it’s sung last, and everyone in the realm hears it, and knows whose it is. Nobody asks what suit.'],
  ['', 'It’s sung every year now, on the coldest night, with the gates open. And nobody has written a list since, because first they’d have to stand there and listen to the last one.']]},
};

// ---------- the journal ----------
// on: the scene that unlocks the entry (a court's letter and the scene, 'reveal-1' to 'reveal-4', or 'dun-S1-after'). own / guest: only after that version of it.
const JOURNAL = [
 {id:'y-list', sec:'you', on:'queenAfter', own:1, text:'Every bad winter the courts make a list of who they won’t feed. Someone of yours was on it: your younger sibling, whose suit was fading.'},
 {id:'y-sib', sec:'you', on:'reveal-1', text:'Your sibling is alive. They serve the Joker, who carried them out when your court had signed their death. They believe you never came.'},
 {id:'y-gate', sec:'you', on:'reveal-2', text:'Ten winters ago the Joker brought three hundred outcasts to the courts for shelter. All four kept their gates shut. Thirty-eight lived.'},
 {id:'y-how', sec:'you', on:'reveal-3', text:'A name is burned with four royal seals and a fire, and everyone who knew it lets go. Yours was the first, and it went wrong: too much came away. The Reshuffle would do it to everyone.'},
 {id:'y-bargain', sec:'you', on:'reveal-4', text:'At dawn, by the shut gate, you let your sibling down the wall in your own cloak and climbed down after them. You gave your name away so that nobody would hunt them, and made the Joker swear not to tell. The burning nearly killed you.'},
 {id:'y-cloak', sec:'you', on:'C-queenAfter', guest:1, text:'On the night of the shut gates an Ace stood on your court’s wall until dawn, then threw their own cloak down into the snow.'},
 {id:'cc-morrow', sec:'comp', n:'Morrow', on:'S-join', text:'Cursed people for the Night Court until the day they asked why. Sees the hole where your name was, and is curious about it.'},
 {id:'cc-lark', sec:'comp', n:'Lark', on:'H-join', text:'Sang the welcome song on the wall while the gate was shut. Hasn’t sung it since. Is writing another.'},
 {id:'cc-tamsin', sec:'comp', n:'Tamsin', on:'D-join', text:'Built the gate that closes by itself in the cold, and was sent the bill. Could have left years ago, with somebody to leave with.'},
 {id:'cc-rowan', sec:'comp', n:'Rowan', on:'C-join', text:'Keeper of the oldest oak in the Briar Court, and the only one who can hear what it says. It is mostly furious.'},
 {id:'cv-vesper', sec:'comp', n:'Vesper, aged eleven', on:'S-thread', text:'Waited nine days in the Night Court for a pardon. There was no one behind the door.'},
 {id:'cv-maren', sec:'comp', n:'Maren’s patient', on:'H-thread', text:'A cultist of seventeen with a fever. The Tide Court moved her while Maren slept. It’s why Maren was thrown out.'},
 {id:'cv-ash', sec:'comp', n:'What Ash found', on:'D-thread', text:'The Joker’s account at the Gilded Court: blankets, onions and children’s boots, and then no more of the smallest size.'},
 {id:'cv-brannoc', sec:'comp', n:'Why Brannoc ran', on:'C-thread', text:'Opened a side door on the night of the shut gates, and got eleven people through before it was found.'},
 {id:'cd-morrow', sec:'comp', n:'Morrow’s cook', on:'dun-S1-after', text:'Cursed for feeding a child at the kitchen door. The child was Vesper, who thought the cook had simply had enough.'},
 {id:'cd-vesper', sec:'comp', n:'Vesper’s pardons', on:'dun-S2-after', text:'The door Vesper waited at was never a wall. A clerk sat behind it for ten winters, filing every petition for a King who no longer speaks. Vesper pardoned the whole queue on no authority at all, an eleven-year-old who took bread last, and showed them the window.'},
 {id:'cd-lark', sec:'comp', n:'Lark’s new song', on:'dun-H1-after', text:'The Choirmaster had them sing louder so that nobody would hear the gate. The new song has its tune. It’s waiting for the names.'},
 {id:'cd-maren', sec:'comp', n:'The last dose', on:'dun-H2-after', text:'Maren’s patient never got better; she got hotter. She’s had the rest of her medicine now, ten winters late and exactly on time.'},
 {id:'cd-tamsin', sec:'comp', n:'The order for the gate', on:'dun-D1-after', text:'It was always meant to shut people out, and the order said not to tell the maker. Tamsin was fourteen.'},
 {id:'cd-ash', sec:'comp', n:'Two piles', on:'dun-D2-after', text:'Quittance burned everything so that nobody could owe. Ash kept the names and burned the debts.'},
 {id:'cd-rowan', sec:'comp', n:'An acorn', on:'dun-C1-after', text:'From the oldest of the nine trees still standing. To be planted in an emergency, from a distance.'},
 {id:'cd-brannoc', sec:'comp', n:'Jem', on:'dun-C2-after', text:'The lad who was on watch with Brannoc. He kept the door shut for ten winters, waiting to be relieved, and now he has been.'},
 {id:'cr-S', sec:'road', n:'The Night Court', on:'S-arrive', text:'Spades. No torches and no privacy. They trade in secrets, and they keep the list of who was cast out.'},
 {id:'cr-H', sec:'road', n:'The Tide Court', on:'H-arrive', text:'Hearts. Everyone is loved here, loudly, until the day they need something.'},
 {id:'cr-D', sec:'road', n:'The Gilded Court', on:'D-arrive', text:'Diamonds. Every person is a line in a ledger. Some lines get crossed out.'},
 {id:'cr-C', sec:'road', n:'The Briar Court', on:'C-arrive', text:'Clubs. They hold the wall whatever the cost, and somebody else always pays it.'},
 {id:'f-shoes', sec:'found', n:'Outgrown shoes', on:'reveal-1', text:'Left on a window sill. Your sibling was holding them in the corridor, waiting for you.'},
 {id:'f-crown', sec:'found', n:'A dented crown', on:'reveal-2', text:'The Joker came to see a King fall, and found it didn’t help.'},
 {id:'f-scrap', sec:'found', n:'A scrap of burned card', on:'reveal-3', text:'What’s left of a name after four seals and a fire. Still warm.'},
 {id:'f-cloak', sec:'found', n:'An old cloak', on:'reveal-4', text:'You threw it down from the wall ten winters ago, to wrap your sibling in. Your sibling thinks it was his. Somebody has kept it mended.'},
 {id:'f-thread', sec:'found', n:'A spool of thread', on:'H-queenAfter', text:'Your face, unpicked from the tapestry of the four Aces. The Queen of Hearts couldn’t throw it away.'},
 {id:'f-whistle', sec:'found', n:'A tin whistle', on:'C-queenAfter', own:1, text:'The kind they give to children. The Queen of Clubs carried it in her breast pocket.'},
 {id:'y-told', sec:'you', on:'dun-J1-sibAfter', text:'Your sibling knows now. You came first, and you paid.'},
 {id:'y-end-name', sec:'you', on:'end-name', text:'One ending: you took your name back. The list still exists, and you’re the one who turns it over.'},
 {id:'y-end-fire', sec:'you', on:'end-fire', text:'One ending: you burned your name a second time, and this time it wasn’t a price. You’re {name}. It’ll do.'},
 {id:'y-end-song', sec:'you', on:'end-song', text:'One ending: two hundred and sixty-two names, a lad, a cook and yours, sung with the gates open.'},
 {id:'cr-J', sec:'road', n:'The Joker’s Stage', on:'dun-J1-enter', text:'A tent made from the flags of four courts. Everyone he ever took in lives here. There’s soup.'},
 {id:'f-deck', sec:'found', n:'A blank deck', on:'dun-J1-after', text:'Thousands of cards with nothing on them. He’d cut every one by hand.'},
 // ---- The realm: how the world works, a piece at a time (21 December 2026). on can be a Discard scene ('opening'), or a list.
 {id:'w-suits', sec:'realm', n:'The four suits', on:'opening', text:'Everyone in the realm is born under a suit: Spades, Hearts, Diamonds or Clubs. It shows in the hand you’re dealt, and it decides which court will feed you. A card with no suit belongs nowhere.'},
 {id:'w-discard', sec:'realm', n:'The Discard', on:'opening', text:'Everything the four courts throw away ends up here: broken carts, old banners, people. Nobody is sentenced to the Discard. You are simply put out of the gate, and the gate is shut behind you.'},
 {id:'w-coin', sec:'realm', n:'The Joker’s coin', on:'warden-after', text:'Tin, not silver, and stamped by hand. In the Discard it buys more than court money: soup, a blanket, a place by a fire. The courts call it worthless. The courts don’t live here.'},
 {id:'w-cult', sec:'realm', n:'The cult', on:'cultroad', text:'They wear plain white masks so the courts can’t tell who they used to be. Most were fed by the Joker once, on a bad night. They don’t call him their master. They call him the man who came back.'},
 {id:'w-aces', sec:'realm', n:'Aces', on:'deuce-after', text:'Each court has one Ace: its champion, sworn to stand on the wall. The four Aces were painted together on a tapestry in the Tide Court. An Ace’s cloak is the colour of their suit, and is never taken off on watch.'},
 {id:'w-courts', sec:'realm', n:'The four courts', on:'closing', text:'Spades keeps secrets, Hearts keeps feelings, Diamonds keeps accounts and Clubs keeps the wall. Each has a Jack at its door, a Queen who remembers and a King who decides. Each feeds its own, and only its own.'},
 {id:'w-fading', sec:'realm', n:'Fading', on:'queenAfter', own:1, text:'Sometimes a suit goes out of a person, slowly, like colour from a flag left in the sun. Nobody knows why. A fading child is the first name on a list in a bad winter, because by spring they’ll belong to no court at all.'},
 {id:'w-lists', sec:'realm', n:'The lists', on:'queenAfter', own:1, text:'In a bad winter every court sits at its long table and writes down who it can’t feed. The Queen reads the names, the King signs, and the gate does the rest. Nobody at the table has ever been on a list.'},
 {id:'w-gates', sec:'realm', n:'The night of the gates', on:'reveal-2', text:'Ten winters ago, in the hardest winter anyone remembers, three hundred people with no suit, or a fading one, knocked at all four gates. Four Kings met. Nobody said open. Every court has a reason it was right, and tells it differently.'},
 {id:'w-town', sec:'realm', n:'The Joker’s town', on:'reveal-2', text:'Before the gates there was a town in the Discard, built over twenty years by people the courts put out. It had a well, a school of sorts, and a man in motley who did the cooking. Thirty-eight of them came back from the gates.'},
 {id:'w-burning', sec:'realm', n:'Burning a name', on:'reveal-3', text:'Four royal seals and a card held in a flame. The name goes out of every letter, every stone and every memory. Held too long, the fire takes more than the name. The first time, it was held too long.'},
 {id:'w-sleep', sec:'realm', n:'Ten winters in the mud', on:'reveal-4', text:'When your name burned you fell like a dropped card, and the Discard took you the way it takes everything. You lay under it ten winters, not dead and not waking. You sat up the same week the Joker learned to do it gently.'},
 {id:'w-reshuffle', sec:'realm', n:'The Reshuffle', on:'dun-J1-enter', text:'One deck, every card blank, shuffled once. In the morning nobody has a suit, so nobody is on a list. Nobody remembers anyone, either. He has tried it on one person.'},
 {id:'w-after', sec:'realm', n:'Next winter', on:['end-name','end-fire','end-song'], text:'The lists don’t stop because the Joker lost. They stop, or they don’t, because of whoever sits at the long table next winter, and whoever stands outside the gate.'},
];
// ---- Who you’ve fought: one entry for each kind of enemy, the first time you win a fight they were in.
const FOES = {
 bandit:'Most were put out of a court for something small. They rob what comes down the road because it’s the only trade the Discard teaches, and they laugh first so nobody sees them flinch.',
 crow:'Crows that nest where the lightning falls and carry it in their feathers. The bandits feed them scraps. The crows remember who.',
 lurker:'Something that lies under the Mirefen with its mouth open, waiting for the ground to give. It is patient the way only mud is patient.',
 leech:'The Tide Court once sent its sick to the ford, for the leeches to draw out the fever. It stopped sending anyone to fetch them back.',
 imp:'Sparks that never went out after the Cinderwood burned. They eat embers and always want more, like children told there isn’t any.',
 shuffler:'A white mask and a deck that does whatever it likes. Shufflers deal for the Joker because he once dealt for them.',
 warden:'He kept the crossroads for a court once, and now keeps it for whoever pays. Lately that’s the Joker. He doesn’t say which court it was.',
 deuce:'The lowest card in the deck, and the Joker’s herald. It bowed to you like an old servant. It may have been one.',
 nightblade:'The Night Court’s knives. They’re paid in secrets, not silver, and never fight anyone they don’t already know too much about.',
 whisperer:'Every rumour in the Night Court passes a Whisperer before it’s sold. They hex with a word, because words are what they have.',
 courtthief:'Licensed to rob visitors, as long as the court takes half. Vesper was one, once, without the licence.',
 duskguard:'Armour blackened so it won’t shine. They stand where the torches would be, if the Night Court allowed torches.',
 raven:'Trained to carry messages and remember every word. In the cells they learned to say the prisoners’ names, and they still do.',
 jackS:'Guards the Night Court’s door. Someone once taught him that a door doesn’t care who’s right, and he has never found out who.',
 queenS:'Knows every secret in the realm but one, and paid to forget that one herself. She wrote it down first.',
 kingS:'He heard every voice at the gate that winter, and then fewer. He hasn’t spoken since. His clerks read out what he writes.',
 wardkeeper:'Keeper of the Cursed Ward and its list of four hundred and six names. He doesn’t choose them. He only looks after them.',
 clerk:'Keeps the queue at the Pardon Door, tidily, for a King who no longer speaks. He has never refused a petition. He files them.',
 bailiff:'Dusk Guards on the Clerk’s pay, there to see that nobody pushes in. In ten winters, nobody has reached the front.',
 tide:'Priests who call the sea up the steps to wash the pilgrims clean. The sea comes when it’s called. It doesn’t always go back.',
 heartguard:'Trained to be kind, and to keep being kind until you stop struggling. They smile the whole time they’re holding you back.',
 singer:'The Tide Court sings for everything: weddings, harvests, hangings. Ten winters ago it sang on the wall, very loudly.',
 penitent:'Pilgrims who walked into the sea to be forgiven and never walked out. They’re still waiting to hear whether it worked.',
 almoner:'Gives alms in the Tide Court’s name: a coin, a blessing, a hand on the head. The coins run out quickly. The blessings never do.',
 jackH:'Loves everyone, instantly and completely, and will break your heart if he’s asked to, crying the whole time.',
 queenH:'Unpicked your face from the tapestry of the four Aces with her own needle. She kept the thread, and thought that was the kind part.',
 kingH:'Blessed the people at the gate from the top of the wall, because it was all they could spare. He forgives everyone for what he did to them.',
 choirmaster:'Kept time on the wall that night, and had the choir sing louder so nobody would hear the gate. Then he bricked up the window.',
 fever:'Seventeen, and sent to burn the Tide Court down. She caught a fever instead, and they moved her while her nurse slept. She has been getting hotter ever since.',
 furnaceimp:'Cinder imps caught young and put to work in the Gilded forges. Paid in coal, and charged for the coal.',
 gilded:'Plate washed in gold, so that even the guards are an asset. They are insured. You aren’t.',
 assessor:'Walks the court with a ledger and prices everything it passes: a chair, a window, you. It is rarely wrong.',
 trapwright:'Builds the Gilded Court’s locks, snares and tollgates, and is paid by the catch.',
 forgehand:'Every hammer in the Gilded Court has a serial number, including the ones they hit you with.',
 jackD:'Holds a licence to steal and a receipt for one used Ace. He was sick for a week after signing it, and he’s never been sick over money before or since.',
 queenD:'The cleverest person Ash ever met. She marked the line in the ledger, and let somebody else decide what a mark means.',
 kingD:'Ran the numbers that winter: open the gates and they’d have been fine until the second week of March. He checks the sum most nights.',
 debtcollector:'Collects what the Gilded Court is owed: the materials, the labour, a charge for leaving and interest on the interest. Has never closed an account.',
 quittance:'A fire under the archive that eats records so nobody can owe. It ate the names along with the debts. It could never tell them apart.',
 conscript:'Taken at fourteen and given a spear, a number and a place on the wall. Most never get a second thing to stand on.',
 briarknight:'Armour grown rather than forged: briar trained over iron until it bites whoever grabs it. The knights don’t complain. It’s in the oath.',
 speaker:'Priests who speak to the forest for the court. Lately the forest has started answering back.',
 hound:'Bred from wolves and kept on the forest floor until roots grew through them. They track by scent, and by what the trees tell them.',
 siegehand:'Crews for the Briar Court’s engines. Nobody has ever attacked the Briar Court. They drill every morning anyway.',
 jackC:'Has stood at the same post for years, and written one lie in his report, for Brannoc.',
 queenC:'Held the gate that winter, by her order and in her voice. She hasn’t slept a night through since, and would give the order again.',
 kingC:'The first one honest enough to call you Ace. He has waited ten winters for someone to come and hit him for the vote nobody took.',
 axemaster:'Has never missed a quota, or looked up. The King wants gates, and gates want oak.',
 ladonwatch:'Jem. On watch with Brannoc the night the side door opened. They hanged him for it, and he stayed at his post.',
 petitioner:'People who waited at a court’s door for mercy until the Joker came by with soup. They aren’t sure about the Reshuffle. They owe him.',
 thesibling:'Twelve when your court wrote the list. Grown now, behind a small white mask. Fights with your guard, weight on the back foot, left hand high, and can’t remember who taught them.',
 thejoker:'Born without a suit and put out of the gate at six. He says two hundred and sixty-two names every night, then mends things until morning.',
};
// ---- Companions grow: more about each one, after the second King they’ve met (kings: 2) and after any ending (end: 1).
const GROW = [
 {who:'maren', kings:2, text:'Keeps a list of everyone she has patched up since the Tide Court threw her out. It’s long. She reads it when she can’t sleep, the way other people count sheep.'},
 {who:'maren', end:1, text:'Went back to the Tide Court and asked for her old ward. They gave it to her. She keeps one bed made every night for whoever turns up.'},
 {who:'ash', kings:2, text:'Writes everything down, then burns the pages that would hurt someone if they were found. Ash has started keeping the ashes in a tin.'},
 {who:'ash', end:1, text:'Is writing the history of the ten winters, with the names in and the debts out. Says it will take a lifetime, and seems pleased about it.'},
 {who:'brannoc', kings:2, text:'Sleeps sitting up, facing the door. Has never once said he’s proud of you, and has started standing a little in front of you in every fight.'},
 {who:'brannoc', end:1, text:'Took the bricks out of the postern himself, one at a time. There’s a bench there now, and a lantern, and he sits the first watch.'},
 {who:'vesper', kings:2, text:'Picks every lock you pass and leaves most of them as they were. Calls it practice. It’s a way of checking that every door still opens.'},
 {who:'vesper', end:1, text:'Still steals. Mostly bread, from people with too much, for people with none. The Night Court has a warrant out for a stranger with no name.'},
 {who:'morrow', kings:2, text:'Can see the hole where your name was, and talks to it when you seem to be asleep. Kindly, as if it might come back if it’s spoken to.'},
 {who:'morrow', end:1, text:'Has stopped laying curses. People come to have them lifted instead. It turns out to be the same work, done backwards.'},
 {who:'lark', kings:2, text:'Hums the new song on the road, and stops whenever anyone notices. The tune changes a little after every court.'},
 {who:'lark', end:1, text:'Sings in the Discard now, on the coldest night, with whoever comes. Nobody has to sing louder than anyone else.'},
 {who:'tamsin', kings:2, text:'Takes apart anything left lying about and puts it back better. Every buckle in the party now has a quick release, so nobody can be chained up again.'},
 {who:'tamsin', end:1, text:'Is building a gate that only opens from the outside. Nobody is sure what it’s for yet. Tamsin says that’s the point.'},
 {who:'rowan', kings:2, text:'Talks to every tree you pass and reports back: mostly complaints, some gossip, and once a warning that turned out to be right.'},
 {who:'rowan', end:1, text:'Has started a wood in the Discard, where nothing grew. The saplings are doing very well. They are, Rowan reports, extremely angry.'},
];
return {COURTS, REVEALS, DUNS, ENDS, JOURNAL, FOES, GROW};
})();
