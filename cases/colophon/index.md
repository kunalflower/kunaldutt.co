---
title: How this site was made
lede: The parts behind kunaldutt.co, and why they’re there.
color: #466F9D
color_dark: #91C2EE
facts:
  - ["Built with", "Framer, GitHub and Claude"]
  - ["Type", "Jost, the open-source Futura, with optical spacing"]
  - ["Code", "Open, on GitHub"]
---

I find meaning by making things in the middle of unfinished ideas, and this site is one of them. It keeps changing, so this page is a snapshot of how it works right now.

## Made together

I designed this site with Claude, an AI model made by Anthropic, as a collaborator. I decided what it should feel like, and I tested it the way people actually use it: on my phone, on my wrist, and on my dad, who told me the bubble machine belonged on the homepage. Claude wrote most of the code and did the fiddly parts. Very little worked the first time. Most of it came together in loops: make it, try it, notice what feels wrong, go around again.

## What powers it

[Framer](https://www.framer.com) holds the pages and the layout. [GitHub](https://github.com/kunalflower/kunaldutt.co) holds the code and most of the words. Each project page is a Markdown file there, and a small component in Framer loads it, so adding a project means adding a file. The menu, my About page and my CV are data files in the same place.

I wanted it this way so the site wouldn’t be locked inside one tool, and so anyone curious can see how it works. Transparency is one of the things I care about most in design: open, repairable things can still be beautiful.

## The optical engine

Browsers only know two things about spacing: the kerning built into a font, and one even letter-spacing for everything. Big, tightly set type looks uneven that way. Some pairs collide (the r and t in “Art”) while others float apart.

So the big type here is spaced by a small engine I built. It measures the real shapes of Jost’s letters, sliced into 64 strips each at every weight, and for every pair of letters it averages the white space between them. Then it moves each pair until that white matches “nn” for lowercase or “HH” for capitals, the pairs the font already spaces well. A last check makes sure no two letters ever touch. Screen readers, search and copy and paste still get the plain words. The spacing is only drawn on top.

It’s the same idea as optical kerning in design apps, done in the browser. [The code is here](https://github.com/kunalflower/kunaldutt.co/blob/main/assets/optical.js).

## Why Jost

Honestly? Jost is the open-source Futura. I used to be a Futura purist, until I read its history: since Paul Renner drew it in 1927, it’s been redrawn and modified by foundry after foundry. There isn’t one true Futura. I like Futura now, but I didn’t feel like buying it.

Then I learned to love Jost for what it is. It’s made by Owen Earl and free to use and change. It’s a variable typeface: one file holds every weight from 100 to 900, so the type can sit anywhere in between, not just on a few fixed weights. I didn’t draw it, but because it’s open I can take it apart and do fun things with it, like measuring every letter for the optical spacing above. Variable typefaces rock.

It still fits the rest of me: its letters are built from circles, and I don’t like right angles. I use its alternate single-storey a everywhere, the round one.

## Writing, deliberately

Most of this site is open, this page included. My writing in Thoughts is different. It’s there for people to read. Its words aren’t in the public code, and those pages ask search engines and AI crawlers not to index them or train on them. That can’t stop everything, but it says what I want.
