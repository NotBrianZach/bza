{
  description = "bza — AI-powered bookmark and knowledge management (flake stub), and the Transfer Lab";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-25.11";
    flake-utils.url = "github:numtide/flake-utils";
  };

  # bza is packaged via a Cathedral tarball overlay in
  # system_config/my-overlays.nix. This flake exists only to satisfy
  # the `bza.url = "git://..."` input contract in system_config so
  # nix eval succeeds; the real package on PATH comes from the overlay.
  outputs = { self, nixpkgs, flake-utils }:
    {
      nixosModules.lab = import ./lab/module.nix self;
    }
    // flake-utils.lib.eachDefaultSystem (system:
      let
        pkgs = import nixpkgs { inherit system; };
        # Only the training environment needs unfree packages, for CUDA.
        cuda = import nixpkgs { inherit system; config.allowUnfree = true; };
        # The prebuilt wheels: no compiling, and they carry their own CUDA. They need
        # a Volta card or newer. Older cards need lab/requirements-train.txt.
        training = cuda.python312.withPackages (p:
          let
            torch = p.torch-bin;
            # Their own suites take an hour, and have run against the other build of torch.
            quick = q: q.overridePythonAttrs { doCheck = false; };
            accelerate = quick (p.accelerate.override { inherit torch; });
          in
          [ torch p.numpy p.safetensors p.transformers accelerate
            (quick (p.peft.override { inherit torch accelerate; })) ]);
        # Recorded with every run, so that a result names the code that made it.
        revision = self.rev or self.dirtyRev or "unknown";
        launcher = python: extra: pkgs.writeShellScriptBin "bza-lab" ''
          export BZA_REVISION=''${BZA_REVISION:-${revision}}
          ${extra}
          exec ${python}/bin/python3 ${source}/lab/lab.py "$@"
        '';
        lab = launcher pkgs.python312 "";
        # The driver's own libraries come from the running system.
        lab-train = launcher training ''
          export BZA_TRAIN_PYTHON=${training}/bin/python3
          export LD_LIBRARY_PATH=''${BZA_DRIVER_LIBS:-/run/opengl-driver/lib}''${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}
        '';
        # Preserve the relative path from web.py to the shared BZA page.
        source = pkgs.runCommand "bza-transfer-lab" {} ''
          mkdir -p $out/frontend/public
          cp -r ${./lab} $out/lab
          cp ${./frontend/public/transfer-lab.html} $out/frontend/public/transfer-lab.html
        '';
        app = package: { type = "app"; program = "${package}/bin/bza-lab"; };
      in {
        packages = { inherit lab lab-train; };
        apps.lab = app lab;
        apps.lab-train = app lab-train;
        devShells.lab = pkgs.mkShell {
          packages = [ lab pkgs.python312 pkgs.sqlite pkgs.uv ];
          LD_LIBRARY_PATH = pkgs.lib.makeLibraryPath [ pkgs.stdenv.cc.cc.lib pkgs.zlib ] + ":/run/opengl-driver/lib";
          UV_PYTHON = "${pkgs.python312}/bin/python3";
        };
        devShells.lab-train = pkgs.mkShell { packages = [ lab-train training pkgs.sqlite ]; };
        checks = {
          lab = pkgs.runCommand "lab-tests" { nativeBuildInputs = [ pkgs.git pkgs.procps ]; } ''
          cd ${source}/lab
          ${pkgs.python312}/bin/python3 -B -m unittest
          touch $out
        '';
        } // pkgs.lib.optionalAttrs (system == "x86_64-linux") {
          # With PyTorch: the loss against the usual way of computing it, and a whole job on a tiny model.
          lab-train = pkgs.runCommand "lab-train-tests" { nativeBuildInputs = [ pkgs.git pkgs.procps ]; } ''
          export HOME=$TMPDIR BZA_LAB_HOME=$TMPDIR/lab
          cd ${source}/lab
          ${training}/bin/python3 -B -m unittest test_paired
          card=$(${lab-train}/bin/bza-lab teach 'Give each good a price that every trade keeps.')
          ${lab-train}/bin/bza-lab train "$card" --profile cpu-check
          for i in $(seq 300); do
            state=$(cat $BZA_LAB_HOME/jobs/*/state.json 2>/dev/null || true)
            case $state in *'"complete"'*) touch $out; exit 0;; *'"failed"'*) break;; esac
            sleep 1
          done
          cat $BZA_LAB_HOME/jobs/*/run.log; exit 1
        '';
          lab-module = pkgs.testers.runNixOSTest {
          name = "bza-lab";
          nodes.machine = {
            imports = [ self.nixosModules.lab ];
            services.bza-lab.enable = true;
          };
          testScript = ''
            machine.wait_for_unit("bza-lab.service")
            machine.wait_for_open_port(8776)
            machine.succeed("curl -sf http://127.0.0.1:8776/ | grep 'Transfer Lab'")
            machine.succeed("curl -sf http://127.0.0.1:8776/api/training | grep sources")
            # Nobody reaches it from outside.
            machine.fail("ss -Hltn 'sport = :8776' | grep -v 127.0.0.1")
            machine.succeed("test $(stat -c %a /var/lib/bza-lab) = 700")
          '';
        };
        };
        packages.default = pkgs.writeTextDir "share/bza-stub/README" ''
          bza flake stub. Real overlay-built bza is on PATH; this
          output exists only to satisfy the flake input contract.
        '';
      });
}
