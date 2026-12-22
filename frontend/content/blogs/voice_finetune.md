# I Fine-Tuned a Model to Speak Like Me

```stage
text: Okay, so I wanted to see if I could teach a model to speak like me. Not just my voice, but my accent and the way I talk. So I recorded myself for about thirty minutes, trained a model on it, and now it can say things I've never said.
Me | voice-real | Real recording
My model | voice-ours | Only gets the text
Qwen3-TTS | voice-qwen | Copies a clip of me
VoxCPM2 | voice-voxcpm | Copies a clip of me
note: Press play, then switch voices mid-sentence. I recorded mine after training was done, so my model never heard it. One take each, matched for loudness.
```

The first voice is me. The second is **VoxCPM2**, an open text-to-speech model, plus a small LoRA I trained on my own recordings. The other two copy a short clip of my real voice every time they speak. **Mine gets nothing but the text.**

```stats
* 8.5 vs 7.5 | my model vs Qwen3-TTS | My blind score for "sounds like me", out of 10
23 min | of audio to train on | Recorded in one afternoon on a MacBook
$12.71 | for all three runs | Covered by Modal's free credit
```

I'm the only one who scored these, and my automatic score actually puts Qwen3 slightly ahead. I'll get to that. But I also tested it on my family, and they couldn't tell it apart from me. This whole thing took three days, so I'll take it.

Here's how it went, including the version that had my voice and an American accent.

## Why clone my own voice?

I wanted a model of my voice that I can call at any time. I write some text, and I get back audio of me saying it.

You can actually get pretty close without training anything. It's called **zero-shot cloning**: you give a model a few seconds of your voice, and it continues in that voice. Think of it like prompting an LLM with one example.

So why didn't I stop there? Mostly because I wanted to train one myself, break it, and understand why it broke. I also want to build something where anyone can upload their voice and get their own voice API, so I had to get it working for at least one person first.

I also wasn't sure training would even help. Baseten fine-tuned Qwen3-TTS and it [didn't materially beat zero-shot](https://www.baseten.co/blog/fine-tuning-qwen3-tts-for-high-quality-voice-cloning/) on similarity. But a [study on Singlish](https://arxiv.org/pdf/2607.23027) found that zero-shot models flatten your accent toward generic English, and that fine-tuning brings some of it back.

I speak Indian English. So I had a good reason to try.

## Collecting the data

The whole dataset is me, a MacBook mic and a quiet room.

```mix
title: What I recorded
unit: min
* Free talk | 13.2 | No script, just me on Napoleon and whatever came up
* Reading | 6.9 | Questions, numbers, tech words
* Three moods | 2.6 | 18 lines: excited, calm, annoyed
Held out | 2.1 | Never trained on
```

Why so much free talk? Because **if you only train on yourself reading, you get a model that sounds like you reading.** But you still need some reading, because it covers sounds that normal talking misses.

```card
Want to try this with your own voice? | Here's the exact script I read. It takes about 15 minutes. | Get the reading script | /resources/voice-reading-script
```

Two things mattered more than I expected:

- **Keep the "um"s in the transcript.** If I say "um" and the text doesn't, the model learns that random noises appear out of nowhere.
- **Listen to the final clips, not just the recordings.** Mine sounded dull, and it turned out they were being saved at 16 kHz. I had them recut at 48 kHz, with only light noise reduction.

## Choosing the model

My first instinct was to look for the best model. The better question was: **which good model can I actually train?**

| Model | Verdict |
|---|---|
| **VoxCPM2** | Official LoRA recipe, open license, 48 kHz. This is the one |
| **Qwen3-TTS** | Very good, but its official path is a full fine-tune. Became my baseline |
| **ZONOS3-Mini** | Runs on a MacBook Air, but no public fine-tuning recipe |
| **Fish Audio Drama 3** | Needs 48 GB of VRAM and a separate license to host |

VoxCPM2 is also a fun one to learn from. Most TTS models round every slice of sound to the closest entry in a fixed codebook. **VoxCPM2 skips the codebook** and predicts continuous vectors instead:

```flow
title: How text becomes my voice
Text | What I want to say
* Language model | Plans the next slice of speech | LoRA here
* Diffusion part | Turns noise into that slice | LoRA here
Decoder | Turns slices into 48 kHz audio | Frozen
```

## Training it

I didn't retrain the whole thing, it has 2 billion parameters. With **LoRA** you leave the model as it is and train some small matrices on top of it. Mine is about 17 million numbers, so under 1% of the model.

### Run 1: it worked, kind of

I didn't know how much audio I needed, so I trained four versions, on 5, 10, 20 and 23 minutes. 300 steps each, on an L40S GPU on Modal.

Here's how the training worked. Each example is a short recording of me plus the text of what I'm saying, and the model has to learn to say that text the way I did.

But in about 4 out of every 10 examples, I gave it some extra help: another short recording of my voice to listen to before it spoke. That's called a **reference clip**. It's the same thing zero-shot models use, they hear a few seconds of you and copy it. In the other 6, the model got only the text. Keep this in mind, it matters soon.

To score them I used a **voiceprint**, which measures how close two voices are. It's the same idea as voice ID on a phone. My best LoRA got 0.98. Then I checked plain VoxCPM2 with no training at all, and it also got 0.98.

So on paper, I had trained for nothing.

I didn't fully trust that number, so I did a blind test. This time the 10-minute LoRA came first, ahead of both zero-shot models. The 20 and 23-minute ones came near the bottom, so recording more wasn't going to fix anything either.

But in that test, every model was still hearing a reference clip of me before it spoke. I wanted a model that doesn't need one, where I give it text and nothing else. So I took the clip away, and got this:

```voices
title: Run 1, without a clip
text: Okay, so I looked at it again this morning, and I think we've been solving the wrong problem. Wait, are you telling me it was working the whole time?
Run 1 | voice-us-accent | My voice, US accent
```

Weird, right? The voice is similar to mine, but the accent is completely off.

I think the problem was those 4 out of 10 examples. When the model could hear me first, it didn't have to remember how I speak, it could just copy my accent from the clip. So it never really learned my accent. Once I took the clip away, it had nothing to copy, and it went back to the American accent it already knew.

So the plan for run 2 was simple: **no reference clips in training at all**, so it only ever gets the text and has to learn my accent. Plus a higher learning rate, and more steps.

### Before run 2, I had to fix my eval

There was one more problem. Run 2 would save a checkpoint every 100 steps, and I wasn't going to listen to all of them. I needed a score I could trust, and the voiceprint wasn't it. It gave the American version a lower score, but it couldn't tell me the accent was wrong.

So I added an accent classifier, and averaged the two:

$$
\text{likeness} = \tfrac{1}{2}\,(\text{voice match} + \text{accent match})
$$

Both are measured against recordings of me that the model never saw, so 1.0 means "as close as I am to myself".

But I had just made this number up, so why would I trust it? I had already ranked the run 1 voices blind. So I decided that run 2 only starts if **the score agrees with my ears.**

```bars
title: Does the score agree with me?
max: 1
VoxCPM2 + clip | 0.94 | My rank: tied 2nd
Qwen3-TTS + clip | 0.91 | My rank: tied 2nd
LoRA, 10 min + clip | 0.90 | My rank: 1st
LoRA, 23 min + clip | 0.89 | My rank: 5th
* LoRA, 23 min, no clip | 0.58 | My rank: worst
note: A few middle ones are left out. The classifier called the last one US English and the rest Indian English, which is exactly what I heard.
```

It did. My top three were its top three, and the American one was last by a lot. The top ones were too close to each other though, so I could use it to throw out bad checkpoints, but I still had to pick the best one myself.

### Run 2: it finally sounds like me

So I started run 2, and this is what came back:

```lines
title: How much it sounds like me
name: My model in run 2, no clip
min: 0.5
max: 1
xlabel: Training steps
x: 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000
line: 0.722, 0.774, 0.846, 0.816, 0.870, 0.821, 0.803, 0.835, 0.846, 0.849
ref: A real recording of me | 1.00
ref: Qwen3-TTS, copying a clip of me | 0.89
ref: My model in run 1, no clip | 0.57
```

It went from 0.57 to 0.87. But I cared more about how it sounded, so here are the same sentences again:

```voices
title: Same sentences, still no clip
text: Okay, so I looked at it again this morning, and I think we've been solving the wrong problem. Wait, are you telling me it was working the whole time?
Run 1 | voice-us-accent | My voice, US accent
* Run 2 | voice-indian-accent | My voice, my accent
```

**That's my accent!** In the blind test I gave step 500 a 9 out of 10, the same as Qwen3-TTS, and Qwen3 had a clip of me to copy from. Run 1 without a clip got a 5.

So I picked step 500 and thought I was done.

### Then I gave it a full paragraph

Until now I had only tested short sentences. When I tried a whole paragraph, step 1000 sounded much better than step 500. My eval had missed it because **every sentence in it was short.**

I also kept noticing the speed. I speak at about 2.7 words per second, and the model was at around 3.5. Training longer didn't slow it down, and VoxCPM2 has no speed setting. So I just stretched the audio to 3.2 words per second, without changing the pitch:

```voices
title: Same model, same take
text: So last weekend I finally tried fixing the old bike that's been sitting in the parking lot for, like, almost a year...
At its own speed | voice-natural-pace | About 3.9 words/s here
* Slowed down | voice-paced | About 3.2 words/s
```

### Run 3: does more training help?

If step 1000 was better than 500, maybe 2,000 would be even better? So I ran it again for 2,000 steps, slowed everything down to 3.2, and did one more blind test:

```bars
title: Final blind test, out of 10
max: 10
* Step 1000, slowed | 8.5 | Run 2
Step 1500, slowed | 8.5 | Run 3
Qwen3-TTS + clip | 7.5 | Zero-shot
Step 1250, slowed | 7.5 | Run 3
Step 1000, own speed | 7 | Run 2
Step 2000, slowed | 7 | Run 3
note: Average of two samples per voice, one listener (me).
```

So no, not really. Step 2000 was worse, and step 1500 only tied with the step 1000 I already had. But two things were clear: both of them beat Qwen3 with a clip, and slowing it down took the same model from 7 to 8.5.

I had to pick one, and the automatic score liked step 1500 more (0.88 vs 0.85). So I went with 1500, and moved on to the API.

## Putting it on Modal

A model sitting in a folder isn't something I can call at any time, so I put it on Modal. I wrote a small app that loads VoxCPM2 with my LoRA on a GPU, generates the audio, and slows it down to 3.2 words per second. Once I deployed it, Modal gave me a URL.

Then I made a small script on my laptop that calls that URL. I type what I want to say, and I get back an audio file of me saying it.

### And then I changed my mind

Now that I could type anything and hear it, I started giving it longer, more casual text, the way I'd really use it. And I kept liking step 1000 more than 1500. So I swapped them, and **step 1000 is the final model.**

Here it is, next to the zero-shot clone it had to beat:

```voices
title: The final model on a full paragraph
text: Okay, so here's the thing about startups that nobody tells you. Everyone talks about the idea, but the idea is maybe ten percent of it...
* My model | voice-long-ours | No clip, slowed to 3.2 words/s
Qwen3-TTS | voice-long-qwen | With a clip of me, own speed
```

I also tested it on my family. They know my voice better than anyone, and **they couldn't tell which one was me and which one was the model.**

## What I'd tell you if you try this

1. **If you want a model that works without a clip, don't train it with one.** Mine just copied from it and never learned my accent.
2. **Check your eval against your own ears first.** And test it on the kind of text you'll really use. Mine only had short sentences, so it missed how paragraphs sounded.
3. **You don't need hours of audio.** I got here with 23 minutes and \$12.71 of free credit.

The model only knows how I sound, not what I'd say. If you want an "um", you have to type it.

Next, I want to turn everything I did by hand here into one flow, where you upload your voice and get your own API.
