# services.bza-lab: the Transfer Lab on loopback, as an ordinary user, with its model.
self:
{ config, lib, pkgs, ... }:
let
  cfg = config.services.bza-lab;
  lab = self.packages.${pkgs.stdenv.hostPlatform.system}.${if cfg.training then "lab-train" else "lab"};
  environment = {
    BZA_LAB_HOME = "/var/lib/bza-lab";
    BZA_MODELS = "/var/lib/bza-lab/models";
  };
  hardening = {
    User = "bza-lab";
    Group = "bza-lab";
    StateDirectory = "bza-lab";
    StateDirectoryMode = "0700";
    ProtectSystem = "strict";
    ProtectHome = true;
    PrivateTmp = true;
    NoNewPrivileges = true;
  };
in
{
  options.services.bza-lab = {
    enable = lib.mkEnableOption "the BZA Transfer Lab on loopback";
    port = lib.mkOption {
      type = lib.types.port;
      default = 8776;
      description = "Loopback port. TempleDB's page looks for stable on 8776 and preview on 8775.";
    };
    training = lib.mkOption {
      type = lib.types.bool;
      default = false;
      description = "Include PyTorch and PEFT, for paired LoRA runs.";
    };
    model = lib.mkOption {
      type = lib.types.nullOr (lib.types.enum (lib.attrNames (lib.importJSON ./models.json)));
      default = null;
      example = "7b";
      description = ''
        Model to fetch, check and train. Kept in the state directory and not the Nix store.
        The 3b weights are licensed for research only; the others are Apache 2.0.
      '';
    };
  };

  config = lib.mkIf cfg.enable {
    assertions = [{
      assertion = cfg.model == null || cfg.training;
      message = "services.bza-lab.model needs services.bza-lab.training.";
    }];
    users.users.bza-lab = { isSystemUser = true; group = "bza-lab"; extraGroups = [ "video" "render" ]; };
    users.groups.bza-lab = { };
    environment.systemPackages = [ lab ];

    systemd.services.bza-lab-model = lib.mkIf (cfg.model != null) {
      description = "Fetch the Transfer Lab's model";
      wants = [ "network-online.target" ];
      after = [ "network-online.target" ];
      inherit environment;
      serviceConfig = hardening // {
        Type = "oneshot";
        RemainAfterExit = true;
        TimeoutStartSec = "infinity";
        ExecStart = pkgs.writeShellScript "bza-lab-model" ''
          set -e
          ln -sfn "$(${lab}/bin/bza-lab model ${cfg.model})" "$BZA_LAB_HOME/model"
        '';
      };
    };
    systemd.services.bza-lab = {
      description = "BZA Transfer Lab";
      wantedBy = [ "multi-user.target" ];
      # Not required: practice works while the model is still coming.
      wants = lib.optional (cfg.model != null) "bza-lab-model.service";
      environment = environment // lib.optionalAttrs (cfg.model != null) {
        BZA_MODEL = "/var/lib/bza-lab/model";
      };
      serviceConfig = hardening // {
        ExecStart = "${lab}/bin/bza-lab serve --port ${toString cfg.port}";
        Restart = "on-failure";
        # A run may be hours in. Restarting the page must not end it.
        KillMode = "process";
      };
    };
  };
}
