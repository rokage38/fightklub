# The relay

Two phones on some networks can't talk straight to each other, and the free public message servers are too slow to fight over. This is a small meeting place of our own that hands on whatever one player sends to the other. It runs on Cloudflare's free plan. There is no key and nothing in it is secret: the game locks everything it sends with the code in the players' link.

## Putting it up

1. Sign in to Cloudflare and open https://deploy.workers.cloudflare.com/?url=https://github.com/rokage38/fightklub/tree/main/relay
2. Connect GitHub when it asks. It makes its own copy of this folder there.
3. Leave the names as they are and press Create and deploy.
4. It ends in an address like `https://fightklub-relay.<name>.workers.dev`. Open it: it says that it is working.
5. Put that address, starting with `wss://`, in `RELAY` in `engine/meet.js` and publish.

## What it holds

The free plan allows 100,000 requests a day and counts twenty messages as one. A fight sends about 70 messages a second, so that is about eight hours of fighting a day. After that it stops until midnight UTC, it does not charge, and the game goes back to the public servers.

To try it on your own machine: `npm install`, then `npm run dev`, and give the game `globalThis.MEET = [{ url: 'ws://localhost:8787', own: true, gap: 33 }]` before it loads.
