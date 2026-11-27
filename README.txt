ELDORIA · THE CRYSTAL TRIALS
Playable HTML5 Canvas source and local web build

Extract the entire ZIP. Open a terminal in the Eldoria folder containing index.html.
Run: python -m http.server 8000
Visit http://localhost:8000 in your browser. No install, compilation or debug flag is required.
Use the same browser, port and hostname for continuing a local save. Existing saves persist on the site origin where they were created. The private staging origin has its own local saves.

New Game starts Mission 1. Complete Sir Aldric's training and speak to Elric. After reaching the northern Forest Gate, interact to enter the Dungeon. In a completed Mission 1 save, Continue and interact at the same gate. Defeat enemies, use the switches and break the seals. After defeating the Warlord, collect the Heart and use the north door. Fight south through the original Village and place the Heart beside the well.

Move with WASD/arrows, run with Shift, attack with J/Space, dodge with Q/K and interact with E. I opens the bag, Tab the journal, and Escape pauses. On a phone use the joystick and on-screen buttons in landscape. Default language is Bahasa Melayu. Choose English in Settings.

Developer summary
game.js connects trials to the original game loop, renderer, combat combo, NPCs, menus, input, HUD, gate, inventory, audio and canonical save key. actors.js loads production Orc sheets and the supplied Goblin clips. trials.js runs scene transitions, enemies and waves, puzzles, traps, story events, checkpoints, idempotent rewards, the invasion and restoration. trials-enemies.js controls enemy navigation, telegraphs, directional hit tests, damage, summons and boss phases. trials-art.js draws and caches the room art. trial-data.js is a build-time projection of the v1.3 kit. Localized quest text comes from the storyboard. The original Village, tavern and side-quest source remain in this project.

The four arenas use eight world pixels per blueprint tile to match the original movement speeds, camera and melee ranges. Mandatory encounter counts, starting health and room rewards use the supplied definitions. During the invasion villagers take shelter off screen. Defeat resets an unfinished encounter at a safe checkpoint. Each cleared room pays its reward once. The vault grants 70 gold and requires separate crystal interaction. See ASSETS.txt and TESTS.txt for audit details and limitations.
