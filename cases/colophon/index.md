---
title: How this site was made
lede: The parts behind kunaldutt.co, and why they’re there.
color: #466F9D
color_dark: #91C2EE
facts:
  - ["Built with", "Framer, GitHub, Claude Code and OpenAI"]
  - ["Type", "Jost, the open-source Futura, with optical spacing"]
  - ["Code", "Open, on GitHub"]
---

I find meaning by making things in the middle of unfinished ideas, and this site is one of them. It keeps changing, so this page is a snapshot of how it works right now.

## Circles

I don’t like right angles. We’re humans, squishy and soft, and I think the things around us can be too. I’d rather make something that sits gently in a room than something that dominates it. Circles also don’t really end. We grow in spirals, coming back to the same ideas a little further along each time, and the things I care about most get richer over time instead of getting finished.

This site follows the same rules. Every corner is softly rounded or fully round, and when one round thing sits inside another, they share a centre. Nothing is meant to shout. Even the type is built from circles, down to the round single-storey a I use everywhere.

## Tools

The design language is mine, and it came first. To code the site and create its next evolution using modern frameworks, so I could have further ownership of its future, I used Claude Code, OpenAI’s models and Framer’s built-in coding agent. I chose this approach because my website had a problem. Its architecture had reached the limits of what I could do alone as one person. Right now I’m using GitHub to house data, which will eventually be a better way of hosting my spatial work.

“Vibe coding,” as it’s called, has its pros and cons. Obviously you can do so much with it, but being able to do so much means you have to ask what’s actually worth making. For me, quickly figuring out an optical engine that kerns my letters properly, while keeping accessibility in check and building a fluid experience on top of what I had already made, was a worthwhile trade-off. There is value in coding things by hand as an art form, and in actually understanding how things work. I’m taking a Python class next semester and I’m looking forward to it. I’m also putting a lot of my energy into getting better at 3D modeling and designing for new and interesting forms of computing.

Very little worked the first time. Most of it came together in loops. Make it, try it, notice what feels wrong, go around again.

## What powers it

[Framer](https://www.framer.com) holds the pages and the layout. [GitHub](https://github.com/kunalflower/kunaldutt.co) holds the code and most of the words. Each project page is a Markdown file there, and a small component in Framer loads it, so adding a project means adding a file. The menu, my About page and my CV are data files in the same place.

I wanted it this way so the site wouldn’t be locked inside one tool, and so anyone curious can see how it works. Transparency is one of the things I care about most in design.

## The optical engine

Browsers only know two things about spacing. The kerning built into a font, and one even letter-spacing for everything. Big, tightly set type looks uneven that way. Some pairs collide (the r and t in “Art”) while others float apart.

So the big type here is spaced by a small engine I built. It measures the real shapes of Jost’s letters, sliced into 64 strips each at every weight, and for every pair of letters it averages the white space between them. Then it moves each pair until that white matches “nn” for lowercase or “HH” for capitals, the pairs the font already spaces well. A last check makes sure no two letters ever touch. Screen readers, search and copy and paste still get the plain words. The spacing is only drawn on top.

It’s the same idea as optical kerning in design apps, done in the browser. [The code is here](https://github.com/kunalflower/kunaldutt.co/blob/main/assets/optical.js).

## Why Jost

Honestly? Jost is the open-source Futura. I used to be a Futura purist, until I read its history. Since Paul Renner drew it in 1927, it’s been redrawn and modified by foundry after foundry. There isn’t one true Futura. I like Futura now, but I didn’t feel like buying it.

Then I learned to love Jost for what it is. It’s made by Owen Earl and free to use and change. It’s a variable typeface. One file holds every weight from 100 to 900, so the type can sit anywhere in between, not just on a few fixed weights. I didn’t draw it, but because it’s open I can take it apart and do fun things with it, like measuring every letter for the optical spacing above. Variable typefaces rock.

## Writing, deliberately

Most of this site is open, this page included. My writing in Thoughts is different. Not because I think how I think should be proprietary, but because I want it to be read on purpose, by people, rather than taken in by a robot. I’d rather my thoughts not be used to train anything. So their words aren’t in the public code, and those pages ask search engines and AI crawlers not to index them or train on them. That can’t stop everything, but it says what I want.

Everything else is fair game. If you read how this site was made and want to hand it to your own coding agent to learn from, that’s awesome. Go for it.
