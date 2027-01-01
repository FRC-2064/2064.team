import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const quiz = readFileSync(new URL("../public/scripts/pathfinder-quiz.js", import.meta.url), "utf8");

function takeQuiz(choices) {
  const buttons = [];
  const elements = {
    answers: {
      set textContent(_) { buttons.length = 0; },
      appendChild(button) { buttons.push(button); },
    },
    retake: null,
  };
  const document = {
    getElementById(id) {
      if (!(id in elements)) elements[id] = { style: {} };
      return elements[id];
    },
    createElement() {
      return { addEventListener(event, handler) { this[event] = handler; } };
    },
  };

  runInNewContext(quiz, { document });
  for (const choice of choices) buttons[Number(choice) - 1].click();
  return elements["result-title"].textContent;
}

// One-based answer positions, choosing programming when the preferred track is absent.
test.each([
  ["Advanced CAD", "11211111111111111111"],
  ["Advanced Fabrication", "22122222222222222222"],
  ["Software and Controls", "33333333333333333333"],
  ["Media and NEMO", "33334343343434434343"],
  ["Strategy and scouting", "44443434434343343444"],
])("consistently choosing %s recommends that track", (title, choices) => {
  expect(takeQuiz(choices)).toBe(title);
});

test("CAD wins a tie with fabrication at 27/59 each", () => {
  expect(takeQuiz("11211111122322222223")).toBe("Advanced CAD");
});

test("media at 14/23 beats programming at 36/60 despite overlapping media options", () => {
  expect(takeQuiz("33334343343431131343")).toBe("Media and NEMO");
});
