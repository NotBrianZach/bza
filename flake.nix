{
  description = "bza — AI-powered bookmark and knowledge management (flake stub)";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-25.11";
    flake-utils.url = "github:numtide/flake-utils";
  };

  # bza is packaged via a Cathedral tarball overlay in
  # system_config/my-overlays.nix. This flake exists only to satisfy
  # the `bza.url = "git://..."` input contract in system_config so
  # nix eval succeeds; the real package on PATH comes from the overlay.
  outputs = { self, nixpkgs, flake-utils }:
    flake-utils.lib.eachDefaultSystem (system:
      let
        pkgs = import nixpkgs { inherit system; };
        lab = pkgs.writeShellScriptBin "bza-lab" ''
          exec ${pkgs.python312}/bin/python3 ${source}/lab/lab.py "$@"
        '';
        # Preserve the relative path from web.py to the shared BZA page.
        source = pkgs.runCommand "bza-transfer-lab" {} ''
          mkdir -p $out/frontend/public
          cp -r ${./lab} $out/lab
          cp ${./frontend/public/transfer-lab.html} $out/frontend/public/transfer-lab.html
        '';
      in {
        packages.lab = lab;
        apps.lab = { type = "app"; program = "${lab}/bin/bza-lab"; };
        devShells.lab = pkgs.mkShell {
          packages = [ lab pkgs.python312 pkgs.sqlite pkgs.uv ];
          LD_LIBRARY_PATH = pkgs.lib.makeLibraryPath [ pkgs.stdenv.cc.cc.lib pkgs.zlib ] + ":/run/opengl-driver/lib";
          UV_PYTHON = "${pkgs.python312}/bin/python3";
        };
        checks.lab = pkgs.runCommand "lab-tests" {} ''
          cd ${source}/lab
          ${pkgs.python312}/bin/python3 -B -m unittest
          touch $out
        '';
        packages.default = pkgs.writeTextDir "share/bza-stub/README" ''
          bza flake stub. Real overlay-built bza is on PATH; this
          output exists only to satisfy the flake input contract.
        '';
      });
}
