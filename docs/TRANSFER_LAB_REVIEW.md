# Transfer Lab review

A review of BZA pull request 3 and TempleDB pull request 5, what was fixed, what was measured, and what to do next. December 2026. TRANSFER_LAB.md says how to run the lab.

## In short

- **No result from the merged version should be read as evidence about a lesson.** Its pass rule had no control arm and no uncertainty for trained models, and its student could not learn the task in the form it was asked.
- The training itself was sound: assistant-only loss, matched starting adapters, same questions in the same order.
- **The task can be learned.** The same small student, allowed to write its working, reached 98% on new numbers. It stayed near chance on new layouts: it had learned a recipe and not the idea. That difference is what this lab should measure.
- **The two RTX 6000 Ada cards have not been tested.** Neither was reachable from here. Everything below ran on a 4 GB Quadro P2000.

## Results

Both used Qwen2.5 0.5b on the Quadro P2000 with seed 41. **One seed gives no interval, so these say whether the instrument works and not how large an effect is.**

**The control.** The same questions, three epochs, once with only the answer to learn and once with the working written out. Share right on unseen questions:

| Family | Answer only | With working |
|---|---|---|
| Ratio (training layout, new numbers) | 53% | **98%** |
| Long | 48% | 70% |
| Fork | 47% | 57% |
| Branch | 47% | 55% |
| Mean of the four | 49% | 70% |
| Gate | 60% | 60% |
| Ordering (unrelated) | 51% | 46% |

Before training neither gave a usable answer to most questions (70% and 89% had none), so the gain over the untrained model is partly learning the format.

**The lesson.** One paired run with the pricing lesson, one epoch, answer only:

| Arm | Untrained | Trained | After unrelated training |
|---|---|---|---|
| N, no lesson | 50.4% | 48.7% | 50.0% |
| E, worked example | 50.4% | 51.2% | 50.0% |
| S, shuffled words | 50.4% | 50.8% | 50.0% |
| M, the lesson | 50.4% | 48.3% | 50.0% |

M − E is −2.9 points, with −7.9 to +1.7 from resampling the puzzles alone. Every arm is at chance, so this is no evidence for or against the lesson: a student that cannot learn the task cannot show what a lesson adds. It did not pass the screen.

## Findings, most serious first

### 1. The student answers in one step and cannot use the lesson

The trainer grades one token, Y or N. To follow "price every good, add up both sides, compare", a student has to do all of it before its first word. The control below shows what that costs: same model, same questions, same optimiser, and only the version that writes its working learned anything.

### 2. One average hid two different results

Fork, long, branch and ratio items all fall to one check: is the conserved total the same? It is right on every such item of the banks for seeds 41 and 42. Their mean was the headline score.

They are not equally hard to a student, and that is their value. Ratio has the training layout with new numbers. Fork, branch and long have new layouts. The control below scored 98% on ratio and near chance on fork and branch, because it had learned a formula for one layout. The mean, 70%, says neither. **Read the families apart.** Ratio shows that a recipe was learned. Fork and branch show whether the idea was. Fork, long and branch also use the same ten pairs of trade rates as the training chains.

All of them are still one invariant, in worlds we wrote. Success would say nothing about other ideas.

### 3. The pass rule let noise through and kept real effects out

It asked for a 5 point average, two positive seeds of three, and fixed limits of 3 points on two other banks. In simulation a lesson with no effect passed 3.5 to 9.5% of the time, and one with a true 20 point effect passed only 39 to 59%, because the 3 point limits trip on ordinary noise in 120 yes/no items. **Fixed:** five seeds, four arms, an interval over seeds, and M must beat each control.

### 4. Nothing ruled out "any text helps"

There was no arm without a lesson and none with an empty one. **Fixed:** N has no text and S has M's own words shuffled.

### 5. The gate bank leaked its answers

Impossible targets usually had more goods than the start, so counting goods scored 85 to 87%. **Fixed** in exchange-2: every target has fewer. Direction alone still decides half of the negatives, which is the point of that bank.

### 6. "Retention" was not memory

It compared two arms after 16 unrelated updates, without the untrained baseline that had been measured for it. **Fixed:** what each arm kept is now measured against its own baseline. It is still interference and not time.

### 7. Jobs could lie about their state

A killed supervisor showed as running forever, and a reused process number could revive it. Its arms ran on and held the GPU. A failure on the second card went unseen until the first finished. Nothing could be resumed. **Fixed,** with tests that kill real processes, and stopped and resumed on a real run.

### 8. Results could not be traced

Seeds, bank digests and a model fingerprint were recorded. The source revision was not, torch was installed apart from the pinned list, and flake.lock did not exist. **Fixed.**

### 9. The preview channel followed a dead branch

After the merge its branch would never move, so the preview would have stayed at the revision before every later fix. **Fixed.** Update, rollback, a revision with failing tests and rewritten history are now tested against a real repository.

### What was right

- Loss is on the answer token only, and one position is not off by one. The trainer's score was compared with the ordinary Hugging Face loss.
- Paired arms start from byte-identical adapters. Questions, order and step counts match. Token counts do not, and are recorded.
- No question appears in two banks. Banks are balanced.
- The endpoints accept loopback only, check the origin, and need a custom header.
- Nothing writes to the public concept atlas. Candidate lessons stay in the lab's own database.

Dropout drew different masks for prompts of different length, which adds noise between arms. It is now off.

## Surviving TempleDB

Both pull requests existed only on GitHub. TempleDB publishes from its database, so the next publication would have been refused, or would have removed them. They were imported file by file and compared by hash: 18 files in BZA (commit 3B8F9D3E), 4 in TempleDB (82AB9E89, FE777917). A publication since then kept the merge in its history and changed only the files it meant to. **Anything merged on GitHub must be imported the same way before the next publication.**

## TempleDB

**The failing Nix Build check.** The workflow looked for "Getting Started" in the help text. The help is generated now and no longer says that. The check asks for what the help does say.

**Tests that never ran.** Pull request 5 added a test that needs FastAPI, which the workflow did not install. Collection stopped there, none of 2,026 unit tests ran, and `|| true` turned that green. Before it, 19 failures and 7 errors were hidden the same way. The workflow now installs what the tests need and fails when they fail. Its first run on GitHub found 8 more tests that only worked on one machine. With those fixed it passes: 2,031 passed, 14 skipped.

**Rollback did not roll back.** `templedb deploy rollback` deployed the current code, then wrote the old commit's hash on the new row. After a failed deployment it refused, saying there was nothing to go back to. `deploy run --commit` wrote only the files that commit had changed (9 of 1,102 for BZA) over the current tree. It had never been used. Now a commit is rebuilt whole from its history, rollback deploys that, and it refuses **before changing anything** when the old deployment recorded no commit, when history lacks a file, or when the project ships through `deploy project`, which can only ship what is published. BZA is one of those: 381 of its 386 successful production deployments did not record their commit. New ones do.

**`vcs add`** warned about and skipped a file made since the last scan, and committed the rest. It now scans once and adds it.

**Pages.** The Transfer Lab page showed M − E without uncertainty; it now shows intervals, controls and the reason a run did not pass. The home page's concept graphs drew three links and did not say there were more; that preview has since been replaced.

Left alone: `templedb_launcher.py` in the root crashes and nothing uses it.

## Machines

| | Found |
|---|---|
| Two RTX 6000 Ada | not reachable from this session, so **untested** |
| zMothership3, Quadro P2000 4 GB | used for all runs. Its running driver is 580; the installed system already has 595, which dropped this card. **The next reboot loses the GPU**. The Nix build of PyTorch does not support this card (it needs CUDA capability 7.0, the card has 6.1), so runs here use lab/requirements-train.txt |
| zMothership2, Quadro M1000M | already lost to driver 595 |

For both laptops `hardware.nvidia.package = config.boot.kernelPackages.nvidiaPackages.legacy_580;` keeps the card. That is a system change and was not made.

On the two-card desktop, run in this order: `nvidia-smi`, `bza-lab train CARD --profile cpu-check`, one seed on one GPU, then `--profile dual-gpu`. Scheduling, per-process card visibility and failure handling were tested with stand-in processes, not two real cards.

Weights in BF16 take about 1 GB for 0.5b, 3 GB for 1.5b, 6 GB for 3b and 15 GB for 7b. 7b fits easily in 48 GB and is Apache 2.0; **the 3b that the first guide recommended is licensed for research only.**

## What others have found

| Work | What it says for this lab |
|---|---|
| [Reasoning Gym](https://arxiv.org/abs/2505.24760) | Over 100 generators with verifiers. Reports transfer between domains after training on algorithmic tasks. A ready source of tasks from outside our generator. |
| [DreamCoder](https://arxiv.org/abs/2006.08381), [LILO](https://arxiv.org/abs/2310.19791) | An abstraction earns its place by making solutions to many tasks shorter. LILO found that giving a model learned abstractions without names and documentation did not help, and sometimes hurt. |
| [SkillEvolBench](https://arxiv.org/abs/2605.24117) | Agents "often adapt locally but rarely form robust reusable skills", and raw examples often beat distilled skills. **So raw examples are the control to beat.** |
| [Programming by Backprop](https://arxiv.org/abs/2506.18777) | Models of 4B and up can learn to carry out a written instruction, if training first links instructions to behaviour. Instructions alone were not enough. Without that stage our lessons have no reason to work. |
| [Simple explanations for out-of-context reasoning](https://arxiv.org/abs/2507.08218) | Some apparent rule learning in LoRA is one constant vector added everywhere. Test for it before claiming an abstraction. |
| [SOAR](https://arxiv.org/abs/2601.18778) | Rewards a teacher by how much a student improves on held-out hard problems. Closest to our aim. Rewards the teacher invented for itself were unstable. |
| [Skill-It](https://arxiv.org/abs/2307.14430), [Self-Evolving Curriculum](https://arxiv.org/abs/2505.14970) | Skills have an order that can be measured, and training by measured progress beats uniform sampling in their tests. |
| [The Refutability Gap](https://arxiv.org/abs/2601.02380) | Claims of discovery by models often leave out failed attempts and counterfactuals. Keep every candidate, and every loss. |

SkillEvolBench, Programming by Backprop and SOAR were read in part, the others as abstracts or summaries.


## Next

Each step has a result that would stop it.

**1. An instrument that works.** Let the student write its working. Run the positive control (`lab/working.py`) with 7b on one card. *Stop if* worked training does not clearly beat answer-only training: then no lesson could show an effect here.

**2. More than one idea.** Add worlds whose answers need different invariants: parity (tiles and colourings), a quantity that only falls (termination), modular remainders, symmetry. Take some from Reasoning Gym, so we did not write them all. Hold out whole worlds. Report results per world and never average them into one number.

**3. Fair opponents.** Keep N, E and S. Add raw examples with the same token budget as the lesson. Add a constant steering vector trained on the same data. A lesson has to beat both.

**4. Invent and test.** A model proposes a lesson with a small program that carries it out. The program is run against exact search on fresh items, and a wrong one is dropped before any training. The rest are ranked by how much a student improves on held-out worlds, per token of lesson. The inventor sees scores on development worlds only. The final worlds are used once.

**5. Compose.** Teach two accepted ideas separately, then ask questions that need both. Compare with training on the combined questions directly. This is the strongest test here of an idea being a part and not a trick.

**6. Keep what survives.** Accepted ideas are candidates in the lab, with their program, their scores, their failures, the source revision and the weights' hash. They can be linked from the concept graph as *candidate*. **Only a person moves one into the atlas,** and the link says who and on what evidence. A failed repeat lowers it again.

**7. People, later.** There are no participants, and nothing above needs any. Personal practice can use the same questions with order and lesson assigned by seed, as one person's record and not as evidence about people.

### What two 48 GB cards allow

Time per arm for 7b has to be measured there first. One seed on one card gives it, and `bza-lab jobs` shows it. Twenty arms run two at a time, so a full run takes ten times one arm. Do not start it until step 1 has passed.

