# Arcade

Nine small games in one 8-bit arcade. You can win my projects as plushies, and my skills as snacks.

**[Play it in your browser](https://www.yudiya.my.id/arcade)**

![The arcade: a neon sign, and nine machines on a colorful carpet with their screens lit](docs/arcade.webp)

|     | Game | What you do | Coins |
| :-: | ---- | ----------- | ----- |
| <img src="public/images/arcade/samurai-duel.png" width="72" alt=""> | **Samurai Duel** | Fight the computer on three levels, or a friend on the same keyboard | Win 1 to 3 |
| <img src="public/images/arcade/brick-breaker.png" width="72" alt=""> | **Brick Breaker** | Break walls of skills and free the projects behind them | Win 1 for each of 5 levels |
| <img src="public/images/arcade/tic-tac-toe.png" width="72" alt=""> | **Ultimate Tic-Tac-Toe** | Play nine boards inside one big board, against the computer or a friend | Win 1 to 3 |
| <img src="public/images/arcade/code-typer.png" width="72" alt=""> | **Code Typer** | Type real lines from my projects, or tap them piece by piece on a phone | Win 1 to 3 |
| <img src="public/images/arcade/bug-squash.png" width="72" alt=""> | **Bug Squash** | Tap the bugs that crawl over real code, and leave the good code alone | Win up to 3 |
| <img src="public/images/arcade/plushie-memory.png" width="72" alt=""> | **Plushie Memory** | Open two capsules at a time and find the pairs | Win 1 to 3 |
| <img src="public/images/arcade/project-quiz.png" width="72" alt=""> | **Project Quiz** | Answer five questions about what I built | Win 1 for each right answer |
| <img src="public/images/arcade/claw-machine.png" width="72" alt=""> | **Claw Machine** | Grab a plushie. Each one is a project | Costs 1 |
| <img src="public/images/arcade/vending-machine.png" width="72" alt=""> | **Vending Machine** | Pick a snack. Each one is a skill, and shows the projects I used it in | Costs 1 |

![Four of the games: a sword fight at sunset, a wall of bricks with the names of skills, a claw that carries a plushie, and a keyboard under a piece of code](docs/games.webp)

## How it works

- **The rules don't know the screen.** Every game is plain TypeScript in `src/lib/arcade`, and gets its dice from outside. So a test can play the same match twice, or hundreds of different ones in a few seconds.
- **The claw machine doesn't cheat.** The plushies are soft balls that fall, roll and pile up, in 120 small steps a second. How long the claw holds one depends on how well you aimed. In simulated games, a good aim wins about 8 of 10 times, and a careless one about half of the time.
- **Neither does the fighting game.** The computer has the same buttons as you, and sees your sword as late as a person would.
- **On hard, Tic-Tac-Toe looks up to eight moves ahead.** It skips the moves that can't change the result, and stops after 30,000 positions, so it stays quick on a phone.
- **Nothing gets skipped in Brick Breaker.** It moves in 240 steps a second, so that even the fastest ball can't jump over a brick.
- **The coins need no account.** They are saved in the browser of the visitor. It is a game, and nobody pays real money.
- **The sounds are off at first.** Nothing is downloaded until somebody turns them on. All 28 of them are 198 kB together.
- **Everybody can play.** All games work with a mouse, a finger and a keyboard, and are calmer for people who asked their device for less motion.

| Folder | What is in it |
| ------ | ------------- |
| `src/lib/arcade/` | The rules, the drawing on the canvas, the coins and the sounds |
| `src/components/arcade/` | The machines and the room around them |
| `src/data/` | The projects, skills, questions, levels and pieces of code |
| `src/app/` | The pages |
| `public/` | The pictures and the sounds |
| `tests/` | The tests |

## Run it

You need [Node.js](https://nodejs.org) 22.13 or newer.

```sh
npm install
npm run dev
```

Then open http://localhost:3000.

## Tests

`npm test` plays all nine games without a browser. Among other things, it checks that:

- the computer in Samurai Duel is harder to beat on every level, for a beginner, for somebody who only hits the button, and for somebody who is good
- nobody gets stuck without a move in 3,000 random games of Tic-Tac-Toe
- the claw machine is fair, never loses a plushie, and can be emptied
- every level of Brick Breaker can be won, and the last one is harder than the first
- every piece of code fits on the smallest phone and can be typed on a normal keyboard
- damaged or made-up saves don't break anything

## Change the prizes

- **Projects and plushies:** `src/data/projects.ts`, and one drawing of 20 × 20 pixels for each in `public/images/arcade/plushies.png`. The order of the drawings is in `src/data/arcade.ts`.
- **Skills and snacks:** `src/data/skills.ts`, and one drawing of 16 × 20 pixels for each in `public/images/arcade/snacks.png`.
- **Questions:** `src/data/quiz.ts`. The first answer is the right one, and the game mixes them.
- **Code and levels:** `src/data/bugSquash.ts`, `src/data/codeTyper.ts` and `src/data/brickBreaker.ts`.

The arcade online is a part of [my portfolio](https://github.com/yudiyahrian/portofolio). Its games are the same files as here, so a change can be copied from one to the other. Only the list of projects is shorter here.

## Built with

[Next.js](https://nextjs.org), [React](https://react.dev), [TypeScript](https://www.typescriptlang.org) and [Tailwind CSS](https://tailwindcss.com). There is no game engine: three of the games draw on a canvas, and the others are normal parts of the page.

The two fighters are [Martial Hero](https://luizmelo.itch.io/martial-hero) and [Martial Hero 2](https://luizmelo.itch.io/martial-hero-2) by LuizMelo. The typefaces are [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P) and [Inter](https://rsms.me/inter).
