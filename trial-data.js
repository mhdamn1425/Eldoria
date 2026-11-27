// Runtime projection of the official Crystal Trials v1.3 JSON specifications.
export default {
  "enemies": {
    "goblin_scout": {
      "display_name": {
        "ms": "Goblin Peninjau",
        "en": "Goblin Scout"
      },
      "rank": "common",
      "stats": {
        "max_hp": 35,
        "collision_radius_px": 10,
        "scale_factor": 1.0,
        "attack_reach_px": 28,
        "patrol_speed_px_s": 25,
        "chase_speed_px_s": 62,
        "detect_radius_px": 112,
        "leash_radius_px": 170
      },
      "hitbox": {
        "type": "circle",
        "radius_px": 10,
        "feet_anchored": true
      },
      "behavior": {
        "preset": "agile_melee",
        "patrol_pattern": "short_waypoints",
        "surround_player": true,
        "max_simultaneous_attackers_in_group": 2,
        "reposition_after_missed_attack": true,
        "windup_can_be_interrupted": true
      },
      "attacks": [
        {
          "id": "dagger_stab",
          "type": "short_arc",
          "damage": 7,
          "telegraph_seconds": 0.32,
          "active_seconds": 0.12,
          "recovery_seconds": 0.38,
          "cooldown_seconds": 0.95,
          "reach_px": 28,
          "half_width_px": 12,
          "knockback_px": 4,
          "max_hits_per_target": 1,
          "hit_cone_or_lane": "directional",
          "sound_event": "enemy_hit"
        }
      ],
      "drops": {
        "gold": {
          "min": 3,
          "max": 7
        },
        "xp_if_enabled": 5,
        "quest_items": [],
        "once_per_spawn": true
      },
      "assets": {
        "readiness": "SEPARATE_PACK_AVAILABLE_NOT_IN_GAME",
        "source": "Goblin_Scout_With_Animation_Config.zip",
        "files": {
          "idle": "goblin_scout_idle.png",
          "walk": "goblin_scout_walk.png",
          "attack": "goblin_scout_attack.png",
          "hurt": "goblin_scout_hurt.png",
          "death": "goblin_scout_death.png"
        },
        "notes": [
          "The Goblin pack is not integrated into eldoria-game (4).zip.",
          "It was extracted from an AI reference sheet: visually inspect all 75 frames and feet alignment before production integration.",
          "Use a replacement artist-authored sprite pack if visual QA fails.",
          "Use transparent Goblin sprites in public build only after frame-by-frame animation QA."
        ],
        "animation_metadata": {
          "metadata_source": "Goblin_Scout_With_Animation_Config.zip/animation_config.json",
          "frame_size_px": [
            64,
            64
          ],
          "row_order": [
            "down",
            "up",
            "side"
          ],
          "mirror_side_for_left": true,
          "anchor_px": [
            32,
            58
          ],
          "animations": {
            "idle": {
              "file": "goblin_scout_idle.png",
              "frames_per_direction": 4,
              "fps": 6,
              "loop": true
            },
            "walk": {
              "file": "goblin_scout_walk.png",
              "frames_per_direction": 6,
              "fps": 10,
              "loop": true
            },
            "attack": {
              "file": "goblin_scout_attack.png",
              "frames_per_direction": 6,
              "fps": 12,
              "loop": false
            },
            "hurt": {
              "file": "goblin_scout_hurt.png",
              "frames_per_direction": 3,
              "fps": 10,
              "loop": false
            },
            "death": {
              "file": "goblin_scout_death.png",
              "frames_per_direction": 6,
              "fps": 8,
              "loop": false
            }
          },
          "needs_visual_animation_qa": true
        }
      },
      "debug_spawn_only_until_assets_verified": true,
      "design_status": "PROPOSED_NOT_PLAYTESTED",
      "asset_mapping_id": "goblin_scout_primary"
    },
    "orc_warrior": {
      "display_name": {
        "ms": "Orc Pahlawan",
        "en": "Orc Warrior"
      },
      "rank": "elite",
      "stats": {
        "max_hp": 110,
        "collision_radius_px": 14,
        "scale_factor": 1.12,
        "attack_reach_px": 35,
        "patrol_speed_px_s": 17,
        "chase_speed_px_s": 38,
        "detect_radius_px": 118,
        "leash_radius_px": 180
      },
      "hitbox": {
        "type": "circle",
        "radius_px": 14,
        "feet_anchored": true
      },
      "behavior": {
        "preset": "slow_heavy_melee",
        "patrol_pattern": "guard_posts",
        "max_simultaneous_attackers_in_group": 1,
        "windup_can_be_interrupted": true
      },
      "attacks": [
        {
          "id": "axe_cleave",
          "type": "wide_arc",
          "damage": 15,
          "telegraph_seconds": 0.65,
          "active_seconds": 0.12,
          "recovery_seconds": 0.6,
          "cooldown_seconds": 1.65,
          "reach_px": 37,
          "half_width_px": 25,
          "knockback_px": 13,
          "max_hits_per_target": 1,
          "hit_cone_or_lane": "directional",
          "sound_event": "enemy_hit"
        }
      ],
      "drops": {
        "gold": {
          "min": 9,
          "max": 15
        },
        "xp_if_enabled": 12,
        "quest_items": [],
        "once_per_spawn": true
      },
      "assets": {
        "readiness": "PARTIALLY_PRESENT_IN_GAME",
        "source": "eldoria-game (4).zip",
        "files": {
          "idle": "actors/orc-idle.png",
          "run": "actors/orc-run.png",
          "death": "actors/orc-death.png"
        },
        "notes": [
          "These files exist in the current game ZIP.",
          "No dedicated attack or hurt PNG is registered for the Orc; implement telegraph and VFX using existing art or supply matching sprites.",
          "The current Orc atlas is loaded only in the local combat-test mode. Make it available in production scenes.",
          "Do not gate actor loading behind localhost ?combat-test for production."
        ]
      },
      "debug_spawn_only_until_assets_verified": false,
      "design_status": "PROPOSED_NOT_PLAYTESTED",
      "asset_mapping_id": "orc_engine_base"
    },
    "orc_crusher": {
      "display_name": {
        "ms": "Orc Penghentam",
        "en": "Orc Crusher"
      },
      "rank": "elite",
      "stats": {
        "max_hp": 120,
        "collision_radius_px": 15,
        "scale_factor": 1.18,
        "attack_reach_px": 36,
        "patrol_speed_px_s": 14,
        "chase_speed_px_s": 32,
        "detect_radius_px": 112,
        "leash_radius_px": 180
      },
      "hitbox": {
        "type": "circle",
        "radius_px": 15,
        "feet_anchored": true
      },
      "behavior": {
        "preset": "slow_heavy_melee",
        "patrol_pattern": "guard_posts",
        "max_simultaneous_attackers_in_group": 1,
        "windup_can_be_interrupted": true
      },
      "attacks": [
        {
          "id": "ground_slam",
          "type": "ground_impact",
          "damage": 18,
          "telegraph_seconds": 0.8,
          "active_seconds": 0.12,
          "recovery_seconds": 0.73,
          "cooldown_seconds": 2.05,
          "reach_px": 39,
          "half_width_px": 22,
          "knockback_px": 20,
          "max_hits_per_target": 1,
          "hit_cone_or_lane": "directional",
          "sound_event": "enemy_hit",
          "special": {
            "telegraph_shape": "front_rectangle",
            "avoidance_hint": "dodge_sideways"
          }
        }
      ],
      "drops": {
        "gold": {
          "min": 11,
          "max": 18
        },
        "xp_if_enabled": 14,
        "quest_items": [],
        "once_per_spawn": true
      },
      "assets": {
        "readiness": "PARTIALLY_PRESENT_IN_GAME",
        "source": "eldoria-game (4).zip",
        "files": {
          "idle": "actors/orc-idle.png",
          "run": "actors/orc-run.png",
          "death": "actors/orc-death.png"
        },
        "notes": [
          "These files exist in the current game ZIP.",
          "No dedicated attack or hurt PNG is registered for the Orc; implement telegraph and VFX using existing art or supply matching sprites.",
          "The current Orc atlas is loaded only in the local combat-test mode. Make it available in production scenes.",
          "May share Orc atlas as an interim variant; keep a distinct telegraph/damage preset."
        ]
      },
      "debug_spawn_only_until_assets_verified": false,
      "visual_note": "Uses the current Orc art as a TEMPORARY shared visual. A unique matching Crusher sprite is recommended before final release.",
      "design_status": "PROPOSED_NOT_PLAYTESTED",
      "asset_mapping_id": "orc_engine_crusher_variant"
    },
    "orc_warlord": {
      "display_name": {
        "ms": "Panglima Orc",
        "en": "Orc Warlord"
      },
      "rank": "final_boss",
      "stats": {
        "max_hp": 350,
        "collision_radius_px": 20,
        "scale_factor": 1.55,
        "attack_reach_px": 49,
        "patrol_speed_px_s": 10,
        "chase_speed_px_s": 34,
        "detect_radius_px": 220,
        "leash_radius_px": 300
      },
      "hitbox": {
        "type": "circle",
        "radius_px": 20,
        "feet_anchored": true,
        "must_visually_verify": true
      },
      "behavior": {
        "preset": "two_phase_boss",
        "aggro_on": "three_seals_disabled",
        "arena_bound": true,
        "min_player_safe_telegraph_seconds": 0.65,
        "summon_cap_live_goblins": 1,
        "max_simultaneous_attackers": 2,
        "boss_does_not_regain_hp_mid_fight": true
      },
      "attacks": [
        {
          "id": "warlord_cleave",
          "type": "frontal_arc",
          "damage": 18,
          "telegraph_seconds": 0.78,
          "active_seconds": 0.15,
          "recovery_seconds": 0.62,
          "cooldown_seconds": 1.85,
          "reach_px": 48,
          "max_hits_per_target": 1,
          "phases": [
            1,
            2
          ]
        },
        {
          "id": "warlord_ground_slam",
          "type": "marked_ground_aoe",
          "damage": 22,
          "telegraph_seconds": 1.08,
          "active_seconds": 0.15,
          "recovery_seconds": 0.82,
          "cooldown_seconds": 2.8,
          "radius_px": 58,
          "max_hits_per_target": 1,
          "phases": [
            1,
            2
          ]
        },
        {
          "id": "warlord_double_slam",
          "type": "two_marked_ground_aoes",
          "damage": 25,
          "telegraph_seconds": 0.92,
          "active_seconds": 0.18,
          "recovery_seconds": 1.0,
          "cooldown_seconds": 4.1,
          "radius_px": 46,
          "max_hits_per_target_per_cast": 1,
          "phases": [
            2
          ]
        },
        {
          "id": "warlord_summon_goblin",
          "type": "summon",
          "damage": 0,
          "cooldown_seconds": 12,
          "summon_enemy_id": "goblin_scout",
          "max_concurrent_summons": 1,
          "phases": [
            2
          ]
        }
      ],
      "drops": {
        "gold": {
          "min": 70,
          "max": 70
        },
        "quest_items": [],
        "once_per_spawn": true
      },
      "assets": {
        "readiness": "TEMPORARY_SHARED_ORC_ASSET",
        "source": "eldoria-game (4).zip",
        "files": {
          "idle": "actors/orc-idle.png",
          "run": "actors/orc-run.png",
          "death": "actors/orc-death.png"
        },
        "limitations": [
          "No verified unique Warlord sprites",
          "No dedicated Orc attack/hurt frames; use honest readable VFX/timing, not fabricated animations",
          "Scale shared Orc art only with pixelated nearest-neighbor; verify hitboxes and appearance"
        ]
      },
      "debug_spawn_only_until_assets_verified": false,
      "visual_note": "Orc Warlord is a gameplay boss using temporary Orc visual, NOT a bespoke boss sprite.",
      "design_status": "PROPOSED_NOT_PLAYTESTED",
      "asset_mapping_id": "orc_warlord_temporary",
      "boss": {
        "trigger_after_all_seals_disabled": true,
        "phase_threshold_fraction": 0.5,
        "phase_1": {
          "hp_fraction_range": [
            1.0,
            0.5
          ],
          "attack_ids": [
            "warlord_cleave",
            "warlord_ground_slam"
          ]
        },
        "phase_2": {
          "hp_fraction_range": [
            0.5,
            0.0
          ],
          "attack_ids": [
            "warlord_cleave",
            "warlord_ground_slam",
            "warlord_double_slam",
            "warlord_summon_goblin"
          ]
        },
        "boss_defeat_flag": "warlord_defeated",
        "boss_wave_id": "warlord_boss_wave",
        "one_time_reward_id": "boss:warlord:defeated",
        "do_not_drop_heart_automatically": true
      }
    }
  },
  "dungeon_rooms": [
    {
      "room_id": "dungeon_goblin_ambush",
      "order": 1,
      "name": {
        "ms": "Serangan Hendap Goblin",
        "en": "Goblin Ambush"
      },
      "map_id": "ancient_dungeon",
      "theme": "stone_entrance_and_goblin_outpost",
      "size_tiles_proposed": [
        48,
        36
      ],
      "tile_size_px_proposed": 16,
      "art_status": "BLUEPRINT_ONLY_MAP_NOT_BUILT",
      "player_entry_spawn_id": "goblin_entry",
      "exit_to": "dungeon_orc_guardians",
      "mandatory_encounters": [
        {
          "wave_id": "goblin_wave_1",
          "trigger": "room_entry",
          "spawn_groups": [
            {
              "enemy_id": "goblin_scout",
              "count": 2,
              "spawn_zone": "two_side_entrances"
            }
          ],
          "required_for_clear": true,
          "once_per_uncleared_attempt": true
        },
        {
          "wave_id": "goblin_wave_2",
          "trigger": "goblin_wave_1_cleared",
          "spawn_groups": [
            {
              "enemy_id": "goblin_scout",
              "count": 2,
              "spawn_zone": "rear_camp"
            }
          ],
          "required_for_clear": true,
          "once_per_uncleared_attempt": true
        }
      ],
      "checkpoint": {
        "id": "checkpoint_goblin",
        "trigger": "room_clear"
      },
      "room_events": [
        {
          "id": "goblin_intro",
          "event": "room_entry"
        },
        {
          "id": "goblin_clear",
          "event": "room_clear"
        }
      ],
      "one_time_reward": {
        "gold": 15,
        "items": [
          {
            "id": "health_potion",
            "quantity": 1
          }
        ]
      },
      "doors": {
        "entrance": "locks_after_player_inside_active_encounter",
        "exit": "unlocks_only_on_all_required_conditions"
      },
      "placement_ref": "dungeon_map_blueprint.json",
      "must_validate_all_collision_and_player_camera_bounds": true
    },
    {
      "room_id": "dungeon_orc_guardians",
      "order": 2,
      "name": {
        "ms": "Pengawal Orc",
        "en": "Orc Guardians"
      },
      "map_id": "ancient_dungeon",
      "theme": "cracked_masonry_and_heavy_guard_posts",
      "size_tiles_proposed": [
        50,
        38
      ],
      "tile_size_px_proposed": 16,
      "art_status": "BLUEPRINT_ONLY_MAP_NOT_BUILT",
      "player_entry_spawn_id": "orc_entry",
      "exit_to": "dungeon_deadly_gauntlet",
      "mandatory_encounters": [
        {
          "wave_id": "orc_guard_duo",
          "trigger": "room_entry",
          "spawn_groups": [
            {
              "enemy_id": "orc_warrior",
              "count": 1,
              "spawn_zone": "left_guard_post"
            },
            {
              "enemy_id": "orc_crusher",
              "count": 1,
              "spawn_zone": "right_guard_post"
            }
          ],
          "required_for_clear": true,
          "once_per_uncleared_attempt": true
        }
      ],
      "checkpoint": {
        "id": "checkpoint_orc",
        "trigger": "room_clear"
      },
      "room_events": [
        {
          "id": "orc_intro",
          "event": "room_entry"
        },
        {
          "id": "orc_clear",
          "event": "room_clear"
        }
      ],
      "one_time_reward": {
        "gold": 30,
        "items": [
          {
            "id": "health_potion",
            "quantity": 1
          }
        ]
      },
      "doors": {
        "entrance": "locks_after_player_inside_active_encounter",
        "exit": "unlocks_only_on_all_required_conditions"
      },
      "placement_ref": "dungeon_map_blueprint.json",
      "must_validate_all_collision_and_player_camera_bounds": true
    },
    {
      "room_id": "dungeon_deadly_gauntlet",
      "order": 3,
      "name": {
        "ms": "Laluan Maut",
        "en": "The Deadly Gauntlet"
      },
      "map_id": "ancient_dungeon",
      "theme": "pressure_plates_spike_lanes_and_three_switches",
      "size_tiles_proposed": [
        56,
        42
      ],
      "tile_size_px_proposed": 16,
      "art_status": "BLUEPRINT_ONLY_MAP_NOT_BUILT",
      "player_entry_spawn_id": "gauntlet_entry",
      "exit_to": "dungeon_crystal_vault",
      "mandatory_encounters": [
        {
          "wave_id": "gauntlet_wave_1",
          "trigger": "room_entry",
          "spawn_groups": [
            {
              "enemy_id": "goblin_scout",
              "count": 2,
              "spawn_zone": "gauntlet_side_niches"
            },
            {
              "enemy_id": "orc_warrior",
              "count": 1,
              "spawn_zone": "gauntlet_center_guard"
            }
          ],
          "required_for_clear": true,
          "once_per_uncleared_attempt": true
        },
        {
          "wave_id": "gauntlet_wave_2",
          "trigger": "gauntlet_wave_1_cleared",
          "spawn_groups": [
            {
              "enemy_id": "goblin_scout",
              "count": 2,
              "spawn_zone": "gauntlet_rear_niches"
            },
            {
              "enemy_id": "orc_crusher",
              "count": 1,
              "spawn_zone": "gauntlet_heavy_guard"
            }
          ],
          "required_for_clear": true,
          "once_per_uncleared_attempt": true
        }
      ],
      "checkpoint": {
        "id": "checkpoint_gauntlet",
        "trigger": "all_waves_and_three_switches_cleared"
      },
      "room_events": [
        {
          "id": "gauntlet_intro",
          "event": "room_entry"
        },
        {
          "id": "gauntlet_switches_hint",
          "event": "first_wave_clear"
        },
        {
          "id": "gauntlet_clear",
          "event": "three_switches_and_waves_clear"
        }
      ],
      "one_time_reward": {
        "gold": 40,
        "items": [
          {
            "id": "health_potion",
            "quantity": 1
          }
        ]
      },
      "doors": {
        "entrance": "locks_after_player_inside_active_encounter",
        "exit": "unlocks_only_on_all_required_conditions"
      },
      "placement_ref": "dungeon_map_blueprint.json",
      "must_validate_all_collision_and_player_camera_bounds": true,
      "special_mechanics": {
        "switches": [
          {
            "object_id": "gauntlet_switch_1",
            "disabled_until": "gauntlet_wave_1_cleared",
            "interact_duration_seconds": 0.3,
            "saved_flag": "gauntlet_switch_1_activated"
          },
          {
            "object_id": "gauntlet_switch_2",
            "disabled_until": "gauntlet_wave_1_cleared",
            "interact_duration_seconds": 0.3,
            "saved_flag": "gauntlet_switch_2_activated"
          },
          {
            "object_id": "gauntlet_switch_3",
            "disabled_until": "gauntlet_wave_1_cleared",
            "interact_duration_seconds": 0.3,
            "saved_flag": "gauntlet_switch_3_activated"
          }
        ],
        "exit_requires": [
          "gauntlet_wave_1_cleared",
          "gauntlet_wave_2_cleared",
          "gauntlet_switch_1_activated",
          "gauntlet_switch_2_activated",
          "gauntlet_switch_3_activated"
        ],
        "traps": {
          "type": "marked_spike_tiles",
          "warning_seconds": 1.0,
          "active_seconds": 0.45,
          "damage": 8,
          "repeat_cooldown_seconds": 2.4,
          "inaccessible_spawn_tiles": true,
          "no_full_corridor_coverage": true,
          "traps_off_when_room_complete": true
        },
        "anti_softlock": "Switches remain reachable from walkable tiles and can be activated after all waves; no timer or irreversible sequence."
      }
    },
    {
      "room_id": "dungeon_crystal_vault",
      "order": 4,
      "name": {
        "ms": "Kebuk Kristal",
        "en": "The Crystal Vault"
      },
      "map_id": "ancient_dungeon",
      "theme": "ancient_altar_blue_heart_three_seals_and_warlord",
      "size_tiles_proposed": [
        64,
        48
      ],
      "tile_size_px_proposed": 16,
      "art_status": "BLUEPRINT_ONLY_MAP_NOT_BUILT",
      "player_entry_spawn_id": "vault_entry",
      "exit_to": "village_under_attack",
      "mandatory_encounters": [
        {
          "wave_id": "warlord_boss_wave",
          "trigger": "three_seals_disabled_and_intro_completed",
          "spawn_groups": [
            {
              "enemy_id": "orc_warlord",
              "count": 1,
              "spawn_zone": "vault_boss_center"
            }
          ],
          "required_for_clear": true,
          "once_per_uncleared_attempt": true
        }
      ],
      "checkpoint": {
        "id": "checkpoint_before_warlord",
        "trigger": "room_entry_before_any_seal_interaction"
      },
      "room_events": [
        {
          "id": "vault_intro",
          "event": "room_entry"
        },
        {
          "id": "vault_seal_intro",
          "event": "seal_phase"
        },
        {
          "id": "warlord_intro",
          "event": "all_three_seals_disabled"
        },
        {
          "id": "warlord_defeated",
          "event": "boss_defeated"
        },
        {
          "id": "heart_pickup",
          "event": "interact_with_heart_after_boss"
        }
      ],
      "one_time_reward": {
        "gold": 70,
        "items": []
      },
      "doors": {
        "entrance": "locks_after_player_inside_active_encounter",
        "exit": "unlocks_only_on_all_required_conditions"
      },
      "placement_ref": "dungeon_map_blueprint.json",
      "must_validate_all_collision_and_player_camera_bounds": true,
      "special_mechanics": {
        "seals": [
          {
            "object_id": "crystal_seal_1",
            "saved_flag": "crystal_seal_1_disabled",
            "interact_type": "attack_or_interact",
            "durability_hits_proposed": 3,
            "one_time": true
          },
          {
            "object_id": "crystal_seal_2",
            "saved_flag": "crystal_seal_2_disabled",
            "interact_type": "attack_or_interact",
            "durability_hits_proposed": 3,
            "one_time": true
          },
          {
            "object_id": "crystal_seal_3",
            "saved_flag": "crystal_seal_3_disabled",
            "interact_type": "attack_or_interact",
            "durability_hits_proposed": 3,
            "one_time": true
          }
        ],
        "boss_unlock_requires": [
          "crystal_seal_1_disabled",
          "crystal_seal_2_disabled",
          "crystal_seal_3_disabled"
        ],
        "boss": {
          "enemy_id": "orc_warlord",
          "wave_id": "warlord_boss_wave",
          "max_hp": 350,
          "phase_2_starts_at_hp_fraction": 0.5
        },
        "heart": {
          "object_id": "heart_of_eldoria",
          "interactable_after": "warlord_defeated",
          "unique_quest_item": true,
          "exit_enabled_after": "heart_of_eldoria_collected"
        },
        "checkpoint_rules": "checkpoint_before_warlord on initial safe entry, never after boss clear; seal progress persists on reload but no mid-fight unsafe spawn."
      }
    }
  ],
  "return_journey": {
    "chapter_id": "village_under_attack",
    "arrival_requires": "heart_of_eldoria_collected",
    "world_state": "under_attack",
    "preserve_existing_village_layout": true,
    "villagers_take_shelter": true,
    "sequential_roadblocks": [
      {
        "encounter_id": "village_blockade_goblins",
        "clear_flag": "village_blockade_goblins_cleared",
        "spawn_zone": "village_north_path",
        "spawn_groups": [
          {
            "enemy_id": "goblin_scout",
            "count": 3,
            "spawn_zone": "village_north_path"
          }
        ],
        "checkpoint_id": "checkpoint_village_north_path",
        "gate": "to_crossroads"
      },
      {
        "encounter_id": "village_blockade_mixed",
        "clear_flag": "village_blockade_mixed_cleared",
        "spawn_zone": "village_crossroads",
        "spawn_groups": [
          {
            "enemy_id": "goblin_scout",
            "count": 2,
            "spawn_zone": "village_crossroads_left"
          },
          {
            "enemy_id": "orc_warrior",
            "count": 1,
            "spawn_zone": "village_crossroads_right"
          }
        ],
        "checkpoint_id": "checkpoint_village_crossroads",
        "gate": "to_square_approach"
      },
      {
        "encounter_id": "village_blockade_orc",
        "clear_flag": "village_blockade_orc_cleared",
        "spawn_zone": "village_square_approach",
        "spawn_groups": [
          {
            "enemy_id": "orc_warrior",
            "count": 1,
            "spawn_zone": "village_square_approach_warrior"
          },
          {
            "enemy_id": "orc_crusher",
            "count": 1,
            "spawn_zone": "village_square_approach_crusher"
          }
        ],
        "checkpoint_id": "checkpoint_square_approach",
        "gate": "to_altar"
      }
    ],
    "no_village_enemy_before_crystal": true
  },
  "finale": {
    "event_id": "restore_heart_to_altar",
    "object_id": "village_crystal_altar",
    "required_flags": [
      "heart_of_eldoria_collected",
      "village_blockade_goblins_cleared",
      "village_blockade_mixed_cleared",
      "village_blockade_orc_cleared"
    ],
    "on_interact": "commit_restoration_once",
    "world_state_after": "restored",
    "postgame_free_roam": true,
    "actual_altar_position": "VERIFY_AGAINST_EXISTING_WELL"
  },
  "rooms": [
    {
      "room_id": "dungeon_goblin_ambush",
      "size_tiles": [
        48,
        36
      ],
      "entry": {
        "id": "goblin_entry",
        "tile_xy_proposed": [
          24,
          32
        ],
        "kind": "safe_entry",
        "notes": "",
        "collision_verified": false
      },
      "exit": {
        "id": "goblin_exit",
        "tile_xy_proposed": [
          24,
          3
        ],
        "kind": "locked_exit",
        "notes": "",
        "collision_verified": false
      },
      "spawn_zones": {
        "two_side_entrances": [
          {
            "id": "goblin_l",
            "tile_xy_proposed": [
              9,
              14
            ],
            "kind": "enemy",
            "notes": "",
            "collision_verified": false
          },
          {
            "id": "goblin_r",
            "tile_xy_proposed": [
              39,
              14
            ],
            "kind": "enemy",
            "notes": "",
            "collision_verified": false
          }
        ],
        "rear_camp": [
          {
            "id": "goblin_rear_l",
            "tile_xy_proposed": [
              18,
              8
            ],
            "kind": "enemy",
            "notes": "",
            "collision_verified": false
          },
          {
            "id": "goblin_rear_r",
            "tile_xy_proposed": [
              30,
              8
            ],
            "kind": "enemy",
            "notes": "",
            "collision_verified": false
          }
        ]
      },
      "obstacles": [
        {
          "type": "low_cover",
          "rect_tile_xywh": [
            11,
            20,
            5,
            3
          ]
        },
        {
          "type": "low_cover",
          "rect_tile_xywh": [
            32,
            20,
            5,
            3
          ]
        }
      ],
      "free_paths": [
        "central corridor width >= 6 tiles",
        "side dodge paths remain open"
      ]
    },
    {
      "room_id": "dungeon_orc_guardians",
      "size_tiles": [
        50,
        38
      ],
      "entry": {
        "id": "orc_entry",
        "tile_xy_proposed": [
          25,
          34
        ],
        "kind": "safe_entry",
        "notes": "",
        "collision_verified": false
      },
      "exit": {
        "id": "orc_exit",
        "tile_xy_proposed": [
          25,
          3
        ],
        "kind": "locked_exit",
        "notes": "",
        "collision_verified": false
      },
      "spawn_zones": {
        "left_guard_post": [
          {
            "id": "orc_left",
            "tile_xy_proposed": [
              15,
              13
            ],
            "kind": "enemy",
            "notes": "",
            "collision_verified": false
          }
        ],
        "right_guard_post": [
          {
            "id": "orc_right",
            "tile_xy_proposed": [
              35,
              13
            ],
            "kind": "enemy",
            "notes": "",
            "collision_verified": false
          }
        ]
      },
      "obstacles": [
        {
          "type": "pillar",
          "rect_tile_xywh": [
            8,
            18,
            3,
            3
          ]
        },
        {
          "type": "pillar",
          "rect_tile_xywh": [
            39,
            18,
            3,
            3
          ]
        }
      ],
      "free_paths": [
        "wide central brawl zone",
        "two 4+ tile side dodge routes"
      ]
    },
    {
      "room_id": "dungeon_deadly_gauntlet",
      "size_tiles": [
        56,
        42
      ],
      "entry": {
        "id": "gauntlet_entry",
        "tile_xy_proposed": [
          28,
          38
        ],
        "kind": "safe_entry",
        "notes": "",
        "collision_verified": false
      },
      "exit": {
        "id": "gauntlet_exit",
        "tile_xy_proposed": [
          28,
          3
        ],
        "kind": "locked_exit",
        "notes": "",
        "collision_verified": false
      },
      "spawn_zones": {
        "gauntlet_side_niches": [
          {
            "id": "gauntlet_goblin_left",
            "tile_xy_proposed": [
              10,
              24
            ],
            "kind": "enemy",
            "notes": "",
            "collision_verified": false
          },
          {
            "id": "gauntlet_goblin_right",
            "tile_xy_proposed": [
              46,
              24
            ],
            "kind": "enemy",
            "notes": "",
            "collision_verified": false
          }
        ],
        "gauntlet_center_guard": [
          {
            "id": "gauntlet_orc_mid",
            "tile_xy_proposed": [
              28,
              19
            ],
            "kind": "enemy",
            "notes": "",
            "collision_verified": false
          }
        ],
        "gauntlet_rear_niches": [
          {
            "id": "gauntlet_rear_goblin_l",
            "tile_xy_proposed": [
              15,
              10
            ],
            "kind": "enemy",
            "notes": "",
            "collision_verified": false
          },
          {
            "id": "gauntlet_rear_goblin_r",
            "tile_xy_proposed": [
              41,
              10
            ],
            "kind": "enemy",
            "notes": "",
            "collision_verified": false
          }
        ],
        "gauntlet_heavy_guard": [
          {
            "id": "gauntlet_crusher",
            "tile_xy_proposed": [
              28,
              9
            ],
            "kind": "enemy",
            "notes": "",
            "collision_verified": false
          }
        ]
      },
      "interactables": [
        {
          "id": "gauntlet_switch_1",
          "tile_xy_proposed": [
            8,
            30
          ],
          "kind": "switch",
          "notes": "",
          "collision_verified": false
        },
        {
          "id": "gauntlet_switch_2",
          "tile_xy_proposed": [
            48,
            20
          ],
          "kind": "switch",
          "notes": "",
          "collision_verified": false
        },
        {
          "id": "gauntlet_switch_3",
          "tile_xy_proposed": [
            28,
            7
          ],
          "kind": "switch",
          "notes": "",
          "collision_verified": false
        }
      ],
      "traps": [
        {
          "id": "spikes_west",
          "rect_tile_xywh": [
            13,
            26,
            6,
            3
          ]
        },
        {
          "id": "spikes_east",
          "rect_tile_xywh": [
            37,
            18,
            6,
            3
          ]
        },
        {
          "id": "spikes_mid",
          "rect_tile_xywh": [
            25,
            14,
            6,
            3
          ]
        }
      ],
      "free_paths": [
        "each trap has alternative bypass >= 3 tiles",
        "each switch can be reached without passing a locked door",
        "telegraph contrast remains visible over stone texture"
      ]
    },
    {
      "room_id": "dungeon_crystal_vault",
      "size_tiles": [
        64,
        48
      ],
      "entry": {
        "id": "vault_entry",
        "tile_xy_proposed": [
          32,
          44
        ],
        "kind": "safe_entry",
        "notes": "",
        "collision_verified": false
      },
      "exit": {
        "id": "vault_exit",
        "tile_xy_proposed": [
          32,
          3
        ],
        "kind": "exit_after_heart",
        "notes": "",
        "collision_verified": false
      },
      "spawn_zones": {
        "vault_boss_center": [
          {
            "id": "warlord_center",
            "tile_xy_proposed": [
              32,
              20
            ],
            "kind": "boss",
            "notes": "",
            "collision_verified": false
          }
        ],
        "vault_summon_left": [
          {
            "id": "warlord_summon_left",
            "tile_xy_proposed": [
              15,
              23
            ],
            "kind": "enemy",
            "notes": "",
            "collision_verified": false
          }
        ],
        "vault_summon_right": [
          {
            "id": "warlord_summon_right",
            "tile_xy_proposed": [
              49,
              23
            ],
            "kind": "enemy",
            "notes": "",
            "collision_verified": false
          }
        ]
      },
      "interactables": [
        {
          "id": "crystal_seal_1",
          "tile_xy_proposed": [
            12,
            16
          ],
          "kind": "seal",
          "notes": "",
          "collision_verified": false
        },
        {
          "id": "crystal_seal_2",
          "tile_xy_proposed": [
            52,
            16
          ],
          "kind": "seal",
          "notes": "",
          "collision_verified": false
        },
        {
          "id": "crystal_seal_3",
          "tile_xy_proposed": [
            32,
            34
          ],
          "kind": "seal",
          "notes": "",
          "collision_verified": false
        },
        {
          "id": "heart_of_eldoria",
          "tile_xy_proposed": [
            32,
            7
          ],
          "kind": "quest_item",
          "notes": "",
          "collision_verified": false
        }
      ],
      "hazard_zones": [
        {
          "id": "boss_aoe",
          "mode": "runtime_telegraphed_only",
          "avoid_entire_arena_coverage": true
        }
      ],
      "free_paths": [
        "safe ring around boss and left/right dodge lanes",
        "heart is beyond boss but remains collision-accessible after death",
        "crystal seals reachable while boss inactive"
      ]
    }
  ],
  "definitions": [
    {
      "checkpoint_id": "checkpoint_dungeon_entry",
      "scene_node_id": "dungeon_goblin_ambush",
      "safe_spawn_id": "goblin_entry",
      "activation_trigger": "tr_village_to_goblin",
      "requires_flag": "dungeon_unlocked",
      "hp_on_retry": {
        "mode": "fraction_of_max",
        "value": 1.0
      },
      "respawn_coordinates": null,
      "must_validate_against_real_collision": true,
      "never_downgrade_to_earlier_checkpoint": true
    },
    {
      "checkpoint_id": "checkpoint_goblin",
      "scene_node_id": "dungeon_orc_guardians",
      "safe_spawn_id": "orc_entry",
      "activation_trigger": "room_clear:dungeon_goblin_ambush",
      "requires_flag": "goblin_room_cleared",
      "hp_on_retry": {
        "mode": "fraction_of_max",
        "value": 1.0
      },
      "respawn_coordinates": null,
      "must_validate_against_real_collision": true,
      "never_downgrade_to_earlier_checkpoint": true
    },
    {
      "checkpoint_id": "checkpoint_orc",
      "scene_node_id": "dungeon_deadly_gauntlet",
      "safe_spawn_id": "gauntlet_entry",
      "activation_trigger": "room_clear:dungeon_orc_guardians",
      "requires_flag": "orc_room_cleared",
      "hp_on_retry": {
        "mode": "fraction_of_max",
        "value": 1.0
      },
      "respawn_coordinates": null,
      "must_validate_against_real_collision": true,
      "never_downgrade_to_earlier_checkpoint": true
    },
    {
      "checkpoint_id": "checkpoint_gauntlet",
      "scene_node_id": "dungeon_crystal_vault",
      "safe_spawn_id": "vault_entry",
      "activation_trigger": "room_clear:dungeon_deadly_gauntlet",
      "requires_flag": "gauntlet_room_cleared",
      "hp_on_retry": {
        "mode": "fraction_of_max",
        "value": 1.0
      },
      "respawn_coordinates": null,
      "must_validate_against_real_collision": true,
      "never_downgrade_to_earlier_checkpoint": true
    },
    {
      "checkpoint_id": "checkpoint_before_warlord",
      "scene_node_id": "dungeon_crystal_vault",
      "safe_spawn_id": "vault_entry",
      "activation_trigger": "tr_gauntlet_to_vault BEFORE boss/seal phase",
      "requires_flag": "gauntlet_room_cleared",
      "hp_on_retry": {
        "mode": "fraction_of_max",
        "value": 1.0
      },
      "respawn_coordinates": null,
      "must_validate_against_real_collision": true,
      "never_downgrade_to_earlier_checkpoint": true
    },
    {
      "checkpoint_id": "checkpoint_village_invasion_entry",
      "scene_node_id": "village_under_attack",
      "safe_spawn_id": "village_north_gate_safe_entry",
      "activation_trigger": "tr_vault_to_invasion",
      "requires_flag": "heart_of_eldoria_collected",
      "hp_on_retry": {
        "mode": "fraction_of_max",
        "value": 1.0
      },
      "respawn_coordinates": null,
      "must_validate_against_real_collision": true,
      "never_downgrade_to_earlier_checkpoint": true
    },
    {
      "checkpoint_id": "checkpoint_village_north_path",
      "scene_node_id": "village_under_attack",
      "safe_spawn_id": "village_after_north_path_safe",
      "activation_trigger": "blockade_clear:village_blockade_goblins",
      "requires_flag": "village_blockade_goblins_cleared",
      "hp_on_retry": {
        "mode": "preserve_or_minimum_fraction",
        "minimum_fraction": 0.5
      },
      "respawn_coordinates": null,
      "must_validate_against_real_collision": true,
      "never_downgrade_to_earlier_checkpoint": true
    },
    {
      "checkpoint_id": "checkpoint_village_crossroads",
      "scene_node_id": "village_under_attack",
      "safe_spawn_id": "village_after_crossroads_safe",
      "activation_trigger": "blockade_clear:village_blockade_mixed",
      "requires_flag": "village_blockade_mixed_cleared",
      "hp_on_retry": {
        "mode": "preserve_or_minimum_fraction",
        "minimum_fraction": 0.5
      },
      "respawn_coordinates": null,
      "must_validate_against_real_collision": true,
      "never_downgrade_to_earlier_checkpoint": true
    },
    {
      "checkpoint_id": "checkpoint_square_approach",
      "scene_node_id": "village_under_attack",
      "safe_spawn_id": "village_after_square_approach_safe",
      "activation_trigger": "blockade_clear:village_blockade_orc",
      "requires_flag": "village_blockade_orc_cleared",
      "hp_on_retry": {
        "mode": "preserve_or_minimum_fraction",
        "minimum_fraction": 0.5
      },
      "respawn_coordinates": null,
      "must_validate_against_real_collision": true,
      "never_downgrade_to_earlier_checkpoint": true
    },
    {
      "checkpoint_id": "checkpoint_eldoria_restored",
      "scene_node_id": "village_restored",
      "safe_spawn_id": "village_square_safe_postgame",
      "activation_trigger": "commit_restoration",
      "requires_flag": "crystal_restored",
      "hp_on_retry": {
        "mode": "fraction_of_max",
        "value": 1.0
      },
      "respawn_coordinates": null,
      "must_validate_against_real_collision": true,
      "never_downgrade_to_earlier_checkpoint": true
    }
  ],
  "transitions": [
    {
      "transition_id": "tr_village_to_goblin",
      "from_node_id": "village_peaceful",
      "to_node_id": "dungeon_goblin_ambush",
      "trigger_event": "interact_north_gate",
      "requires_flags": [
        "dungeon_unlocked"
      ],
      "target_spawn_id": "goblin_entry",
      "checkpoint_to_commit": "checkpoint_dungeon_entry",
      "once_only": false,
      "note": "Replace only the Mission 2 placeholder branch; preserve Mission 1 and original town.",
      "must_validate_target_spawn": true
    },
    {
      "transition_id": "tr_goblin_to_orc",
      "from_node_id": "dungeon_goblin_ambush",
      "to_node_id": "dungeon_orc_guardians",
      "trigger_event": "interact_exit_door",
      "requires_flags": [
        "goblin_room_cleared"
      ],
      "target_spawn_id": "orc_entry",
      "checkpoint_to_commit": "checkpoint_goblin",
      "once_only": false,
      "note": "",
      "must_validate_target_spawn": true
    },
    {
      "transition_id": "tr_orc_to_gauntlet",
      "from_node_id": "dungeon_orc_guardians",
      "to_node_id": "dungeon_deadly_gauntlet",
      "trigger_event": "interact_exit_door",
      "requires_flags": [
        "orc_room_cleared"
      ],
      "target_spawn_id": "gauntlet_entry",
      "checkpoint_to_commit": "checkpoint_orc",
      "once_only": false,
      "note": "",
      "must_validate_target_spawn": true
    },
    {
      "transition_id": "tr_gauntlet_to_vault",
      "from_node_id": "dungeon_deadly_gauntlet",
      "to_node_id": "dungeon_crystal_vault",
      "trigger_event": "interact_exit_door",
      "requires_flags": [
        "gauntlet_room_cleared"
      ],
      "target_spawn_id": "vault_entry",
      "checkpoint_to_commit": "checkpoint_before_warlord",
      "once_only": false,
      "note": "Checkpoints commit BEFORE boss or seal phase; never after boss defeat.",
      "must_validate_target_spawn": true
    },
    {
      "transition_id": "tr_vault_to_invasion",
      "from_node_id": "dungeon_crystal_vault",
      "to_node_id": "village_under_attack",
      "trigger_event": "interact_dungeon_exit",
      "requires_flags": [
        "heart_of_eldoria_collected"
      ],
      "target_spawn_id": "village_north_gate_safe_entry",
      "checkpoint_to_commit": "checkpoint_village_invasion_entry",
      "once_only": false,
      "note": "World state changes to UNDER_ATTACK once.",
      "must_validate_target_spawn": true
    },
    {
      "transition_id": "tr_invasion_to_restored",
      "from_node_id": "village_under_attack",
      "to_node_id": "village_restored",
      "trigger_event": "interact_crystal_altar",
      "requires_flags": [
        "heart_of_eldoria_collected",
        "village_blockade_goblins_cleared",
        "village_blockade_mixed_cleared",
        "village_blockade_orc_cleared"
      ],
      "target_spawn_id": "village_square_safe_postgame",
      "checkpoint_to_commit": "checkpoint_eldoria_restored",
      "once_only": false,
      "note": "",
      "must_validate_target_spawn": true
    },
    {
      "transition_id": "tr_goblin_back_to_village",
      "from_node_id": "dungeon_goblin_ambush",
      "to_node_id": "village_peaceful",
      "trigger_event": "interact_back_exit",
      "requires_flags": [
        "dungeon_unlocked"
      ],
      "target_spawn_id": "village_north_gate_safe_entry",
      "checkpoint_to_commit": null,
      "once_only": false,
      "note": "Disallow leaving during active combat.",
      "must_validate_target_spawn": true
    },
    {
      "transition_id": "tr_orc_back_to_goblin",
      "from_node_id": "dungeon_orc_guardians",
      "to_node_id": "dungeon_goblin_ambush",
      "trigger_event": "interact_back_exit",
      "requires_flags": [
        "goblin_room_cleared"
      ],
      "target_spawn_id": "goblin_entry",
      "checkpoint_to_commit": null,
      "once_only": false,
      "note": "",
      "must_validate_target_spawn": true
    },
    {
      "transition_id": "tr_gauntlet_back_to_orc",
      "from_node_id": "dungeon_deadly_gauntlet",
      "to_node_id": "dungeon_orc_guardians",
      "trigger_event": "interact_back_exit",
      "requires_flags": [
        "orc_room_cleared"
      ],
      "target_spawn_id": "orc_entry",
      "checkpoint_to_commit": null,
      "once_only": false,
      "note": "",
      "must_validate_target_spawn": true
    },
    {
      "transition_id": "tr_vault_back_to_gauntlet",
      "from_node_id": "dungeon_crystal_vault",
      "to_node_id": "dungeon_deadly_gauntlet",
      "trigger_event": "interact_back_exit",
      "requires_flags": [
        "gauntlet_room_cleared"
      ],
      "target_spawn_id": "gauntlet_entry",
      "checkpoint_to_commit": null,
      "once_only": false,
      "note": "Only before boss starts or after boss defeated.",
      "must_validate_target_spawn": true
    }
  ],
  "story_scenes": [
    {
      "scene_id": "story_00_m1_bridge",
      "node_id": "village_peaceful",
      "trigger_event": "mission1_stage6_completed",
      "speaker_id": "elric",
      "dialogue": {
        "ms": "Jejak Kristal Eldoria membawa kita ke ruang bawah tanah di utara. Bersedialah sebelum masuk.",
        "en": "The trail of the Heart of Eldoria leads to the northern dungeon. Prepare before entering."
      },
      "skippable": true,
      "once_per_story": true,
      "actions_on_finish": [
        "enable_dungeon_gate"
      ],
      "requires_flags": []
    },
    {
      "scene_id": "story_01_dungeon_entry",
      "node_id": "dungeon_goblin_ambush",
      "trigger_event": "room_entry",
      "speaker_id": "player",
      "dialogue": {
        "ms": "Aku mesti mendapatkan kristal itu dan membawanya pulang.",
        "en": "I must recover the crystal and bring it home."
      },
      "skippable": true,
      "once_per_story": true,
      "actions_on_finish": [
        "activate_checkpoint_dungeon_entry"
      ],
      "requires_flags": []
    },
    {
      "scene_id": "story_02_goblin_warning",
      "node_id": "dungeon_goblin_ambush",
      "trigger_event": "goblin_wave_1_started",
      "speaker_id": "player",
      "dialogue": {
        "ms": "Goblin! Mereka menghalang laluan.",
        "en": "Goblins! They are blocking the passage."
      },
      "skippable": true,
      "once_per_story": true,
      "actions_on_finish": [],
      "requires_flags": []
    },
    {
      "scene_id": "story_03_goblin_second",
      "node_id": "dungeon_goblin_ambush",
      "trigger_event": "goblin_wave_2_started",
      "speaker_id": "player",
      "dialogue": {
        "ms": "Ada lagi! Aku perlu terus bergerak.",
        "en": "More of them! I have to keep moving."
      },
      "skippable": true,
      "once_per_story": true,
      "actions_on_finish": [],
      "requires_flags": []
    },
    {
      "scene_id": "story_04_goblin_clear",
      "node_id": "dungeon_goblin_ambush",
      "trigger_event": "room_clear",
      "speaker_id": "player",
      "dialogue": {
        "ms": "Laluan pertama sudah selamat.",
        "en": "The first passage is safe."
      },
      "skippable": true,
      "once_per_story": true,
      "actions_on_finish": [
        "commit_room_clear:dungeon_goblin_ambush"
      ],
      "requires_flags": []
    },
    {
      "scene_id": "story_05_orc_warning",
      "node_id": "dungeon_orc_guardians",
      "trigger_event": "room_entry",
      "speaker_id": "player",
      "dialogue": {
        "ms": "Dua Orc menjaga dewan ini. Serangan mereka tentu lebih berat.",
        "en": "Two Orcs guard this hall. Their attacks will hit harder."
      },
      "skippable": true,
      "once_per_story": true,
      "actions_on_finish": [],
      "requires_flags": []
    },
    {
      "scene_id": "story_06_orc_battle",
      "node_id": "dungeon_orc_guardians",
      "trigger_event": "orc_guard_duo_started",
      "speaker_id": "player",
      "dialogue": {
        "ms": "Tunggu masa yang sesuai untuk mengelak.",
        "en": "Watch for an opening and dodge."
      },
      "skippable": true,
      "once_per_story": true,
      "actions_on_finish": [],
      "requires_flags": []
    },
    {
      "scene_id": "story_07_orc_clear",
      "node_id": "dungeon_orc_guardians",
      "trigger_event": "room_clear",
      "speaker_id": "player",
      "dialogue": {
        "ms": "Aku berjaya melepasi pengawal Orc.",
        "en": "I made it past the Orc guards."
      },
      "skippable": true,
      "once_per_story": true,
      "actions_on_finish": [
        "commit_room_clear:dungeon_orc_guardians"
      ],
      "requires_flags": []
    },
    {
      "scene_id": "story_08_gauntlet_intro",
      "node_id": "dungeon_deadly_gauntlet",
      "trigger_event": "room_entry",
      "speaker_id": "player",
      "dialogue": {
        "ms": "Perangkap lantai dan musuh serentak? Aku perlu berhati-hati.",
        "en": "Floor traps and enemies together? I need to stay alert."
      },
      "skippable": true,
      "once_per_story": true,
      "actions_on_finish": [],
      "requires_flags": []
    },
    {
      "scene_id": "story_09_gauntlet_wave_two",
      "node_id": "dungeon_deadly_gauntlet",
      "trigger_event": "gauntlet_wave_2_started",
      "speaker_id": "player",
      "dialogue": {
        "ms": "Mereka semakin ramai. Jangan terperangkap!",
        "en": "More enemies are coming. Don’t get trapped!"
      },
      "skippable": true,
      "once_per_story": true,
      "actions_on_finish": [],
      "requires_flags": []
    },
    {
      "scene_id": "story_10_gauntlet_switches",
      "node_id": "dungeon_deadly_gauntlet",
      "trigger_event": "gauntlet_wave_1_cleared",
      "speaker_id": "player",
      "dialogue": {
        "ms": "Tiga suis ini mungkin membuka pintu.",
        "en": "These three switches might open the gate."
      },
      "skippable": true,
      "once_per_story": true,
      "actions_on_finish": [],
      "requires_flags": []
    },
    {
      "scene_id": "story_11_gauntlet_switch_1",
      "node_id": "dungeon_deadly_gauntlet",
      "trigger_event": "gauntlet_switch_1_activated",
      "speaker_id": "player",
      "dialogue": {
        "ms": "Suis 1 telah diaktifkan.",
        "en": "Switch 1 activated."
      },
      "skippable": true,
      "once_per_story": true,
      "actions_on_finish": [
        "persist:gauntlet_switch_1_activated"
      ],
      "requires_flags": []
    },
    {
      "scene_id": "story_12_gauntlet_switch_2",
      "node_id": "dungeon_deadly_gauntlet",
      "trigger_event": "gauntlet_switch_2_activated",
      "speaker_id": "player",
      "dialogue": {
        "ms": "Suis 2 telah diaktifkan.",
        "en": "Switch 2 activated."
      },
      "skippable": true,
      "once_per_story": true,
      "actions_on_finish": [
        "persist:gauntlet_switch_2_activated"
      ],
      "requires_flags": []
    },
    {
      "scene_id": "story_13_gauntlet_switch_3",
      "node_id": "dungeon_deadly_gauntlet",
      "trigger_event": "gauntlet_switch_3_activated",
      "speaker_id": "player",
      "dialogue": {
        "ms": "Suis 3 telah diaktifkan.",
        "en": "Switch 3 activated."
      },
      "skippable": true,
      "once_per_story": true,
      "actions_on_finish": [
        "persist:gauntlet_switch_3_activated"
      ],
      "requires_flags": []
    },
    {
      "scene_id": "story_14_gauntlet_clear",
      "node_id": "dungeon_deadly_gauntlet",
      "trigger_event": "room_clear",
      "speaker_id": "player",
      "dialogue": {
        "ms": "Ketiga-tiga suis aktif. Kebuk Kristal menanti.",
        "en": "All three switches are active. The Crystal Vault awaits."
      },
      "skippable": true,
      "once_per_story": true,
      "actions_on_finish": [
        "commit_room_clear:dungeon_deadly_gauntlet"
      ],
      "requires_flags": []
    },
    {
      "scene_id": "story_15_vault_entry",
      "node_id": "dungeon_crystal_vault",
      "trigger_event": "room_entry",
      "speaker_id": "player",
      "dialogue": {
        "ms": "Heart of Eldoria! Tetapi tiga meterai mengunci kuasanya.",
        "en": "The Heart of Eldoria! But three seals are binding its power."
      },
      "skippable": true,
      "once_per_story": true,
      "actions_on_finish": [
        "activate_checkpoint_before_warlord"
      ],
      "requires_flags": []
    },
    {
      "scene_id": "story_16_seal_1",
      "node_id": "dungeon_crystal_vault",
      "trigger_event": "crystal_seal_1_disabled",
      "speaker_id": "player",
      "dialogue": {
        "ms": "Meterai 1 telah dimusnahkan!",
        "en": "Seal 1 has been disabled!"
      },
      "skippable": true,
      "once_per_story": true,
      "actions_on_finish": [
        "persist:crystal_seal_1_disabled"
      ],
      "requires_flags": []
    },
    {
      "scene_id": "story_17_seal_2",
      "node_id": "dungeon_crystal_vault",
      "trigger_event": "crystal_seal_2_disabled",
      "speaker_id": "player",
      "dialogue": {
        "ms": "Meterai 2 telah dimusnahkan!",
        "en": "Seal 2 has been disabled!"
      },
      "skippable": true,
      "once_per_story": true,
      "actions_on_finish": [
        "persist:crystal_seal_2_disabled"
      ],
      "requires_flags": []
    },
    {
      "scene_id": "story_18_seal_3",
      "node_id": "dungeon_crystal_vault",
      "trigger_event": "crystal_seal_3_disabled",
      "speaker_id": "player",
      "dialogue": {
        "ms": "Meterai 3 telah dimusnahkan!",
        "en": "Seal 3 has been disabled!"
      },
      "skippable": true,
      "once_per_story": true,
      "actions_on_finish": [
        "persist:crystal_seal_3_disabled"
      ],
      "requires_flags": []
    },
    {
      "scene_id": "story_19_warlord_intro",
      "node_id": "dungeon_crystal_vault",
      "trigger_event": "three_seals_disabled",
      "speaker_id": "warlord",
      "dialogue": {
        "ms": "Kamu telah memecahkan meterai itu. Sekarang hadapilah aku!",
        "en": "You have broken the seals. Now face me!"
      },
      "skippable": true,
      "once_per_story": true,
      "actions_on_finish": [
        "begin_boss_phase_1"
      ],
      "requires_flags": []
    },
    {
      "scene_id": "story_20_warlord_phase2",
      "node_id": "dungeon_crystal_vault",
      "trigger_event": "warlord_hp_half",
      "speaker_id": "warlord",
      "dialogue": {
        "ms": "Aku belum tewas! Rasai kekuatan Panglima Orc!",
        "en": "I am not defeated! Feel the Warlord’s might!"
      },
      "skippable": true,
      "once_per_story": true,
      "actions_on_finish": [
        "begin_boss_phase_2"
      ],
      "requires_flags": []
    },
    {
      "scene_id": "story_21_warlord_defeated",
      "node_id": "dungeon_crystal_vault",
      "trigger_event": "warlord_defeated",
      "speaker_id": "player",
      "dialogue": {
        "ms": "Penjaga kristal telah tewas. Sekarang, Heart of Eldoria.",
        "en": "The crystal guardian is defeated. Now, the Heart of Eldoria."
      },
      "skippable": true,
      "once_per_story": true,
      "actions_on_finish": [
        "commit_boss_defeat"
      ],
      "requires_flags": []
    },
    {
      "scene_id": "story_22_heart_pickup",
      "node_id": "dungeon_crystal_vault",
      "trigger_event": "heart_of_eldoria_collected",
      "speaker_id": "player",
      "dialogue": {
        "ms": "Aku dah dapat kristal! Aku mesti pulang segera.",
        "en": "I have the crystal! I must return at once."
      },
      "skippable": true,
      "once_per_story": true,
      "actions_on_finish": [
        "commit_heart_pickup"
      ],
      "requires_flags": []
    },
    {
      "scene_id": "story_23_village_attacked",
      "node_id": "village_under_attack",
      "trigger_event": "village_state_under_attack",
      "speaker_id": "rowan",
      "dialogue": {
        "ms": "Kampung diserang! Bawa kristal ke altar berhampiran perigi!",
        "en": "The village is under attack! Bring the crystal to the altar beside the well!"
      },
      "skippable": true,
      "once_per_story": true,
      "actions_on_finish": [
        "commit_village_invasion"
      ],
      "requires_flags": []
    },
    {
      "scene_id": "story_24_village_goblins",
      "node_id": "village_under_attack",
      "trigger_event": "village_blockade_goblins_cleared",
      "speaker_id": "player",
      "dialogue": {
        "ms": "Jalan masuk sudah selamat.",
        "en": "The northern road is clear."
      },
      "skippable": true,
      "once_per_story": true,
      "actions_on_finish": [
        "commit_blockade_clear:village_blockade_goblins"
      ],
      "requires_flags": []
    },
    {
      "scene_id": "story_25_village_mixed",
      "node_id": "village_under_attack",
      "trigger_event": "village_blockade_mixed_cleared",
      "speaker_id": "player",
      "dialogue": {
        "ms": "Aku semakin hampir ke dataran kampung.",
        "en": "I am getting closer to the village square."
      },
      "skippable": true,
      "once_per_story": true,
      "actions_on_finish": [
        "commit_blockade_clear:village_blockade_mixed"
      ],
      "requires_flags": []
    },
    {
      "scene_id": "story_26_village_orc",
      "node_id": "village_under_attack",
      "trigger_event": "village_blockade_orc_cleared",
      "speaker_id": "player",
      "dialogue": {
        "ms": "Laluan ke altar sudah terbuka!",
        "en": "The path to the altar is open!"
      },
      "skippable": true,
      "once_per_story": true,
      "actions_on_finish": [
        "commit_blockade_clear:village_blockade_orc"
      ],
      "requires_flags": []
    },
    {
      "scene_id": "story_27_restore",
      "node_id": "village_restored",
      "trigger_event": "crystal_restored",
      "speaker_id": "rowan",
      "dialogue": {
        "ms": "Cahaya Kristal Eldoria telah kembali. Terima kasih kerana menyelamatkan kampung kami!",
        "en": "The Heart of Eldoria shines again. Thank you for saving our village!"
      },
      "skippable": true,
      "once_per_story": true,
      "actions_on_finish": [
        "commit_restoration",
        "play_ending_once"
      ],
      "requires_flags": []
    }
  ],
  "quests": [
    {
      "quest_id": "quest_enter_dungeon",
      "title": {
        "ms": "Jejaki Kristal Eldoria",
        "en": "Find the Lost Crystal"
      },
      "required_flags": [
        "dungeon_unlocked"
      ],
      "next_node_id": "dungeon_goblin_ambush",
      "reward_once": true
    },
    {
      "quest_id": "quest_goblin",
      "title": {
        "ms": "Serangan Hendap Goblin",
        "en": "Goblin Ambush"
      },
      "required_flags": [
        "goblin_room_cleared"
      ],
      "next_node_id": "dungeon_orc_guardians",
      "reward_once": true
    },
    {
      "quest_id": "quest_orc",
      "title": {
        "ms": "Pengawal Orc",
        "en": "Orc Guardians"
      },
      "required_flags": [
        "orc_room_cleared"
      ],
      "next_node_id": "dungeon_deadly_gauntlet",
      "reward_once": true
    },
    {
      "quest_id": "quest_gauntlet",
      "title": {
        "ms": "Ujian Laluan Maut",
        "en": "The Deadly Gauntlet"
      },
      "required_flags": [
        "gauntlet_room_cleared"
      ],
      "next_node_id": "dungeon_crystal_vault",
      "reward_once": true
    },
    {
      "quest_id": "quest_seals",
      "title": {
        "ms": "Pecahkan Tiga Meterai",
        "en": "Disable the Three Seals"
      },
      "required_flags": [
        "crystal_seal_1_disabled",
        "crystal_seal_2_disabled",
        "crystal_seal_3_disabled"
      ],
      "next_node_id": "dungeon_crystal_vault",
      "reward_once": true
    },
    {
      "quest_id": "quest_boss",
      "title": {
        "ms": "Tewaskan Panglima Orc",
        "en": "Defeat the Orc Warlord"
      },
      "required_flags": [
        "warlord_defeated"
      ],
      "next_node_id": "dungeon_crystal_vault",
      "reward_once": true
    },
    {
      "quest_id": "quest_heart",
      "title": {
        "ms": "Dapatkan Heart of Eldoria",
        "en": "Claim the Heart of Eldoria"
      },
      "required_flags": [
        "heart_of_eldoria_collected"
      ],
      "next_node_id": "village_under_attack",
      "reward_once": true
    },
    {
      "quest_id": "quest_village_defense",
      "title": {
        "ms": "Selamatkan Kampung Eldoria",
        "en": "Defend Eldoria Village"
      },
      "required_flags": [
        "village_blockade_goblins_cleared",
        "village_blockade_mixed_cleared",
        "village_blockade_orc_cleared"
      ],
      "next_node_id": "village_under_attack",
      "reward_once": true
    },
    {
      "quest_id": "quest_restore",
      "title": {
        "ms": "Pulihkan Kristal Eldoria",
        "en": "Restore the Crystal"
      },
      "required_flags": [
        "crystal_restored"
      ],
      "next_node_id": "village_restored",
      "reward_once": true
    }
  ],
  "initial": {
    "schema_version": 4,
    "world_state": "peaceful",
    "node_id": "village_peaceful",
    "last_safe_checkpoint_id": null,
    "quest_flags": {
      "dungeon_unlocked": false,
      "goblin_room_cleared": false,
      "orc_room_cleared": false,
      "gauntlet_room_cleared": false,
      "crystal_seal_1_disabled": false,
      "crystal_seal_2_disabled": false,
      "crystal_seal_3_disabled": false,
      "warlord_defeated": false,
      "heart_of_eldoria_collected": false,
      "village_state_under_attack": false,
      "village_blockade_goblins_cleared": false,
      "village_blockade_mixed_cleared": false,
      "village_blockade_orc_cleared": false,
      "crystal_restored": false
    },
    "rooms": {
      "dungeon_goblin_ambush": {
        "cleared": false,
        "reward_claimed": false
      },
      "dungeon_orc_guardians": {
        "cleared": false,
        "reward_claimed": false
      },
      "dungeon_deadly_gauntlet": {
        "cleared": false,
        "reward_claimed": false
      },
      "dungeon_crystal_vault": {
        "cleared": false,
        "reward_claimed": false
      }
    },
    "encounters": {
      "goblin_wave_1": {
        "cleared": false
      },
      "goblin_wave_2": {
        "cleared": false
      },
      "orc_guard_duo": {
        "cleared": false
      },
      "gauntlet_wave_1": {
        "cleared": false
      },
      "gauntlet_wave_2": {
        "cleared": false
      },
      "warlord_boss_wave": {
        "cleared": false
      },
      "village_blockade_goblins": {
        "cleared": false
      },
      "village_blockade_mixed": {
        "cleared": false
      },
      "village_blockade_orc": {
        "cleared": false
      }
    },
    "boss": {
      "id": "orc_warlord",
      "defeated": false,
      "phase_last_entered": 1
    },
    "quest_items": {
      "heart_of_eldoria": {
        "ever_collected": false,
        "currently_carried": false,
        "placed_on_altar": false
      }
    },
    "gauntlet_switches": {
      "gauntlet_switch_1_activated": false,
      "gauntlet_switch_2_activated": false,
      "gauntlet_switch_3_activated": false
    },
    "checkpoint": null,
    "one_time_event_ledger": [],
    "cutscene_seen_ids": [],
    "last_committed_revision": 0
  }
};
