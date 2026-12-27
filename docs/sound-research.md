# What our songs are made of, and what that means for the effects

Research from interviews, labels, reviews, DJ guides and production tutorials. Nobody could listen to the songs. *Producer said* = in their own words; *Described* = by a label, review or tutorial; everything under "Sound plan" is our deduction, to be tried by ear. The new groups are a proposal: `kit` in `data/songs.json` has not been changed.

## The plan

1. **One engine for every song.** Puts every sound on the beat, follows the loudness of the song, dips our air with the kick, leaves the short silence before a blast, and never lets two effects talk over each other. Built once.
2. **Three sound sets.** Tech house, classic house, and melodic and afro. Each has the same five parts (snare, clap, hat, gas, sweep) and a recipe for cannon, chain, bomb and lasers. The two raw songs use the tech house set, drier.
3. **A small card per song.** Which set it uses, plus five dials: grit, swing, brightness, volume and beat shift. Most songs keep the standard settings. We only touch a dial when you hear that something is off.

**With SoundCloud the game can:** Know the tempo and where every beat falls; See how loud the song is at each moment, from its waveform; Know where breakdowns and drops are, from our own map; Shape, time and silence our own sounds. **It can't:** Hear the song, so nothing can pick sounds by itself; Change the song itself: no filter, no echo, no speeding up; Know for certain which note or swing a song uses. Whether your phone lets us change the song's volume is the open question below. Without it we make room by timing: our hits go in the gaps between the song's claps and hats, our build-up stops just before the blast, and everything stays without a note.

### Fader chops: cutting the volume of the song

- **What it would do.** Cut the song's own volume in and out in rhythm, like a DJ on the fader. The song then plays part of the effect, always in the right key and style. That could beat any sound we add.
- **Where I would use it.** Chain: one cut before each pop. Bomb: cuts that get faster over the last two beats. Cannon: the song drops out for half a beat, then the blast. Lasers: none, the sweep is enough.
- **How often.** Only for these moments, at most once every 32 beats, and never in a quiet part. After a cut the full volume always comes back on the beat.
- **What I measured.** In Chrome on a computer, cuts timed by the page land within about 40 ms of the beat.
- **The catch.** iPhones normally ignore volume set by a web page. The test page tries it, and also a real stop, which may work where volume doesn't.
- **If your phone says no.** We chop our own air and the lights in the same rhythm, and the song plays on. Friends on Android or a computer could still get the real cuts.

Order of work:

1. **Test the volume cuts.** About a minute on your phone. The answer decides how the chain, bomb and cannon are built, so it comes first.
2. **Check the beat.** You listen to The Rapture, What They Say and Missing on the song check page. A drum on a wrong beat fails however good it is.
3. **Finish tech house.** One round with the gap, the pumping and a little grit. We test on three songs that cover the range: Want To Know, Bad Wolf and Apologize. That settles 23 of the 34 songs.
4. **Put it in the game.** That becomes version 46. Until their own sets are ready, classic house songs borrow the tech house set, and The Rapture and Baião get only the soft air and the sweep.
5. **Classic house.** The same method, but we start with one question: one snare over Missing in three states, clean, rough, and rough with a room. Your answer sets the whole set.
6. **Melodic and afro.** Air, breath and shaker instead of drums. Tested on its two songs only.
7. **The odd ones.** You play P.A.P., El Internet, O Superman and Sabor a Disco. If something is off, we move the song to another set or turn a dial. No new set for a single song.

A song you add yourself starts on the tech house set. The page for adding songs gets one extra question: you hear the sets over your song and tap the one that fits. The choice travels with the song when you share it.

## Rules

- **Silence makes the blast big.** House guides cut the sound just before the drop. Our cannon has no gap yet. Our own sound can always stop, and perhaps the song too. ([source](https://www.musicradar.com/tuition/tech/how-to-build-a-house-transition-585840))
- **Air should pump.** Noise that dips on every kick sounds like part of the record. You already liked the crash that pumps, and we know where each beat falls. ([source](https://www.musicradar.com/tuition/tech/how-to-perfect-your-white-noise-sweeps-641615))
- **Build with drums, not long risers.** Rizardo wants an energetic groove and says dropping back in from a break is the best feeling. Tension comes from a groove that gets busier. ([source](https://grayarea.co/magazine/the-art-of-connection-an-exclusive-interview-with-franky-rizardo))
- **Below the music, and rarely.** A DJ teacher warns that samples ruin a set when they are too loud, too frequent or sound like stock effects. We face the same risk. ([source](https://www.digitaldjtips.com/why-samples-can-ruin-dj-sets/))
- **Nothing with a note.** Almost every song is in a different key. A ringing conga or tom will be out of tune in most of them.
- **Change the sound, not just the volume.** Lumines Arise gives every stage its own sounds, made from its music. Hi-Fi Rush redid its effects when a track came in. ([source](https://news.xbox.com/en-us/2023/10/04/hi-fi-rush-exclusive-oral-history/))

## Tech house (23 songs)

**Sound plan: Keep your picks. Change how they behave.**

- **Snare, clap, hat:** Your 909 with rimshot, your tight and roomy clap, your 909 hat. Add a little grit. Let the roomy clap answer the tight one just after it.
- **Cannon:** Your hats, shaker and quiet snares get busier while the outline draws. A tiny silence. Then the blast, then soft air.
- **Chain:** Your pick stays: a rush into each pop, then a burst.
- **Bomb:** Your hat and rimshot tick: once a beat, then twice, then four times. Dry and mechanical. Silence for the last half beat.
- **Lasers:** Dark and falling, over within one beat, closed by a clap. It dips on each beat so it moves with the song.

- **Baile De Fantome**, Franky Rizardo: Described: Rolling bass, rhythmic drums, hypnotic samples. ([source](https://topmusicarts.com/products/franky-rizardo-baile-de-fantome-ableton-remake))
- **Control Yourself**, Franky Rizardo: Nothing found: Nothing on this song itself. Shops file it under minimal and deep tech.
- **Feel**, Franky Rizardo: Described: Rolling bass, punchy drums, minimal arrangement. ([source](https://topmusicarts.com/products/franky-rizardo-feel-ableton-remake))
- **Don't You Want My Love**, Franky Rizardo: Nothing found: Nothing on its drums or its vocal sample.
- **Marido Dansa**, Franky Rizardo: Described: Tribal-leaning rhythm and looped vocals. Tension comes from taking things away. (Weak source.) ([source](https://artistrack.com/franky-rizardo-marido-dansa/))
- **Firecracker**, Mellizos: Described: Nothing on the song. The duo: deep, percussive grooves and crisp drums. ([source](https://www.insomniac.com/music/artists/mellizos/))
- **4Get The Girl (Mellizos Remix)**, Route 94: Described: The vocal comes from Tony Terry, "Forget the Girl", 1989. Nothing on the remix drums. ([source](https://www.whosampled.com/sample/183323/Route-94-Forget-the-Girl-Tony-Terry-Forget-the-Girl/))
- **Bad Wolf**, Michael Bibi, UNIIQU3: Described: Rolling kick, percussion with just enough swing, and vocal shots chopped up and used like a drum. ([source](https://dopamine-machine.com/blog/michael-bibi-uniiqu3-bad-wolf-tech-house-2026)) Producer said: Bibi: "I sample everything". ([source](https://mixmag.net/feature/michael-bibi-solid-grooves-tech-house-dj-cover-feature-interview))
- **Mystery of Raw**, Bibi, KETTAMA, Wu-Tang Clan: Described: Pounding drums under the Wu-Tang vocal. One of the hardest songs here. ([source](https://soundcloud.com/circolocorecords/michael-bibi-kettama-mystery)) Described: A guide to the KETTAMA style: distorted 909 kick, 909 clap, a rimshot with a lot of reverb. ([source](https://theproducerschool.com/blogs/featured-blogs/master-kamas-raw-90s-rave-sound-complete-production-breakdown))
- **Musik**, Lorenzo De Blanck: Described: Rolling percussion and slowly growing pressure, rather than dramatic breakdowns. ([source](https://www.undrtone.co.uk/post/lorenzo-de-blanck-musik-ep-sound-delite))
- **Apologize**, Alan Nieves: Producer said: Uses one plate reverb, with the low end cut, to glue his sounds together. ([source](https://magneticmag.com/2025/08/how-it-was-made-alan-nieves-bareso-sound-delite))
- **Becca's Booty**, Ronnie Spiteri: Described: Skippy grooves. ([source](https://whenwedip.com/2026/08/premiere-ronnie-spiteri-beccas-booty)) Producer said: Puts distortion on all his drums. Kicks and hats from a Machinedrum, "really crunchy" claps and snares from an M.Brane 11. ([source](https://magneticmag.com/2019/11/studio-essentials-ronnie-spiteri))
- **Can't Stop**, Yulia Niko, PLEZ: Producer said: Starts from a vocal and builds a loop around it. Samples a lot. ([source](https://loopcloud.com/cloud/blog/5049))
- **Funky Feeling**, Simes: Described: By their own description groove-driven and funk-infused. On Rizardo's label.
- **Keep Up**, Carloh: Described: Their bio names timbales and congas. The song itself is filed as house. On Rizardo's label. Producer said: Warns that Latin tech is more than congas laid over generic loops. ([source](https://beatportal.com/articles/117329))
- **Kingston Groove (CASSIMM Remix)**, Nico De Andrea, Baron: Producer said: CASSIMM layers pieces of drum loops and rarely builds from single hits. ([source](https://toolroomacademy.com/features/an-interview-with-cassimm))
- **Want To Know**, Rooléh: Described: Percussive and relentless, built around a vocal sample. ([source](https://dopamine-machine.com/blog/rooleh-want-to-know-no-art-beatport-august-2026)) Producer said: Praises "classic 909 drums" in a favourite track. ([source](https://plus.inflyteapp.com/five-tracks-rooleh))
- **Never Leave U**, Sonny Kane: Described: Lumidee's hook over a massive bassline. The original is known for its off-beat handclaps, so our claps could clash here. ([source](https://www.songfacts.com/facts/sonny-kane/never-leave-u))
- **Ritmo**, Jairo Delli: Producer said: "Less is more": every element needs its space. Starts from cut-up loops. On Rizardo's label.
- **Turn Me On**, Maqossa: Described: Tight grooves and catchy vocal chops.
- **House Non Stop**, Eden Burns (was classic house): Producer said: Uses an acid bass clone and a 90s Zoom drum machine. Producer said: Plays sounds through a cheap guitar amp and records them again. ([source](https://echio.co/article/studio-favorites-eden-burns))
- **You Make Me Fall In Love**, Ajna, abrahamblue (was deep house): Described: "A proper throwback to the golden era of tech house." ([source](https://beatportal.com/tracks/1545507-ajna-abrahamblue-you-make-me-fall-in-love))
- **O Superman**, M.A.N.D.Y., Booka Shade (was deep house, use drier sounds): Described: Acid bass and hand percussion. ([source](https://sensationrecords.com/m-a-n-d-y-booka-shade-o-superman-2025/)) Producer said: Booka Shade like lots of space and avoid big sounds. ([source](https://www.musicradar.com/news/booka-shade-talk-tech-record-deals-and-making-music-for-girls))

## Classic house (7 songs)

**Sound plan: Same machines, but dirty.**

- **Snare, clap, hat:** 909 sounds made to feel like an old sampler: rough, slightly dull, with a small ugly room. The snare is the star. Two hats with different swing.
- **Cannon:** Swinging snare notes that straighten out, a crash played backwards, a small gap, then the blast.
- **Chain:** One hit per pop: snare, snare and clap, then both with room.
- **Bomb:** The 909 hat in two tones, tick and tock, speeding up and stopping dead.
- **Lasers:** A clap and a crash that quickly goes dark. No long tail.

- **Missing (Todd Terry Club Mix)**, Everything But The Girl: Producer said: Terry: "I want my hard-ass beats". Refused to make a softer mix. Producer said: Recorded walls and garbage cans for snares. Loves ugly old rap snares with a lot of reverb. ([source](https://xlr8r.com/features/b2b-bicep-and-todd-terry/))
- **Burning (Vibe Mix)**, MK: Producer said: For retro house: "do your drums on a 909. Everything." ([source](https://www.attackmagazine.com/features/interview/mk-marc-kinchen/4/)) Producer said: Runs two hi-hats, each with its own swing. ([source](https://www.musicradar.com/how-to/mark-mk-kinchens-10-essential-studio-lessons))
- **House Music (Message Mix)**, Eddie Amador: Described: Hypnotic kick, minimal groove. The voice was taped on a cassette recorder in a record shop bathroom. ([source](https://www.insomniac.com/music/from-the-crate-eddie-amador-house-music/))
- **The Cure & The Cause (Dennis Ferrer Mix)**, Fish Go Deep: Producer said: The 909 is on virtually every release Ferrer has made. ([source](https://thevinylfactory.com/features/drum-patterns-and-memories-12-artists-reflect-on-iconic-drum-machines)) Described: "Tech-soul", with sweet percussion. ([source](https://spiritofhouse.com/reviews/music-reviews/review161005.html))
- **I Follow Rivers (The Magician Remix)**, Lykke Li (cleaner than the rest): Producer said: Kept only the vocals and played everything else again. Uses 707 and LinnDrum, though they said that about a later album.
- **Sabor a Disco**, Fernanda Arrau, Balam (could also fit tech house: your ear decides): Described: Disco with acid spices and techno aromas. ([source](https://petsrecordings.bandcamp.com))
- **What They Say**, Maya Jane Coles (was deep house): Described: Rolling sub bass, dubby chord stabs and an organ riff. ([source](https://ra.co/reviews/8300)) Described: Snapping drums. ([source](https://xlr8r.com/?p=91614))

## Melodic and afro house (2 songs)

**Sound plan: No drum hits. Air, breath and texture.**

- **Instead of drums:** A breathy "tss", a reversed soft swell and a white-noise shaker, like the shaker reviewers describe in The Rapture.
- **Cannon:** The noise shaker gets denser, near-silence, then the blast with a slow, soft release.
- **Chain:** Three breaths, each longer and brighter. You turned down gas puffs for the chain before, so this is a fresh question for these two songs only.
- **Bomb:** Soft shaker grains that speed up and stop.
- **Lasers:** One dark sweep downwards, short.

- **The Rapture Pt.III**, &ME, Black Coffee: Described: A very subtle kick, white-noise shakers, a lot of piano. ([source](https://edmtunes.com/?p=336192)) Described: It falls away to near-silence, then climbs back slowly. ([source](https://ra.co/reviews/35534)) Producer said: &ME wants everything to sound "live and organic". ([source](https://www.musicradar.com/news/keinemusik-interview))
- **Baião Destemperado**, Riascode, Maz, Antdot: Described: Built on a piece by Barbatuques, a group that makes music with their bodies: claps, finger snaps, chest hits. ([source](https://jazzandmilk.com/track/1376155/baiao-destemperado))

## Raw and percussive (2 songs)

**Sound plan: Tech house sounds, drier and more hand-played.**

- **Snare, clap, hat:** Your tech house set with no polish and uneven hits, as if played by hand. Perhaps a quiet conga for P.A.P. only.
- **Effects:** The same as tech house, with less air and a shorter room. Two songs don't need their own full set.

- **P.A.P. (Pendiente Al Paso)**, The Martinez Brothers, Fuego (was tech house): Described: Sparse and percussion-driven, with a Latin swing. The artists tag it Latin themselves. ([source](https://thegroovecartel.com/news/the-martinez-brothers-fuego-p-a-p-pendiente-al-paso/))
- **El Internet**, Matias Aguayo (was tech house): Producer said: Calls its rhythm "primitive, raw, and direct". Producer said: Plays percussion by hand on pads and puts spring reverb on claps. ([source](https://daily.redbullmusicacademy.com/2016/03/modern-approaches-processing-rhythms))

## Why the deep house drums failed (deductions, most likely first)

1. The beat may be slightly off: the timing of these songs was read from waveforms, never checked by ear. A clap 30 ms off sounds wrong, air does not.
2. These songs already have their own percussion, and ours came as an extra player.
3. Our hits were sharp, dry and pasted on top; theirs are soft and share a room.
4. Five songs, five keys. Listed: You Make Me Fall In Love F# minor, Baião A-flat minor, O Superman A-flat major, The Rapture E minor, What They Say B-flat minor.
5. They are not one style.

## Limits

No source names the exact snare, clap or hat in any of the 34 songs. Reddit and the Gearspace forum could not be read, and no video transcripts. Beatport and DJ Mag pages mostly refused. Worth watching: "How To Make Tech House Like FRANKY RIZARDO & LTF Records" (youtube.com/watch?v=AX2cm9ugy8M) and "How to make House music like Franky Rizardo" (youtube.com/watch?v=xThJdklSu0g).
