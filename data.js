/* SPACE EXPLORER — content data. Concept and design by Suganti Veerapandian.
   Facts checked against NASA Science, NASA Space Place, USGS and ESA (see REFS). */
window.SE = window.SE || {};
(function(){
const P = {
  mercury:{name:'Mercury',say:'MER-kyoo-ree',n:1,dia:4879,xE:0.38,tDay:430,tNight:-180,tAvg:167,au:0.39,year:'88 days',yearD:88,dayH:1408,moons:0,moonTxt:'no moons',rings:false,storm:false,type:'rocky',
    color:'#a9a39b',atm:'Almost no air at all, so heat escapes at night.',
    special:['Closest planet to the Sun','Smallest planet','Covered in craters'],
    facts:['A year on Mercury is only 88 Earth days.','Daytime: about 430°C. Night: about −180°C.','It is only a little bigger than our Moon.']},
  venus:{name:'Venus',say:'VEE-nus',n:2,dia:12104,xE:0.95,tAvg:465,au:0.72,year:'225 days',yearD:225,dayH:5832,moons:0,moonTxt:'no moons',rings:false,storm:false,type:'rocky',
    color:'#e3c27a',atm:'Very thick air, mostly carbon dioxide, with clouds of acid.',
    special:['Hottest planet','Thick yellow clouds','Spins backwards'],
    facts:['Venus is about the same size as Earth.','Its surface is about 465°C — hot enough to melt lead.','Venus spins the opposite way to most planets.']},
  earth:{name:'Earth',say:'URTH',n:3,dia:12756,xE:1,tAvg:15,au:1,year:'365 days',yearD:365.25,dayH:24,moons:1,moonTxt:'one Moon',rings:false,storm:false,type:'rocky',
    color:'#3d7bd9',atm:'Air with oxygen that we breathe.',
    special:['Our home','Liquid water on its surface','Life lives here'],
    facts:['Most of Earth is covered by oceans.','Earth spins once every day: that makes day and night.','Earth goes around the Sun once a year.']},
  mars:{name:'Mars',say:'MARZ',n:4,dia:6792,xE:0.53,tAvg:-65,au:1.52,year:'687 days',yearD:687,dayH:24.6,moons:2,moonTxt:'two small moons: Phobos and Deimos',rings:false,storm:false,type:'rocky',
    color:'#c8643a',atm:'Very thin air, mostly carbon dioxide.',
    special:['The Red Planet','Giant volcano Olympus Mons','Huge canyon Valles Marineris'],
    facts:['Mars is red because its dust has rusty iron in it.','Olympus Mons is about two and a half times as tall as Mount Everest.','Robot rovers explore Mars today.']},
  jupiter:{name:'Jupiter',say:'JOO-pih-ter',n:5,dia:142984,xE:11.2,tAvg:-110,au:5.2,year:'about 12 years',yearD:4333,dayH:9.9,moons:100,moonTxt:'more than 100 known moons',rings:true,faint:true,storm:true,type:'gas giant',
    color:'#d3a77a',atm:'Thick clouds of gas, mostly hydrogen and helium. No solid ground.',
    special:['Biggest planet','The Great Red Spot storm','A gas giant'],
    facts:['More than 1,000 Earths could fit inside Jupiter.','The Great Red Spot is a storm bigger than Earth.','A day on Jupiter is only about 10 hours.']},
  saturn:{name:'Saturn',say:'SAT-urn',n:6,dia:120536,xE:9.4,tAvg:-140,au:9.58,year:'about 29 years',yearD:10759,dayH:10.7,moons:280,moonTxt:'more than 280 known moons, the most of any planet',rings:true,storm:false,type:'gas giant',
    color:'#e6cf91',atm:'Gas clouds, mostly hydrogen and helium. No solid ground.',
    special:['Bright beautiful rings','Rings made of ice and rock','The most moons'],
    facts:['Saturn’s rings are made of billions of pieces of ice and rock.','Some pieces are as small as sand, some as big as a house.','Saturn has more known moons than any other planet.']},
  uranus:{name:'Uranus',say:'YOOR-uh-nus',n:7,dia:51118,xE:4,tAvg:-195,au:19.2,year:'about 84 years',yearD:30687,dayH:17.2,moons:29,moonTxt:'29 known moons',rings:true,faint:true,storm:false,type:'ice giant',
    color:'#9fe3e8',atm:'Cold gases. Methane makes it look blue-green.',
    special:['Spins on its side','An ice giant','Faint rings'],
    facts:['Uranus is tipped over, so it rolls around the Sun like a ball.','It has the coldest temperatures ever measured on a planet in our Solar System.','It is about 4 times wider than Earth.']},
  neptune:{name:'Neptune',say:'NEP-toon',n:8,dia:49528,xE:3.9,tAvg:-200,au:30.05,year:'about 165 years',yearD:60190,dayH:16.1,moons:16,moonTxt:'16 known moons, including Triton',rings:true,faint:true,storm:false,type:'ice giant',
    color:'#3b5fe0',atm:'Cold gases with the fastest winds in the Solar System.',
    special:['Farthest planet from the Sun','Super-fast winds','Big moon Triton'],
    facts:['Winds on Neptune can blow faster than 2,000 km per hour.','Triton orbits Neptune backwards.','One trip around the Sun takes about 165 years.']}
};
SE.P = P;
SE.ORDER = ['mercury','venus','earth','mars','jupiter','saturn','uranus','neptune'];
SE.MNEMONIC = ['My','Very','Excited','Monkey','Jumps','Straight','Under','Night'];

/* q helper: {q, opts:[text or {t,img}], a:index, why, topic} */
const PQ = {
  mercury:[
    {q:'Which planet is closest to the Sun?',opts:['Mercury','Neptune','Earth'],a:0,why:'Mercury is planet number one, closest to the Sun.'},
    {q:'What are the little holes on Mercury called?',opts:['Craters','Puddles','Windows'],a:0,why:'Space rocks crashed into Mercury and made craters.'},
    {q:'Is Mercury the smallest planet?',opts:['Yes','No'],a:0,why:'Yes! Mercury is the smallest planet.'}],
  venus:[
    {q:'Which planet is the hottest?',opts:['Venus','Mercury','Neptune'],a:0,why:'Venus is the hottest, because its thick clouds trap the heat like a blanket.'},
    {q:'What covers Venus?',opts:['Thick clouds','Ice cream','Trees'],a:0,why:'Thick yellow clouds cover Venus.'},
    {q:'Does Venus have a moon?',opts:['Yes','No'],a:1,why:'Venus has no moons.'}],
  earth:[
    {q:'Which planet do we live on?',opts:['Earth','Mars','Jupiter'],a:0,why:'Earth is our home!'},
    {q:'How many moons does Earth have?',opts:['One','Two','None'],a:0,why:'Earth has one Moon.'},
    {q:'What makes day and night?',opts:['Earth spinning','The Sun turning off','Clouds'],a:0,why:'Earth spins. When our side faces the Sun, it is day.'}],
  mars:[
    {q:'Which planet is called the Red Planet?',opts:['Mars','Venus','Uranus'],a:0,why:'Rusty red dust makes Mars red.'},
    {q:'What is Olympus Mons?',opts:['A giant volcano','A moon','A river'],a:0,why:'Olympus Mons is a giant volcano on Mars.'},
    {q:'How many moons does Mars have?',opts:['Two','One','Ten'],a:0,why:'Mars has two small moons, Phobos and Deimos.'}],
  jupiter:[
    {q:'Which is the biggest planet?',opts:['Jupiter','Earth','Mercury'],a:0,why:'Jupiter is the biggest planet of all.'},
    {q:'What is the Great Red Spot?',opts:['A giant storm','A red sea','A volcano'],a:0,why:'It is a huge storm, bigger than Earth.'},
    {q:'Can you stand on Jupiter?',opts:['No, it has no solid ground','Yes, it is rocky'],a:0,why:'Jupiter is a gas giant. There is no solid ground to stand on.'}],
  saturn:[
    {q:'Which planet has big bright rings?',opts:['Saturn','Mars','Venus'],a:0,why:'Saturn has the biggest, brightest rings.'},
    {q:'What are Saturn’s rings made of?',opts:['Ice and rock','Gold','Candy'],a:0,why:'Billions of pieces of ice and rock.'},
    {q:'Is Saturn a gas giant?',opts:['Yes','No'],a:0,why:'Yes! Saturn is a gas giant, like Jupiter.'}],
  uranus:[
    {q:'Which planet spins on its side?',opts:['Uranus','Earth','Mercury'],a:0,why:'Uranus is tipped over and rolls like a ball.'},
    {q:'Is Uranus hot or very cold?',opts:['Very cold','Very hot'],a:0,why:'Uranus is very, very cold.'},
    {q:'Uranus is an…',opts:['Ice giant','Rocky planet','Star'],a:0,why:'Uranus is an ice giant.'}],
  neptune:[
    {q:'Which planet is farthest from the Sun?',opts:['Neptune','Mercury','Mars'],a:0,why:'Neptune is planet number eight, the farthest.'},
    {q:'What is Neptune famous for?',opts:['Super-fast winds','Hot lava','Being red'],a:0,why:'Neptune has the fastest winds in the Solar System.'},
    {q:'What is the name of Neptune’s big moon?',opts:['Triton','Titan','Phobos'],a:0,why:'Triton is Neptune’s big moon. It goes around backwards!'}]
};
SE.PQ = PQ;

/* ---------- MISSIONS ---------- */
SE.MISSIONS = [
{ id:'m1', title:'Discover the Universe', part:'Nose cone', badge:'Space Beginner', color:'#8a7cff',
  expect:['What space is','What stars, planets and moons are','What a galaxy is','How big the universe is'],
  outcome:['I can say what space is','I can tell a star from a planet','I know a moon goes around a planet','I know we live in the Milky Way galaxy'],
  intro:'Mission one. Discover the Universe. Out there, beyond our sky, is a place so big that no one has ever seen all of it. Let’s find out what is out there.',
  steps:[
   {id:'space',title:'What is space?',scene:'space',
    say:'Space is the huge place beyond our Earth’s sky. It is dark and quiet, and it is full of amazing things: stars, planets and moons. Space is so big that nobody can see all of it!',
    compare:'Space is like a giant dark ocean, and Earth is like a little boat floating in it.',
    hint:'Drag to look around. Pinch or scroll to zoom.',
    q:[{q:'Is space very big or very small?',opts:['Very big','Very small'],a:0,why:'Space is so big, nobody can see all of it!',topic:'space'}]},
   {id:'universe',title:'What is the universe?',scene:'universe',
    say:'The universe is everything there is. All of space, all the stars, all the planets… and you too!',
    compare:'If space is the ocean, the universe is every ocean, every boat and every fish, all together.',
    q:[{q:'Is Earth part of the universe?',opts:['Yes','No'],a:0,why:'Yes! Everything is part of the universe, even you.',topic:'space'}]},
   {id:'stars',title:'What are stars?',scene:'stars',
    say:'Stars are giant balls of very hot, glowing gas. They make their own light. They look tiny because they are very, very far away. Blue-white stars are the hottest. Orange and red stars are cooler.',
    compare:'A street light far away looks tiny, but up close it is big and bright.',
    q:[{q:'Do stars make their own light?',opts:['Yes','No'],a:0,why:'Yes! Stars glow with their own light.',topic:'stars'}]},
   {id:'planet',title:'What is a planet?',scene:'planets3',
    say:'A planet is a big, round world that travels around a star. Planets do not make their own light. They shine because sunlight bounces off them.',
    compare:'A planet goes around the Sun like you running in circles around a tree.',
    q:[{q:'What does a planet travel around?',opts:['A star','A cloud','A tree'],a:0,why:'Planets travel around a star. Our planets go around the Sun.',topic:'planet'}]},
   {id:'moon',title:'What is a moon?',scene:'earthmoon',
    say:'A moon is a smaller world that travels around a planet. Earth has one Moon. The Moon does not make light. It shines because sunlight bounces off it.',
    compare:'The Moon follows Earth around, like a puppy following you in the park.',
    q:[{q:'What does a moon travel around?',opts:['A planet','A star','A rocket'],a:0,why:'A moon travels around a planet.',topic:'moon'}]},
   {id:'galaxy',title:'What is a galaxy?',scene:'galaxy',
    say:'A galaxy is a giant family of stars, gas and dust, all spinning together. Our galaxy is called the Milky Way. It has billions of stars, and our Sun is just one of them!',
    compare:'If one star were one grain of sand, a galaxy would be a whole beach.',
    q:[{q:'What is our galaxy called?',opts:['The Milky Way','The Sun Way','The Star Road'],a:0,why:'We live in the Milky Way galaxy.',topic:'galaxy'}]},
   {id:'sun',title:'What is the Sun?',scene:'sunclose',
    say:'The Sun is a star! It is the closest star to Earth. It gives us light and warmth. The Sun is so big that about one hundred and nine Earths could sit side by side across it.',
    compare:'The Sun is like a giant campfire that keeps Earth warm, but much, much bigger.',
    q:[{q:'Is the Sun a star or a planet?',opts:['A star','A planet'],a:0,why:'The Sun is a star.',topic:'sun'}]},
   {id:'ss',title:'What is the Solar System?',scene:'solar',
    say:'The Solar System is the Sun and everything that travels around it: eight planets, their moons, and lots of space rocks. The Sun is in the middle.',
    compare:'It is like a family: the Sun is in the middle, and the planets go around it.',
    hint:'Tap a planet to hear its name.',
    q:[{q:'What is in the middle of our Solar System?',opts:['The Sun','The Moon','Earth'],a:0,why:'The Sun is at the centre.',topic:'solarsystem'}]},
   {id:'zoom',title:'Zoom out into the universe',scene:'zoom',activity:'zoom',
    say:'Now, let’s zoom out! Tap the big button to fly from you, to Earth, to the Solar System, to our galaxy, and out into the universe.',
    act:{type:'order',q:'Tap them from smallest to biggest!',items:['Earth','Solar System','Milky Way galaxy','Universe'],topic:'scale',
      why:'Earth is inside the Solar System. The Solar System is inside the Milky Way. The Milky Way is one of many galaxies in the universe.'}}
  ]},
{ id:'m2', title:'Meet the Sun and Eight Planets', part:'Wings', badge:'Planet Explorer', color:'#ffb63d',
  expect:['The Sun is a star','How day and night happen','The eight planets and their order','What makes each planet special'],
  outcome:['I can name all eight planets in order','I can say one special thing about each planet','I know the Sun is a star','I know Earth’s spin makes day and night'],
  intro:'Mission two. Meet the Sun and the eight planets. Eight worlds, each one different. Let’s visit them all.',
  steps:[
   {id:'overview',title:'Our Solar System',scene:'solar',
    say:'Here is our Solar System. The Sun sits in the middle. Eight planets travel around it on paths called orbits. Tap any planet to fly to it.',
    hint:'Try the “Real distances” button to see how far apart the planets really are.'},
   {id:'sunclose',title:'The Sun up close',scene:'sunclose',
    say:'This is our star, the Sun. It is a giant ball of glowing hot gas. Look for the dark sunspots, and the huge loops of glowing gas called prominences. Sometimes the Sun makes a sudden bright flash called a solar flare.',
    q:[{q:'The Sun is a…',opts:['Star','Planet','Moon'],a:0,why:'The Sun is a star, at the centre of our Solar System.',topic:'sun'}]},
   {id:'sunsafe',title:'Be safe with the Sun',scene:'sunclose',safety:true,
    say:'Very important, explorer! Never look straight at the Sun. Not with your eyes, not with sunglasses, and never with binoculars or a telescope. The Sun is so bright it can hurt your eyes. Scientists use special safe filters. You can watch the Sun safely by looking at shadows instead.',
    q:[{q:'Is it safe to look straight at the Sun?',opts:['No, never','Yes, always'],a:0,why:'Never look straight at the Sun. It can hurt your eyes.',topic:'sun'}]},
   {id:'daynight',title:'Day and night',scene:'daynight',
    say:'Earth spins like a top. When your side of Earth faces the Sun, it is daytime. When Earth turns you away from the Sun, it is night. Watch the little pin: that is you!',
    hint:'Drag Earth, or press Spin.',
    q:[{q:'What makes day and night?',opts:['Earth spinning','The Sun switching off','The Moon'],a:0,why:'Earth spins once every day. That makes day and night.',topic:'daynight'}]},
   {id:'shadows',title:'Sunlight and shadows',scene:'shadows',
    say:'Sunlight warms the Earth and makes shadows. Move the Sun across the sky with the slider. When the Sun is low, shadows are long. When the Sun is high, shadows are short.',
    q:[{q:'When the Sun is high in the sky, shadows are…',opts:['Short','Long'],a:0,why:'A high Sun makes short shadows.',topic:'sun'}]},
   ...SE.ORDER.map(k=>({id:k,title:P[k].name,scene:'planet',planet:k,planetStep:true})),
   {id:'order',title:'Planet order game',scene:'solar',activity:'mnemonic',
    say:'Now let’s remember the planets in order, with a silly sentence! My Very Excited Monkey Jumps Straight Under Night. Each word starts with the same letter as a planet!'},
   {id:'compare',title:'Planet comparison lab',scene:'compare',activity:'compare',
    say:'Welcome to the comparison lab! Pick two planets, and I will tell you which one is bigger, hotter and closer to the Sun.'},
   {id:'find3d',title:'Find it in 3D',scene:'solar',activity:'find3d',
    say:'Explorer test! I will name a planet. Find it in space and tap it.'}
  ]},
{ id:'m3', title:'Explore Planet Earth', part:'Windows', badge:'Earth Explorer', color:'#3fb6ff',
  expect:['What Earth looks like from space','Why Earth is special','Earth’s air blanket','How Earth and the Moon move'],
  outcome:['I can say three things that make Earth special','I know Earth has one Moon','I know Earth goes around the Sun once a year'],
  intro:'Mission three. Planet Earth. Of all the worlds we have seen, only one is home.',
  steps:[
   {id:'earthclose',title:'Our blue planet',scene:'planet',planet:'earth',noQuiz:true,
    say:'This is Earth, our home. The blue parts are oceans. The green and brown parts are land, called continents. The white swirls are clouds. Most of Earth is covered with water!',
    hint:'Spin Earth with your finger and zoom in close.'},
   {id:'air',title:'Earth’s air blanket',scene:'planet',planet:'earth',noQuiz:true,glow:true,
    say:'Look at the thin blue glow around Earth. That is the atmosphere: a blanket of air. It gives us air to breathe, and it keeps Earth warm, like a cosy blanket.',
    q:[{q:'What is the atmosphere?',opts:['A blanket of air','A big ocean','A mountain'],a:0,why:'The atmosphere is the air around Earth.',topic:'atmosphere'}]},
   {id:'life',title:'Just right for life',scene:'planet',planet:'earth',noQuiz:true,
    say:'Earth is special. It has liquid water, air to breathe, and just the right warmth from the Sun. That is why plants, animals and people can live here. As far as we know, Earth is the only planet with life.',
    q:[{q:'Which of these does Earth have?',opts:['Liquid water and air','Rings and no air','No water at all'],a:0,why:'Earth has liquid water and air, so life can live here.',topic:'earth'}]},
   {id:'orbit',title:'Earth, Moon and Sun',scene:'earthsun',
    say:'Earth goes all the way around the Sun once every year. That is three hundred and sixty five days. And the Moon goes around Earth about once a month. Here it is sped up!',
    q:[{q:'How long does Earth take to go around the Sun?',opts:['One year','One day','One hour'],a:0,why:'One trip around the Sun takes one year.',topic:'earth'}]}
  ]},
{ id:'m4', title:'Travel Inside Earth’s Core', part:'Engine', badge:'Core Explorer', color:'#ff7a2e',
  expect:['Earth has four main layers','The name of each layer','What each layer is like','Their order from outside to inside'],
  outcome:['I can name the crust, mantle, outer core and inner core','I can put the layers in order','I know we live on the crust','I know the inner core is solid metal'],
  intro:'Mission four. Journey to the centre of the Earth. Beneath your feet lies a hidden world of hot rock and glowing metal. Hold on tight.',
  steps:[
   {id:'open',title:'Take me inside Earth!',scene:'core',coreMode:'closed',activity:'openEarth',
    say:'Here is Earth. It looks calm on the outside. But what is inside? Press the big button: Take me inside Earth!'},
   {id:'crust',title:'Layer 1: The crust',scene:'core',layer:0,
    say:'This is the crust, Earth’s outside layer. We live on the crust! Mountains, oceans, cities and your home are all on it. The crust is hard rock, and it is very thin compared with the other layers, like the skin of an apple.',
    compare:'Like the thin skin of an apple, but made of hard rock!',
    q:[{q:'Which layer do we live on?',opts:['The crust','The inner core','The mantle'],a:0,why:'We live on the crust, Earth’s outside layer.',topic:'crust'}]},
   {id:'mantle',title:'Layer 2: The mantle',scene:'core',layer:1,
    say:'Under the crust is the mantle. It is the thickest layer. It is made of very hot rock. The rock is solid, but over millions of years it moves very, very slowly, like thick toothpaste. These slow movements push the big pieces of crust around.',
    compare:'Like super-thick toothpaste that moves very, very slowly.',
    q:[{q:'Which is the thickest layer?',opts:['The mantle','The crust'],a:0,why:'The mantle is Earth’s thickest layer.',topic:'mantle'}]},
   {id:'outer',title:'Layer 3: The outer core',scene:'core',layer:2,
    say:'Deeper still is the outer core. It is liquid metal, mostly iron and nickel, and it is extremely hot. As the liquid metal swirls, it makes Earth’s magnetic field, an invisible shield that helps protect us from some tiny particles from space.',
    compare:'Like a huge pot of swirling, melted metal.',
    q:[{q:'The outer core is made of…',opts:['Liquid metal','Ice','Sand'],a:0,why:'The outer core is liquid iron and nickel.',topic:'outercore'}]},
   {id:'inner',title:'Layer 4: The inner core',scene:'core',layer:3,
    say:'At the very centre is the inner core. It is a ball of iron and nickel, about as hot as the surface of the Sun! But it is solid, not liquid. Why? Because all the layers above squeeze it so hard that the metal cannot melt.',
    compare:'Like a snowball squeezed so tight it turns into hard ice.',
    q:[{q:'Is the inner core solid or liquid?',opts:['Solid','Liquid'],a:0,why:'Huge pressure keeps the inner core solid.',topic:'innercore'}]},
   {id:'explode',title:'Take Earth apart',scene:'core',coreMode:'explode',
    say:'Let’s take Earth apart! Use the buttons to separate the layers, hide and show them, and turn them around.'},
   {id:'build',title:'Build Earth again',scene:'core',coreMode:'explode',activity:'buildEarth',
    say:'Now put Earth back together! Tap the layers from the outside to the inside.'}
  ]},
{ id:'m5', title:'Explore the Atmosphere and Weather', part:'Antenna', badge:'Weather Watcher', color:'#58e0b0',
  expect:['The five layers of air above us','What makes rain, wind and lightning','How water travels in the water cycle'],
  outcome:['I can name the layer where weather happens','I can explain why rain falls','I can put the water cycle in order'],
  intro:'Mission five. Above us, an ocean of air. Clouds, wind, rain and lightning. Let’s explore the sky.',
  steps:[
   {id:'layers',title:'Layers of the sky',scene:'atmo',activity:'atmoLayers',
    say:'The atmosphere has five layers. Tap each one to explore it. We live at the bottom, in the troposphere, where all our weather happens.',
    q:[{q:'In which layer does our weather happen?',opts:['Troposphere','Exosphere'],a:0,why:'Clouds, rain and wind happen in the troposphere, the lowest layer.',topic:'atmosphere'}]},
   {id:'weather',title:'Weather simulator',scene:'weather',activity:'weather',
    say:'This is the weather simulator! Tap a button to change the weather. Remember, it is only pictures and sounds on the screen: it cannot make real rain or wind.'},
   {id:'water',title:'The water cycle',scene:'watercycle',activity:'watercycle',
    say:'Water goes on a never-ending journey. Watch! The Sun warms the sea, and water floats up as invisible vapour. That is evaporation. High up, it cools and makes clouds. That is condensation. Drops get heavy and fall as rain. That is precipitation. Water flows back to the sea. That is collection. And it starts again!',
    act:{type:'order',q:'Put the water cycle in order!',items:['Evaporation','Condensation','Precipitation','Collection'],topic:'watercycle',
      why:'Water goes up, makes clouds, falls as rain, and collects in the sea.'}},
   {id:'wmatch',title:'Match the weather',scene:'weather',activity:'weatherMatch',say:'Let’s play! Look at the weather, and tap its name.'}
  ]},
{ id:'m6', title:'Discover the Moon and Space Objects', part:'Boosters', badge:'Moon Walker', color:'#c9d3e6',
  expect:['Why the Moon seems to change shape','Moon craters','Asteroids, comets, meteors and meteorites'],
  outcome:['I know the Moon shines with reflected sunlight','I can name some Moon phases','I can tell a comet from an asteroid'],
  intro:'Mission six. The Moon and the travellers of space. Rocks, ice and shooting stars. Let’s go.',
  steps:[
   {id:'moonclose',title:'Our Moon',scene:'moonclose',
    say:'This is our Moon. It is made of rock, and it is covered with craters, made when space rocks crashed into it long ago. The Moon has no air and no weather, so the craters stay for a very long time.',
    q:[{q:'How does the Moon shine?',opts:['Sunlight bounces off it','It makes its own light'],a:0,why:'The Moon reflects sunlight.',topic:'moon'}]},
   {id:'phases',title:'Moon phases',scene:'phases',activity:'phases',
    say:'The Moon seems to change shape, but it is always round! As the Moon goes around Earth, we see different amounts of its sunny side. These shapes are called phases. Move the slider to watch.',
    q:[{q:'When we see the whole sunny side, it is a…',opts:['Full Moon','New Moon'],a:0,why:'A Full Moon shows us all of the sunny side.',topic:'moon'}]},
   {id:'land',title:'Land on the Moon',scene:'moonland',activity:'land',
    say:'Prepare to land! Press the Land button. When we are down, look up into the black sky. Can you see Earth? Earth is about four times wider than the Moon.'},
   {id:'objects',title:'Space travellers',scene:'objects',activity:'objects',
    say:'Space has other travellers too. Tap each button to meet them: an asteroid, a comet, a meteor and a meteorite.',
    q:[{q:'Which one has a long glowing tail?',opts:['A comet','An asteroid'],a:0,why:'Comets are icy. Near the Sun, they grow long glowing tails.',topic:'objects'},
       {q:'A rock that lands on the ground is a…',opts:['Meteorite','Comet'],a:0,why:'A space rock that reaches the ground is a meteorite.',topic:'objects'}]}
  ]},
{ id:'m7', title:'Become a Junior Space Scientist', part:'Golden fins', badge:'Junior Space Scientist', color:'#ffd84a', challenge:true,
  expect:['Show what you have learned','Five levels, from Space Beginner to Space Scientist'],
  outcome:['I passed the Space Explorer Challenge','I can explain space ideas like a little scientist'],
  intro:'The final mission. The Space Explorer Challenge. Five levels. Show what you have discovered, explorer.',
  steps:[]}
];

/* ---------- FINAL CHALLENGE (5 levels) ---------- */
const img = k=>({t:P[k].name,img:k});
SE.LEVELS = [
 {name:'Space Beginner',qs:[
  {q:'What is space?',opts:['The huge place beyond our sky','A box in my room','The bottom of the sea'],a:0,why:'Space is the huge place beyond our sky.',topic:'space'},
  {q:'What is a planet?',opts:['A big round world that goes around a star','A tiny light in a lamp'],a:0,why:'A planet is a big round world that goes around a star.',topic:'planet'},
  {q:'Which one makes its own light?',opts:['A star','A planet','A moon'],a:0,why:'Stars make their own light.',topic:'stars'},
  {q:'True or false: the Sun is a star.',opts:['True','False'],a:0,why:'True! The Sun is our closest star.',topic:'sun'}]},
 {name:'Planet Explorer',qs:[
  {type:'order',q:'Tap the planets in order from the Sun!',items:SE.ORDER.map(k=>P[k].name),imgs:SE.ORDER,topic:'order',why:'My Very Excited Monkey Jumps Straight Under Night!'},
  {q:'Tap the planet with big bright rings.',opts:['saturn','mars','earth'].map(img),a:0,why:'Saturn has the biggest rings.',topic:'saturn'},
  {q:'Which planet is the biggest?',opts:['jupiter','mercury','venus'].map(img),a:0,why:'Jupiter is the biggest planet.',topic:'jupiter'},
  {q:'Which planet is the smallest?',opts:['mercury','neptune','saturn'].map(img),a:0,why:'Mercury is the smallest planet.',topic:'mercury'},
  {q:'Which planet is called the Red Planet?',opts:['mars','uranus','jupiter'].map(img),a:0,why:'Mars is the Red Planet.',topic:'mars'},
  {type:'tap3d',q:'Find Neptune in space and tap it!',target:'neptune',topic:'neptune',why:'Neptune is the farthest planet, number eight.'}]},
 {name:'Earth Expert',qs:[
  {q:'What makes Earth special?',opts:['It has liquid water and life','It has the biggest rings','It is the hottest planet'],a:0,why:'Earth has liquid water, air and life.',topic:'earth'},
  {q:'What is the atmosphere?',opts:['The air around Earth','The middle of Earth'],a:0,why:'The atmosphere is the blanket of air around Earth.',topic:'atmosphere'},
  {q:'What makes day and night?',opts:['Earth spinning','The Moon blocking the Sun'],a:0,why:'Earth spins: our side faces the Sun, then turns away.',topic:'daynight'},
  {q:'What is the Moon?',opts:['A rocky world that goes around Earth','A small star'],a:0,why:'The Moon is a rocky world that goes around Earth.',topic:'moon'}]},
 {name:'Earth’s Inner World',qs:[
  {type:'order',q:'Tap Earth’s layers from the outside to the centre!',items:['Crust','Mantle','Outer core','Inner core'],topic:'layers',why:'Crust, mantle, outer core, inner core.'},
  {q:'Which layer do we live on?',opts:['Crust','Outer core','Inner core'],a:0,why:'We live on the crust.',topic:'crust'},
  {q:'The mantle is…',opts:['The thickest layer, made of hot rock','A thin layer of water'],a:0,why:'The mantle is the thickest layer, made of very hot rock that moves slowly.',topic:'mantle'},
  {q:'Which layer is liquid metal?',opts:['Outer core','Crust','Inner core'],a:0,why:'The outer core is liquid iron and nickel.',topic:'outercore'},
  {q:'Why is the inner core solid, even though it is so hot?',opts:['It is squeezed very hard','It is made of ice'],a:0,why:'Huge pressure from all the layers above keeps it solid.',topic:'innercore'}]},
 {name:'Space Scientist',qs:[
  {q:'Which one has a glowing tail?',opts:['Comet','Asteroid','Meteorite'],a:0,why:'Comets are icy and grow tails near the Sun.',topic:'objects'},
  {q:'A shooting star in the sky is really a…',opts:['Meteor','Planet','Comet'],a:0,why:'A meteor is a space rock burning up in our air.',topic:'objects'},
  {type:'order',q:'Put the water cycle in order!',items:['Evaporation','Condensation','Precipitation','Collection'],topic:'watercycle',why:'Up, cloud, rain, collect.'},
  {q:'Where does our weather happen?',opts:['Troposphere','Inner core','On the Moon'],a:0,why:'Weather happens in the troposphere.',topic:'weather'},
  {q:'Why is the Sun important?',opts:['It gives us light and warmth','It gives us rain'],a:0,why:'Plants, animals and people need the Sun’s light and warmth.',topic:'sun'},
  {q:'Our Solar System is inside which galaxy?',opts:['The Milky Way','The Moon'],a:0,why:'Our Solar System is in the Milky Way galaxy.',topic:'galaxy'}]}
];

SE.TOPICS = {space:'What space is',stars:'Stars',planet:'What a planet is',moon:'The Moon',galaxy:'Galaxies',sun:'The Sun',solarsystem:'The Solar System',scale:'Size of the universe',
 daynight:'Day and night',order:'Planet order',earth:'Earth',atmosphere:'Atmosphere',crust:'Crust',mantle:'Mantle',outercore:'Outer core',innercore:'Inner core',layers:'Order of Earth’s layers',
 weather:'Weather',watercycle:'Water cycle',objects:'Asteroids, comets and meteors',
 mercury:'Mercury',venus:'Venus',mars:'Mars',jupiter:'Jupiter',saturn:'Saturn',uranus:'Uranus',neptune:'Neptune'};

SE.LAYERS = [
 {k:'crust',name:'Crust',color:'#8b5a35',state:'Solid rock',thick:'5 to 70 km thick',temp:'Cool on top, hotter deeper down',r:[0.94,1.0],realR:[6336,6371]},
 {k:'mantle',name:'Mantle',color:'#d9541e',state:'Hot solid rock that flows very slowly',thick:'about 2,900 km thick',temp:'about 1,000°C to 3,700°C',r:[0.546,0.94],realR:[3480,6336]},
 {k:'outer',name:'Outer core',color:'#ffa51f',state:'Liquid iron and nickel',thick:'about 2,200 km thick',temp:'about 4,000°C to 5,000°C',r:[0.19,0.546],realR:[1220,3480]},
 {k:'inner',name:'Inner core',color:'#ffe26a',state:'Solid iron and nickel',thick:'about 1,220 km from edge to centre',temp:'about 5,200°C, close to the Sun’s surface',r:[0,0.19],realR:[0,1220]}
];

SE.ATMO = [
 {name:'Troposphere',h:'0–12 km',say:'The troposphere is the bottom layer, where we live. All our weather happens here: clouds, rain, wind and storms. Aeroplanes fly near its top.',color:'#7fc8ff'},
 {name:'Stratosphere',h:'12–50 km',say:'The stratosphere is next. It holds the ozone layer, which works like sunscreen for Earth and blocks a lot of harmful sunlight.',color:'#5c9be8'},
 {name:'Mesosphere',h:'50–85 km',say:'The mesosphere is very cold. Most space rocks burn up here, and make shooting stars!',color:'#4466c9'},
 {name:'Thermosphere',h:'85–600 km',say:'The thermosphere is where the beautiful auroras glow, and where the International Space Station flies around Earth.',color:'#4a3fa8'},
 {name:'Exosphere',h:'600–10,000 km',say:'The exosphere is the very top. The air is so thin it slowly fades away into space. Many satellites travel here.',color:'#2b2470'}
];

SE.WEATHER = {
 sunny:{name:'Sunny',say:'Sunny! The Sun warms the land and the air. On sunny days, shadows are sharp.'},
 cloudy:{name:'Cloudy',say:'Cloudy. Clouds form when warm, wet air rises and cools. The water vapour turns into tiny drops of water, and millions of them make a cloud.'},
 rainy:{name:'Rainy',say:'Rainy. Inside clouds, tiny drops bump together and grow. When they get too heavy to float, they fall as rain.'},
 windy:{name:'Windy',say:'Windy! Wind is moving air. The Sun warms some places more than others. Warm air rises, and cooler air rushes in to take its place. That rushing air is wind.'},
 stormy:{name:'Stormy',say:'Stormy! Inside a storm cloud, ice and water bump around and build up electricity. When it jumps, we see a lightning flash. Lightning heats the air so fast that it booms. That is thunder! If you hear thunder, go inside.'},
 snowy:{name:'Snowy',say:'Snowy. When clouds are very cold, the water freezes into tiny ice crystals. They stick together and fall as snowflakes.'}
};
SE.WEATHER_WHY = 'Different places have different weather because the Sun warms them differently, and because of mountains, seas and winds nearby.';

SE.OBJECTS = {
 asteroid:{name:'Asteroid',say:'An asteroid is a rocky space rock that goes around the Sun. Most asteroids live in the asteroid belt, between Mars and Jupiter.'},
 comet:{name:'Comet',say:'A comet is a dirty snowball of ice, dust and rock. When it comes close to the Sun, the ice warms up and makes a long glowing tail that points away from the Sun.'},
 meteor:{name:'Meteor',say:'A meteor is a flash of light in the sky, when a small space rock zooms into our air and burns up. People call it a shooting star, but it is not a star at all!'},
 meteorite:{name:'Meteorite',say:'A meteorite is a space rock that survives the trip through our air and lands on the ground. Scientists study meteorites to learn about space.'}
};

SE.HOME_ACTIVITIES = [
 'Make a planet-order paper chain with eight loops, coloured like each planet.',
 'Use an orange (Sun) and a torch: spin a ball (Earth) to show day and night.',
 'Peel a boiled egg: shell = crust, white = mantle, yolk = core. Talk about which part is thinnest.',
 'Keep a Moon diary for two weeks: draw the Moon’s shape each clear night.',
 'Watch a puddle dry on a sunny day and talk about evaporation.',
 'Look at your shadow at breakfast, lunch and late afternoon. When is it longest?'
];

SE.REFS = [
 ['NASA Science — Solar System planets and moons','https://science.nasa.gov/solar-system/'],
 ['NASA Space Place — How many moons does each planet have?','https://spaceplace.nasa.gov/how-many-moons/'],
 ['NASA Science — Planetary Fact Sheet (NSSDCA)','https://nssdc.gsfc.nasa.gov/planetary/factsheet/'],
 ['EarthSky — More moons for Jupiter and Saturn (March 2026 counts)','https://earthsky.org/space/more-moons-for-jupiter-and-saturn-total-satellite-discoveries/'],
 ['Sky & Telescope — Guide to planetary satellites (Uranus 29 moons, Nov 2025)','https://skyandtelescope.org/observing/celestial-objects-to-watch/a-guide-to-planetary-satellites/'],
 ['USGS — Earth’s interior structure','https://www.usgs.gov/programs/earthquake-hazards'],
 ['NASA Space Place — Earth’s layers and atmosphere','https://spaceplace.nasa.gov/'],
 ['NOAA / NWS JetStream — Layers of the atmosphere','https://www.noaa.gov/jetstream/atmosphere/layers-of-atmosphere'],
 ['NASA — Solar eclipse and Sun safety','https://science.nasa.gov/eclipses/safety/'],
 ['ESA — Space for Kids','https://www.esa.int/kids/en/home'],
 ['Textures: Earth & Moon (NASA Blue Marble / LRO via three.js examples); Sun & Milky Way © Solar System Scope, CC BY 4.0','https://www.solarsystemscope.com/textures/']
];
})();
