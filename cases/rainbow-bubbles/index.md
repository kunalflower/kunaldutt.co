---
title: Rainbow Bubbles
lede: The bubble machine I made, that made me.*
color: #2A62B8
color_dark: #9CC3F5
ink: #8A2E62
ink_dark: #F0B6D3
cover: cover.jpg
cover_phone: cover-phone.jpg
cover_alt: Rainbow Bubbles in Fusion 360: a translucent blue vase of arched acrylic panels with pink rings and a wand wheel inside, standing in the snow.
facts:
  - ["Year", "2026"]
  - ["Where", "Major Studio 1, Parsons School of Design"]
  - ["Made with", "Fusion 360, laser-cut acrylic, 3D printing, Arduino, mmWave radar"]
  - ["Made for", "Kids, and the kid I was"]
---

Rainbow Bubbles notices when someone comes near and answers with light, mist and bubbles. It's meant for spaces full of children, so I decided early that it would never use a camera. It senses presence, not faces.

## Okay… so we have so many ideas

[Baby Bubbles](https://kunaldutt.co/babybubbles), the 100 mm box I built in a week, ended with a slide of everything it could become. Rainbow Bubbles is what happened when I picked the ones I couldn't stop thinking about.

%%ideas
A playful app | #2C3983 | 1.1 | off
A rainbow maker! | #E4A0C2 | 1.05 | on
Proximity sensor | #6FA3D8 | 1.0 | on
Curved design | #D9505A | 1.1 | on
Testing in the park | #9AA0A8 | 0.95 | off
So many ideas… | | 2.4 |
Bigger? | #D9505A | 1.4 | on
🧘 meditation | #2C3983 | 1.3 | off
Painting 🎨 | #6FA3D8 | 1.0 | off
Audio | #E3BA59 | 1.0 | off
⚙️ Better motors | #6FA3D8 | 1.05 | on
Blowing | #6FA3D8 | 1.3 | on
Hugging camera | #E4A0C2 | 0.95 | off
Fragrance | #F2A854 | 1.0 | off

A curved shell instead of a box. Better motors. A radar that notices you coming. A rainbow maker on top. And yes, bigger. The rest are still on the list.

## Ten years of bubbles

I've been chasing bubbles for about ten years. In 9th grade I made my first bubble machine. It barely worked. Since then I've blown them in parks, in my living room, and in front of the Sagrada Família.

![My first bubble machine, from 9th grade, a clear acrylic box with a fan on top](first-machine.jpg) ![A giant bubble, wobbling in front of the Sagrada Família](sagrada.jpg) ![Blowing a giant bubble indoors](giant-bubble.jpg)

## Who was I as a child?

Major Studio started with two questions. Who am I, and who was I as a child? My answers kept landing in the same place. I've always been a playful person. Before Parsons I studied psychology and worked with kids at a museum, and I keep asking what makes a moment feel playful, safe and a little bit magical.

As a kid I didn't love Lego. It looked kind of ugly and aggressive, the boy toys were too much, and I didn't want to play with dolls either. So what would I play with? This machine is my answer, the soft science toy I wished I'd had. Not somewhere between the Lego aisle and the doll aisle, but outside of it.

![Me as a kid, grinning, with a drawing on my arm](kid.jpg) ![Me now, with the same grin](now.jpg)

## The midterm

Most bubble machines are an ugly closed box. You can't see how they work, and they work the same way for everyone. Baby Bubbles was my answer to that, and at the midterm I put it on the table and asked the studio where it should go next.

![Presenting the next iteration next to the So many ideas slide](midterm.jpg) ![Bubbles in the park, the testing ground I kept coming back to](park.jpg) ![Laser cutting the Baby Bubbles box, a time lapse](laser-panels.mp4)

## What I heard, and what changed

- *Hide the mechanism and let it move.* The box became a curved shell with a rotating top on a bearing ring, driven by a stepper motor.
- *Would you design your own boards?* The electronics moved to a small Arduino Nano ESP32, with a custom board planned next.
- *Get off the screen.* The machine senses people with radar, not a camera or a screen.
- *What message would you give a curious child?* One idea from my one-on-one was breathing with the bubble machine, for mindfulness.

## The form

The vase is a ring of arched acrylic panels around an 8 inch bearing, held together by rings and ribs. The base stays still while the shell spins. I kept it transparent on purpose, so you can see every gear, wire and moving part. Nothing is hidden.

![The final model from the front, arched blue panels around the wand wheel](render-front.jpg) ![From above, the ring top and the rainbow maker, opening like a flower](render-top.jpg)

Here it is from top to bottom.

- *The rainbow maker.* NeoPixel LEDs and a mister that turn the bubbles into little rainbows. Adding one was Diya Colaco's idea, and it's growing into a project of its own.
- *Wand wheel and blower.* A wheel dips the wands and a 5015 blower pushes air through them.
- *The spinning shell.* It's turned by a gear on the bearing, with a slip ring in the centre so power and data can cross into the part that spins.
- *The base.* Power, the slip ring, a Nano ESP32 and three mmWave radars that together see all the way around.

![Inside, with the panels hidden, showing motors, wand wheel and blower on the turning deck](render-inside.jpg) ![The base and the pink deck, panels hidden](render-base.jpg)

## How it turns

The drive motor rides on the turning top with its shaft pointing down. Its 12-tooth pinion walks around a fixed 64-tooth ring gear and pulls the whole top around with it. That's 5.33 turns of the motor for one turn of the vase, so it's slow, smooth, and strong. Before printing I checked a full turn in CAD. The tightest gap between the gears is 0.14 mm, and nothing that turns ever touches anything that stays still. Aditi pointed me to Ruthex heat-set M3 inserts, so the printed parts take real brass threads and can come apart and go back together without stripping.

![The shell going up on the studio table, next to the big bearing](shell-1.jpg) ![The curved panels standing on their own](shell-2.jpg) ![The CAD model on screen, lit up](cad.jpg) ![The shell on its base, turning](shell-turning.mp4)

![Putting the shell together, a time lapse](assembly-timelapse.mp4)

## The electronics

I came into this semester without a physical computing background. By the end, the machine ran on hand-soldered protoboards with roughly 140 solder joints. Jesse and Ayo were both instrumental. Ayo taught me to solder for the first time, and the two of them showed me what makes a good connection. You can see my soldering get better from the first board to the last. Everything talks to Arduino Cloud, so one dashboard runs the base, the wand wheel, the blower, the lights and the mist.

![The wiring diagram in Fritzing, with the still base on the left and the turning top on the right](wiring.jpg)

![The lights glowing through the acrylic during the build](lights.jpg)

![Bench work, with radar, drivers and the blower wired up on the table](bench-1.jpg)

## Burned some boards

Most of what I learned came from the parts that didn't work the first time.

- *The wand motor.* I first tried a gimbal motor with a field-oriented control driver. It never turned, even with the simplest open-loop code, so I switched to a stepper.
- *The gears.* Version 2 of the base gears didn't clear the base, so the shell wouldn't spin. I reprinted on a better printer and kept tuning the tolerances.
- *The base circuit.* A capacitor in backwards and what looked like a short on the protoboard meant two motor drivers failed the same way. I went back to the simplest setup that worked and rebuilt from there.
- *Taking the motor out of the base.* In the end the base holds only power, the slip ring, the Nano and the three radars, and both steppers live up top. Fewer moving parts below means less to go wrong.

Somewhere around the third all-nighter, my friend Ferril asked me, are you its creator, or is it your creator? Look how much it's taught you. He was right. I'm not really making the bubble machine. *The bubble machine is making me.*

## Making it, with the sound on

![A short film of making Rainbow Bubbles, with the sound on. The first circuit, the solution test, the new wand with spokes, the midterm where the bubbles follow my heartbeat, the laser cutter and the shell going together, the new design with three boards, teaching Elise to solder, and the rainbow maker working for the first time at 3 a.m.](film.mp4#film)

Filmed by me, Ferril Samal, Youhyun Oh and other classmates.

## What's next

The machine works, but it isn't finished.

- Radar calibration, so it reacts to people at the right distance.
- The rainbow maker, finished as its own top unit with a reservoir.
- A custom circuit board next semester with Ayo, to replace the protoboards.

![Me as a kid on a red tricycle, riding through bubbles](tricycle.jpg)

When I called this project a love letter to me as a child, my instructor [Fei Liu](https://trytobegood.com) agreed. I wanted toys to work a certain way, through making and play, and they didn't. *So I'm making them.*

This page started as a process blog, after a classmate suggested one, inspired by Thomas Thwaites' *The Toaster Project*.

## Thanks

- To my instructor [Fei Liu](https://trytobegood.com).
- To [Ayo Okunseinde](https://ayo.io), who mentored me all semester and taught me how to solder.
- To Diya Colaco, who asked why not add a rainbow maker.
- To my xFab instructor [Tsing Liu](https://www.tsingliu.info), who helped with the rainbow maker's lights and sent me a link for the diffuser.
- To Enzo Schlatter, who helped with the lights too, and figured out with me how to orient the pixel shifter's board.
- To [Aditi Neti](https://functionditi.com), who pointed me to heat-set inserts and M3 screws.
- To [Jesse Harding](https://cosmicharding.com), who helped me bring a board back from the dead after a rough night.
- To my advisor [Kyle Li](https://kyleli.com) and to Jesse, my critics at the final review.
- To [Ferril Samal](https://ferrilsamal.com) and Youhyun Oh, who filmed so much of this.
- And to my classmates in Major Studio 1.

*The bubble machine that made me came from my friend [Ferril Samal](https://ferrilsamal.com). He said it first.
