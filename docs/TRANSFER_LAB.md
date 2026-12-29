# Transfer Lab · local pilot

A learner invents a lesson, other learners try it, and a paired experiment measures whether it travels to unfamiliar machines. This is a local, single-operator prompt experiment. No Supabase account, deployment or hosted model key is required.

## First five minutes

From the BZA root, launch the UI and leave it running.

~~~sh
nix run .#lab -- serve
~~~

Open [the local lab](http://127.0.0.1:8765/). In another terminal with an existing local Ollama service on port 11434, run

~~~sh
ollama pull qwen2.5:3b
nix develop .#lab
bza-lab practice
~~~

Watch the dashboard, then choose **Play this same set**. The browser reuses the seed, dataset and lesson. Model and human attempts stay separate. Resetting the inventory resets only the scratchpad. Answer the original question. Click **Leave** to return to setup and **Resume** for your most recent browser session. The lesson shelf accepts both human and model proposals. Select **Try lesson** for fresh practice.

The Learn header opens the same HTML with offline snapshot support on a hosted BZA site. For live updates use the loopback server. There is no background upload. To inspect another workstation's results, run `bza-lab snapshot > progress.json` and load it from the hosted page. The snapshot contains lesson text, authors and recent aggregate scores. Inspect it before sharing.

The root flake keeps its default output for the existing Cathedral overlay. Run `nix build .#checks.x86_64-linux.lab` to run the standard-library tests. From a checkout without Nix, use Python 3.12 and replace `bza-lab` with `python3 lab/lab.py`. For tests run `cd lab && python3 -m unittest -v`. Keep the generated flake.lock with your checkout to reproduce the resolved package set.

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

At full size there are 120 ordinary chains, 120 warehouse rephrasings, 240 structural shifts (fork, longer chain, branch, larger ratios), 120 one-way boundary cases and 120 unrelated ordering items. Each group is answer balanced. The exact search visits nonnegative inventories reachable by the moves. Every generated rule preserves a positive weighted total bounded by 60, so the search terminates. Gate negatives preserve that total yet cannot be reached. The UI shows the difference in percentage points. JSON reports use fractions.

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

### Install the preview

Use a trusted Git checkout with origin pointing to NotBrianZach/bza. In the root:

~~~bash
nix develop .#lab
uv venv --python "$UV_PYTHON" lab/.venv
export BZA_TRAIN_PYTHON="$PWD/lab/.venv/bin/python"
uv pip install --python "$BZA_TRAIN_PYTHON" torch==2.6.0 --index-url https://download.pytorch.org/whl/cu124
uv pip install --python "$BZA_TRAIN_PYTHON" -r lab/requirements-train.txt
python lab/release.py preview update
python lab/release.py preview cli teach 'Choose a price for A. Price B and C so every move preserves the sum. If totals differ, reject. If equal, check that the required directions are legal.'
python lab/release.py preview serve
~~~

The wheel above targets CUDA 12.4. Use the CPU wheel index ending in /whl/cpu for a CPU-only installation. Keep BZA_TRAIN_PYTHON exported when restarting. You can also run the service directly through the venv. The flake supplies a Python shell and library search paths. The large training dependencies and weights live outside the Nix store.

In TempleDB's web GUI choose **Transfer Lab → preview → CPU check → Launch paired run**. Use the matching TempleDB branch with the Transfer Lab router. Both dashboards show the two arms and their loss. This smoke test uses a tiny random Qwen2 model, 128 examples and 8 updates per arm, followed by one interference update. The test confirms adapter changes and matched initializations. No inference about the lesson is valid from it.

For actual GPU work, obtain the Hugging Face checkpoint (an Ollama quantization cannot replace it). Ensure there is space for the model, Python wheels, six adapters and their retention checkpoints.

~~~bash
export BZA_MODEL="$HOME/.local/share/bza-models/qwen2.5-3b-instruct"
lab/.venv/bin/huggingface-cli download Qwen/Qwen2.5-3B-Instruct --local-dir "$BZA_MODEL"
python lab/release.py preview serve
~~~

Restart the server with both exported variables before selecting **Two GPUs**. Stop competing Ollama jobs first. This profile uses CUDA devices 0 and 1, swaps the assignment between seeds and runs one pair at a time. The single-GPU profile runs the same arms sequentially on device 0. Each deployment serializes training with a file lock. Do not run two deployments against the same GPUs at once.

For model-generated candidates in a second shell, or for headless operation:

~~~bash
python lab/release.py preview cli invent --count 4
python lab/release.py preview cli snapshot
read -r -p "Card or completed trial ID: " source
python lab/release.py preview cli train "$source" --profile dual-gpu
python lab/release.py preview cli jobs
~~~

### What the scores mean

Each of seeds 41, 42 and 43 starts from fresh BF16 base weights with identical adapter initialization inside the pair. Rank 16, alpha 32, dropout .05, Q and V projections, AdamW at 1e-4. E and M receive identical questions, order and answer tokens. A different prompt lesson is shown on the same 512 of 1,024 examples. Only the final Y or N token receives loss. Input length differences are logged. Each adapter takes 64 optimizer steps of 16 examples (microbatch 2). Classification uses the higher of the Y and N logits. This differs from the earlier free-text Ollama trial, so compare E and M within this experiment.

Measure the untouched model and the adapted model with lessons removed. Evaluate four structural families (60 each), 120 directed cases and 120 ordering controls. Then take 16 updates on 256 unrelated ordering examples and retest on a separate matched bank. The matched score after interference is a second M minus E contrast, not a time-based memory test. Exact duplicate questions are excluded across these banks and against a supplied parent trial. The original public generator and rule families are reused, so this is a pilot, not a sealed replication on unseen topologies. The summary marks a positive screen only with average structural improvement ≥5 points, at least two positive seeds and mean gate and ordering losses each ≤3 points. Read individual seed results too.

Artifacts live in ~/.local/state/bza-deploy/preview/data/jobs/JOB_ID for managed preview, or $BZA_LAB_HOME/jobs for an unmanaged server. Inspect plan.json, state.json, run.log and the SEED-ARM directories with their status, per-question scores and train/ and interference/ checkpoints. The base model fingerprint, code digest, token counts, seed schedule and initial adapter checks are recorded. Failed jobs retain logs. Relaunch as a new pair after correcting a failure. Interrupted adapter jobs do not resume mid-optimizer. TempleDB reads live state through BZA's local API. The project command above still publishes prompt trials only.

### Releases and rollback

Preview follows codex/bza-transfer-lab-de072c7 on port 8765. Stable follows master on port 8766 and becomes available when the lab is merged. Each has its own data directory, installation pointer and detached Git worktrees. These are local lab deployments. They do not deploy the public Next.js site or change production TempleDB. An unmanaged checkout on port 8765 is labeled checkout and does not check the network for updates.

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
