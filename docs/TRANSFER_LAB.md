# Transfer Lab · local pilot

A learner invents a lesson, other learners try it, and a paired experiment measures whether it travels to unfamiliar machines. This is a local, single-operator prompt experiment. No Supabase account, deployment or hosted model key is required.

## First five minutes

From the BZA root, launch the UI and leave it running.

~~~sh
nix run .#lab -- serve
~~~

Open [the local lab](http://127.0.0.1:8775/). In another terminal with an existing local Ollama service on port 11434, run

~~~sh
ollama pull qwen2.5:3b
nix develop .#lab
bza-lab practice
~~~

Watch the dashboard, then choose **Play this same set**. The browser reuses the seed, dataset and lesson. Model and human attempts stay separate. Resetting the inventory resets only the scratchpad. Answer the original question. Click **Leave** to return to setup and **Resume** for your most recent browser session. The lesson shelf accepts both human and model proposals. Select **Try lesson** for fresh practice.

The Learn header opens the same HTML with offline snapshot support on a hosted BZA site. For live updates use the loopback server. There is no background upload. To inspect another workstation's results, run `bza-lab snapshot > progress.json` and load it from the hosted page. The snapshot contains lesson text, authors and recent aggregate scores. Inspect it before sharing.

The root flake keeps its default output for the existing Cathedral overlay. Run `nix build .#checks.x86_64-linux.lab` to run the standard-library tests. From a checkout without Nix, use Python 3.12 and replace `bza-lab` with `python3 lab/lab.py`. For tests run `cd lab && python3 -m unittest -v`. flake.lock fixes the package set.

## Two independent GPU workers

Use an existing NVIDIA-enabled Ollama installation (for example the [NixOS Ollama service](https://wiki.nixos.org/wiki/Ollama) with pkgs.ollama-cuda). The small CPU-only lab shell does not install drivers, model weights or Ollama. For two idle GPUs, run each command in a separate terminal as the same user, on unused ports. No need to replace your system service.

~~~sh
CUDA_VISIBLE_DEVICES=0 OLLAMA_HOST=127.0.0.1:11435 ollama serve
CUDA_VISIBLE_DEVICES=1 OLLAMA_HOST=127.0.0.1:11436 ollama serve
~~~

In the lab shell run

~~~sh
export OLLAMA_HOST=127.0.0.1:11435
ollama pull qwen2.5:3b
bza-lab practice --ports 11435 11436
~~~

Check nvidia-smi while it runs. Both processes must see the same model digest. Each worker runs all lessons for its assigned items. With a single service omit --ports throughout. Always put --ports last. The default model is the Ollama build of Qwen2.5 3B, with quantization determined by your tag. Record the tag and keep that model locally. Override with --model. Choose an instruction model that supports plain chat and can answer within 256 generated tokens.

## Discover, review, freeze, transfer

The following commands use Bash in the lab shell. Run one step at a time.

~~~bash
bza-lab invent --count 12 --seed 811 --ports 11435 11436
~~~

Each sampled lesson appears on the dashboard with its ID. The inventor receives 48 examples with outcomes and distances, no canonical concept names. Preserve unsuccessful ideas. Manually check the rule and its counterexample, reject answer keys and false claims, and shortlist at least two IDs. Copy IDs from the shelf or terminal. You can also use `bza-lab teach 'Your lesson here'`. The CLI accepts human lessons in the candidate slot too.

~~~bash
read -r -p "First ID: " first
read -r -p "Second ID: " second
bza-lab rank "$first" "$second" --pairs 3 --seed 812 --ports 11435 11436
~~~

Use highest development accuracy among valid cards, then shorter text, then lexical ID. If none qualifies, stop. The dev run uses 120 questions per candidate with --pairs 3. Select once before the test. Write a matched ablation by replacing the reusable operation with local steps while retaining vocabulary and length. The same example is automatically prepended to the candidate and ablation. Do not include it twice. Check lengths manually. The lab does not enforce equivalent token budgets.

~~~bash
read -r -p "Winning ID: " winner
read -r -p "Edited control lesson: " edited
bza-lab trial "$winner" --ablation "$edited" --pairs 3 --seed 813 --ports 11435 11436
~~~

This freezes five lessons and runs 720 questions per arm. Default --pairs 1 runs 240 per arm for debugging. Use fresh seeds for actual experiments. The run ID prints before inference. After interruption use the original checkout and model. Each committed answer is unique by run, arm and item.

~~~bash
read -r -p "Run ID: " run
bza-lab resume "$run" --ports 11435 11436
bza-lab report "$run"
~~~

The UI shows completion by arm but withholds trial scores until all arms finish. A fresh chat is constructed per question. The final non-empty line must equal YES or NO, ignoring case. Malformed answers count as misses. Raw outputs and elapsed seconds are local in ~/.local/state/bza-lab/lab.sqlite. Override BZA_LAB_HOME consistently across terminals. Keep the database private. The seed and labels are reproducible by the operator. This is not a blinded multi-user research server.

### Read the result

Ø is no lesson, E is a worked search strategy, M is the candidate plus example, H is a human-authored pricing rule, A is your ablation. Check all five scores. M beating E while tying A leaves weak evidence for the proposed operation.

At full size there are 120 ordinary chains, 120 warehouse rephrasings, 240 structural shifts (fork, longer chain, branch, larger ratios), 120 one-way boundary cases and 120 unrelated ordering items. Each group is answer balanced. The exact search visits nonnegative inventories reachable by the moves. Every generated rule preserves a positive weighted total bounded by 60, so the search terminates. Gate totals may reach 150, to leave room for targets of every size. Half of the gate negatives preserve the total and need a trade that only runs the other way; every gate target has fewer goods than its start, so counting goods gives nothing away. (Before exchange-2 it answered 85% of the gate items.) The UI shows the difference in percentage points. JSON reports use fractions.

The primary effect averages M minus E within each structural rule set and equally across four structures. The report resamples ten rule sets within each structure 10,000 times. Screen for ≥5 percentage points, positive lower interval bound and gate loss ≤3 points. This interval covers variation among sampled rules for a fixed card and model. It cannot establish novelty, persistent weight changes, or broad generalization. No test results feed ranking. Reusing seeds or editing cards after seeing results compromises the comparison.

## TempleDB projection

Use the source checkout of TempleDB with its normal Python runtime, initialized database and cr-sqlite configuration. Run from BZA, preserving BZA_LAB_HOME. The adapter uses TempleDB's existing db_utils.transaction and entity_projection functions directly. There is no second schema migration or change to TempleDB CLI dispatch.

~~~sh
PYTHONPATH="$HOME/templedb/src${PYTHONPATH:+:$PYTHONPATH}" python3 lab/lab.py project "$run"
~~~

Set TEMPLEDB_PATH if your initialized database is elsewhere. Project only finished trials you want in the graph. New kinds inherit TempleDB's default **fleet** scope. The bza-transfer authority projects a bza_trial, a model tag and content-addressed lesson nodes with evaluates and tested_* edges. Edges carry run settings, model and source digests, scores and paired transfer results. Original prompts, lesson bodies, participant records and raw answers stay local. Repeating the command upserts the same graph. Trial records are experimental evidence. They never grant human mastery or promote a candidate to the public atlas.

## Optional Reasoning Gym

The exchange engine implements indexed seeded entries with question, answer, metadata and score_answer. For a second environment, use the actual upstream dataset and grader in both processes. From the development shell, use the same environment for serve and practice. On NixOS use a compatible Python wheel environment if native dependencies need system libraries.

~~~sh
uv venv --python "$(command -v python3)" lab/.venv
uv pip install --python lab/.venv/bin/python reasoning-gym==0.1.25
lab/.venv/bin/python lab/lab.py serve
# Another terminal
lab/.venv/bin/python lab/lab.py practice --env leg_counting
~~~

The optional dataset uses upstream partial credit. The five-arm experiment is restricted to exchange. Both browser routes and terminal workers share core.observe, core.submit, core.propose, the session ledger and core.dashboard. Browser access is limited to practice, proposals and summaries. The browser never gets the private dataset object.

## Research lineage and limits

- [Reasoning Gym](https://arxiv.org/abs/2505.24760) motivates procedural tasks and independent scoring. [Upstream code](https://github.com/open-thought/reasoning-gym) supplies the optional leg-counting environment.
- [DreamCoder](https://arxiv.org/abs/2006.08381) motivates discovering reusable operations and evaluating reuse. Our lessons are plain language with human review. They are not executable program synthesis.
- [Skill-It!](https://arxiv.org/abs/2307.14430) motivates recording directional transfer effects by skill. This pilot does not automate curriculum allocation.

The first release covers discovery and prompt transfer. Paired LoRA training is now available below. Adaptive simulator queries, formal lesson validation, fully matched text budgets, hidden evaluator infrastructure and automatic atlas publication remain future work.

## Paired LoRA · solo workstation

No participants, human scores or hosted AI accounts are required. TempleDB and the BZA job supervisor run on the same machine. The browser can use your own card, an invented card or a completed prompt trial. Starting directly from a card is exploratory. Prefer a frozen trial for an experiment and record your selection before running it.

### Set it up

**With Nix.** This brings Python, PyTorch with CUDA, Transformers and PEFT at the versions in flake.lock. Only the driver comes from the machine.

~~~bash
export BZA_MODEL=$(nix run .#lab -- model 7b)   # pinned revision, every file checked by sha256, resumable
nix run .#lab-train -- serve
~~~

Models are 0.5b, 1.5b, 3b and 7b, all Qwen2.5 Instruct, listed in lab/models.json. **The 3b weights are licensed for research only**; the others are Apache 2.0. The first build downloads several GB and compiles NCCL, which no public cache has at this revision; allow an hour or more.

**As a NixOS service.** Import `bza.nixosModules.lab` and set

~~~nix
services.bza-lab = { enable = true; training = true; model = "7b"; };
~~~

It serves on loopback port 8776 as its own user, fetches and checks the model first, and keeps everything in /var/lib/bza-lab. Restarting the service does not end a training job.

**Without Nix**, or on a card older than Volta (CUDA capability below 7.0, such as a Quadro P2000), which the Nix build of PyTorch has dropped:

~~~bash
uv venv --python 3.12 lab/.venv
uv pip install --python lab/.venv/bin/python -r lab/requirements-train.txt
export BZA_TRAIN_PYTHON="$PWD/lab/.venv/bin/python"
export BZA_MODEL=$(python3 lab/lab.py model 0.5b)
~~~

### Run it

~~~bash
bza-lab teach 'Your lesson'                      # prints the card's ID
bza-lab train CARD --profile cpu-check           # a minute; tests the machinery, not the lesson
bza-lab train CARD --profile single-gpu --seeds 41
bza-lab train CARD --profile dual-gpu            # seeds 41 to 45
bza-lab jobs
bza-lab stop-job JOB
bza-lab resume-job JOB                           # keeps finished arms, repeats unfinished ones
~~~

Or use the lab page, or **Transfer Lab** in TempleDB's web GUI. Look at one seed before paying for five. One GPU runs one arm at a time; two GPUs run two arms at a time, each process seeing one card. Stop Ollama first. One data directory runs one job at a time. Do not run two deployments on the same GPUs.

A job whose supervisor dies shows as interrupted, and its arms stop by themselves. The first arm that fails stops the others. Resuming refuses if the code or the model's bytes have changed.

### What the scores mean

Every seed trains four adapters from the same base weights and the same initial adapter, on the same questions in the same order. They differ only in the text shown with half of the 1,024 training items:

| Arm | Text |
|---|---|
| N | none |
| E | the worked example |
| S | M's own words, shuffled |
| M | the worked example and the candidate lesson |

N shows what the questions teach by themselves. S has M's length and vocabulary without its meaning.

Rank 16, alpha 32, no dropout, Q and V projections, AdamW at 1e-4, 64 updates of 16 items. Only the final Y or N token has loss. Every status file has the loss and gradient norm of each update, how far the adapter moved, how often the student said yes, tokens used and peak memory.

The untouched model and each adapter answer 240 structural items (four families), 120 directed gate items and 120 unrelated ordering items, without lessons. 16 updates on ordering items follow and then a second, separate bank. That measures what survives other training. It is not memory over time.

A run passes the screen only if all of these hold: a real model; every control ran; M improved on the untrained model; M beats E by at least 5 points; the 95% interval over seeds for M minus **each** control is above zero; and no agreed loss on gate or ordering items. In simulation with five seeds the rule passes a useless lesson at most once in a thousand runs. The price is power: a true 20-point effect passes about 60% of the time, and effects under 10 points rarely do.

**What a pass would mean.** All four structural families are answered by one check: is the conserved total the same? They are one idea in four costumes, and training chains share their rule sets with three of them. A pass says that this lesson helped this model use that one invariant on these generators. It does not show that a lesson is new, or that it helps elsewhere. See TRANSFER_LAB_REVIEW.md.

Artifacts live in ~/.local/state/bza-deploy/preview/data/jobs/JOB_ID for managed preview, or $BZA_LAB_HOME/jobs for an unmanaged server. Inspect plan.json, state.json, run.log and the SEED-ARM directories with their status, per-question scores and train/ and interference/ checkpoints. The base model fingerprint, code digest, token counts, seed schedule and initial adapter checks are recorded. Failed jobs retain logs. An unfinished arm starts again from its beginning on resume. TempleDB reads live state through BZA's local API. The project command above still publishes prompt trials only.

### Releases and rollback

Stable follows master on port 8776. Preview uses port 8775 and follows the branch in BZA_PREVIEW_BRANCH; once that branch is merged it follows master too. Set BZA_REMOTE if your checkout does not call GitHub origin. Each has its own data directory, installation pointer and detached Git worktrees. These are local lab deployments. They do not deploy the public Next.js site or change production TempleDB. An unmanaged checkout on port 8775 is labeled checkout and does not check the network for updates.

Managed serve checks origin at startup and every 30 minutes. BZA and the TempleDB Transfer Lab page display a notification on fast-forward updates. Review the revision before running update. It installs beside the old worktree and runs the Python tests before switching the pointer. Your running process stays on its original revision. Stop and restart serve after jobs finish. An update never overwrites a dirty development checkout or deletes old runs. After dependency changes reinstall the matching requirements. Rollback switches code only and does not undo data or environment changes.

~~~bash
python lab/release.py preview check
python lab/release.py preview update
python lab/release.py preview serve
# If needed, after stopping the server
python lab/release.py preview rollback
python lab/release.py preview serve
~~~

Use stable instead of preview for the merged version. Run these commands from the original checkout. Background checks require working noninteractive Git credentials for private repositories.
