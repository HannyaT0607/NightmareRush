# Nightmare Rush 夢魘快打

![Nightmare Rush](cover.png)

**[▶ Play in the browser 直接開來玩](https://hannyat0607.github.io/NightmareRush/)**

A pixel-art beat 'em up set on a rainy street in Taiwan. An office worker who has spent years swallowing his feelings walks back through the places he came from, and finds four masks: Joy, Rage, Sorrow and Mirth.

像素風橫版動作遊戲，場景是下著雨的台灣街頭。一個習慣把情緒吞下去的上班族，在夜裡走回從前的街道、學校和老家，一張一張找回喜、怒、哀、樂四張面具。

The story deals with bullying and domestic abuse. 故事內容涉及霸凌與家庭暴力。

Finish the story to unlock Endless Mode: a boss every five waves, and a choice of boosts along the way.
破關後會開放無限模式：每五波一個頭目，途中可以挑選加成。

## Controls 操作

| | Keyboard 鍵盤 | Touch 觸控 |
|---|---|---|
| Move 移動 | `WASD` / arrows 方向鍵, double-tap to run 連按兩下跑 | Stick 搖桿 |
| Attack 攻擊 | `J` / `Z`, add a direction for a different combo 加方向會打出不同連段 | Hit 攻 |
| Dodge 閃避 | `K` | Dodge 閃 |
| Switch mask 換面 | Hold `I` + direction 按住再推方向 | Hold Mask 按住換面 |
| Skill 技（連段收尾） | `Space` 空白鍵, press it after 2 or 3 hits 打兩三下之後再按 | Skill 技 |
| Test tools 測試按鈕 | `F1` | |

Each mask has its own job, and the right switch lands an extra relay attack:
每張面具各有分工，換到對的那一張就會多出一記「接力」：

- **Joy 喜**: opener, launches enemies 起手，把人帶上天
- **Rage 怒**: finisher, can't launch but smashes anyone airborne or trapped 終結，自己打不上去，專打浮空和被關住的人
- **Sorrow 哀**: control, slows, holds enemies up and traps them 控場，讓人變慢、托在空中、關起來
- **Mirth 樂**: air combat, follows enemies up 空戰，跟著敵人上天

There is no jump button. In the air, dodge becomes an air dash.
沒有跳躍鍵，在空中按閃避是衝刺。

Build a combo, then finish it with Skill: the hit count, the direction and the masks you used decide which finisher comes out. Landing combo hits fills the emotion bar, and finishers spend it.
先打連段，再用「技」收尾：打了幾下、推哪個方向、用過哪些面具，都會決定收尾是哪一招。情緒條靠連段累積，靠收尾技花掉。

Keys can be changed in the settings. The panel on the right always lists what each input will do next.
鍵盤按鍵可以在設定裡改。畫面右側會列出現在每個按鍵接下去會出哪一招。

The language follows your browser. Change it from the title screen or the settings.
語言會跟著瀏覽器，也可以在首頁右上角或設定裡切換。

## Run it locally 在自己電腦上跑

No build step. Serve the folder with any static server, for example:
不用編譯，用任何靜態伺服器開啟資料夾就好，例如：

```
python3 -m http.server 8000
```

Then open 然後開啟 <http://localhost:8000>.

## Credits 素材來源

- **Cubic 11** font by ACh-K, free font licence ([text](licenses/Cubic11.txt)); subset included 收錄子集
- **Yuji Syuku** font by Yuji Kataoka and Kinuta Font Factory, SIL Open Font License 1.1 ([text](licenses/YujiSyuku-OFL.txt)); subset included 收錄子集
- Instrument samples 樂器取樣: **VSCO 2 Community Edition** and **VCSL**, Versilian Studios / Sam Gossner, CC0
- **Battle Theme A** by cynicmusic, CC0
- Erik Satie, *Gymnopédie No. 1*, and the Westminster chimes: public domain 公有領域
