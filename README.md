# Three.js Programming Final
Created for my "Intro to Programming" final school project.
Action fighter with basic movement, abilities, and gameplay.
FFA and 1v1 gamemodes, with support for locally hosted servers.

### How to Play
<details>
<summary><b>FFA</b></summary>

- Player 1:
    - Click `Host FFA` in the main menu.
    - Copy the room code using the `Copy Code` button in the top right.
    - Give that code to a friend to play with.
- Player 2 *(or more)*: 
    - Paste the code you got into the `Room Code` text box in the main menu.
    - Press the `Join` button.
- Done! *<small>*controls below*</small>

</details>

<details>
<summary><b>1v1</b></summary>

- * Player 1:
   * Click `Copy Code` in the main menu.
  * Give that code to the friend you want to 1v1.
* Player 2: 
  * Paste the code you got into the `Player Code` text box in the main menu.
  * Press the `1v1` button.
* Player 1:
   * Click `Accept` on the invite pop-up in the top right.
* Done! *<small>*controls below*</small>

</details>

### Controls
|Action|Keybind|
----|--
| Movement   | WASD      |
| Jump           | Space          |
| Dash   | Q      |
| Ground Pound   | E |
| Fireball               | F  |
| Leaderboard                       | Tab   |

## How it was Made
Over the span of around a month, I learned how to use Three.js, PeerJS, HTML, and CSS to create this project. It took a fair bit of effort especially since I haven't used JavaScript a lot.
For reference, I've done programming for ~5 years as of today, however this was almost entirely in Luau in the Roblox Studio engine. I've used JavaScript before to create a few discord bots, and some other random projects, but this was the largest project I've done *so far*.

### AI Usage
In all honesty, there was AI used to make this project. Starting out I knew exactly nothing about Three.js or PeerJS. Additionally, I've never used HTML, CSS, or JavaScript for web development before either.

Here's every way I used AI and why:
* Learning resources: I used it to learn about Three.js and PeerJS and how to use them. While I used the PeerJS documenation as well, sometimes I didn't fully understand it or how to implement a given mechanic, so I asked for a suggestion. A lot of the time I came up with one myself since unfortunately, it sucks at coming up with ideas.
* Learning languages: I used it to learn how to use HTML to create the UI in game, along with CSS to style it to make it not an eyesore to look at. I did this since I had no experience in either of these languages beforehand, so it helped me understand how different aspects of both of the languages worked along with best practices.
* Prototyping: I used it to prototype different ideas quicker, such as the first implementation of the explosion effect was made with AI to test P2P networking. This effect was changed and edited by me later, but the original prototype was made with AI.

***P.S.***
For those of you reading this considering using AI to create projects or programs, I don't encourage you to make things entirely based on AI code and ideas. Please come up with your own ideas, and make your own projects. I personally recommend using it for helping understand languages and resources/libraries you're using to create said projects.  
<small>*This does not mean "Booo, screw AI, it sucks," simply use it sparingly and try to make your projects have actual human life behind them, don't just add to the internet's ever-growing pile of AI slop, please.*</small>

## Resources
* [Three.js](https://threejs.org/tsl/) (TSL) used for 3D rendering.
* [PeerJS](https://peerjs.com/) used for P2P (peer-to-peer) connection and networking.

## Tools
* [VSCode](https://code.visualstudio.com/) for coding the project.
  * [Live Server Extension](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) for rapid update/playtesting loop.
* [GitHub](https://github.com) for saving and site hosting.
  * [Git for VSCode](https://git-scm.com/book/en/v2/Appendix-A:-Git-in-Other-Environments-Git-in-Visual-Studio-Code) to modify and commit files in VSCode.