# The relay

Two phones on some networks can't talk straight to each other, and the free public message servers are too slow to fight over. This is a small meeting place of our own that hands on whatever one player sends to the other. It runs on Cloudflare's free plan. There is no key and nothing in it is secret: the game locks everything it sends with the code in the players' link.

It also passes on calls: a friend whose game is shut gets a notification, if they pressed the button for it. A phone's place on its crew's list is locked with the crew's code, and each call is locked for that one phone. The key that signs calls is made on Cloudflare the first time and never leaves it.

## Where it is

`wrangler.jsonc` in the top folder is its setup. The Cloudflare project `fightklub` is tied to this repository and puts the relay up again whenever `main` changes. Its address, starting with `wss://`, is `RELAY` in `engine/meet.js`. Opened in a browser, that address says it is working. Putting it up again cuts everybody off for a moment, and the game joins them up again by itself.

## What it holds

The free plan allows 100,000 requests a day and counts twenty messages as one. A fight sends about 70 messages a second, so that is about eight hours of fighting a day. After that it stops until midnight UTC, it does not charge, and the game goes back to the public servers.

To try it on your own machine: `npx wrangler dev`, and give the game `globalThis.MEET = [{ url: 'ws://localhost:8787', own: true, gap: 33 }]` and `globalThis.RELAY = 'ws://localhost:8787'` before it loads.
