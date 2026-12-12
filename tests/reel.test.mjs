import { test } from "node:test";
import assert from "node:assert/strict";
import { pickWinner, planSpin, resultRows, visibleRows } from "../src/features/wheel/reel.ts";
import wheel, { editParticipants, finishSpin, setParticipants, startSpin } from "../src/slices/wheelSlice.ts";

test("the first and last rows stay in order for every possible result", () => {
  for (const size of [2, 3, 5, 11, 40, 100, 1000]) {
    for (const from of [0, Math.floor(size / 2), size - 1]) {
      for (let winner = 0; winner < size; winner++) {
        const { steps, indexAt } = planSpin(size, from, winner);
        assert.ok(steps >= 36 && steps <= 44);
        for (let offset = -3; offset <= 3; offset++) {
          assert.equal(indexAt(offset), (from + offset + size * 2) % size);
          assert.equal(indexAt(steps + offset), (winner + offset + size * 2) % size);
        }
      }
    }
  }
});

test("a large draw only renders seven rows and stops on the selected entry", () => {
  const { steps, indexAt } = planSpin(100_000, 321, 99_999);
  for (let position = 0; position <= steps; position += 0.25) {
    const rows = visibleRows(position, indexAt);
    assert.equal(rows.length, 7);
    assert.ok(rows.every(row => row.index >= 0 && row.index < 100_000));
  }
  const center = visibleRows(steps, indexAt)[3];
  assert.equal(center.index, 99_999);
  assert.equal(center.style.opacity, 1);
});

test("the random draw retries values outside the last complete interval", t => {
  const draws = [0xffffffff, 2];
  t.mock.method(crypto, "getRandomValues", data => {
    data[0] = draws.shift();
    return data;
  });
  assert.equal(pickWinner(3), 2);
  assert.equal(draws.length, 0);
  assert.throws(() => pickWinner(0), RangeError);
});

test("the winner is displayed separately and cannot be drawn again", () => {
  const names = ["Вера", "Дима", "Лена", "Стас"];
  let state = wheel(undefined, setParticipants(names));
  const winners = [];
  for (const index of [1, 2, 0, 0]) {
    const expected = state.participants[index];
    state = wheel(state, startSpin());
    assert.equal(state.winner, null);
    state = wheel(state, finishSpin(index));
    assert.equal(state.winner, expected);
    winners.push(expected);
    assert.deepEqual(state.participants, names.filter(name => !winners.includes(name)));
    assert.equal(wheel(state, finishSpin(index)), state);
  }
  assert.equal(new Set(winners).size, names.length);
  assert.equal(wheel(state, startSpin()), state);
  const fresh = wheel(state, editParticipants());
  assert.equal(fresh.winner, null);
  assert.equal(wheel(fresh, setParticipants(["Лена"])).phase, "editing");
  assert.equal(wheel(fresh, setParticipants(names)).phase, "ready");
});

test("all tickets for a winning name leave together and editing keeps only remaining entries", () => {
  let state = wheel(undefined, setParticipants(["Анна", "Борис", "АННА", "Вера", "Анна"]));
  state = wheel(wheel(state, startSpin()), finishSpin(2));
  assert.equal(state.winner, "АННА");
  assert.deepEqual(state.participants, ["Борис", "Вера"]);
  assert.equal(state.participants[state.centerIndex], "Вера");
  state = wheel(wheel(state, startSpin()), finishSpin(1));
  state = wheel(state, editParticipants());
  assert.deepEqual(state.participants, ["Борис"]);
  state = wheel(state, setParticipants(state.participants));
  assert.equal(state.phase, "ready");
  state = wheel(wheel(state, startSpin()), finishSpin(0));
  assert.equal(state.winner, "Борис");
  assert.deepEqual(state.participants, []);
});

test("the result reserves the center for the winner, including an empty remaining list", () => {
  for (const size of [0, 1, 2, 3, 5, 6, 50]) {
    const rows = resultRows(size, Math.max(0, size - 1));
    const center = rows.find(row => row.step === 0);
    assert.equal(center.index, -1);
    assert.equal(center.style.opacity, 1);
    const remaining = rows.filter(row => row.step !== 0).map(row => row.index);
    assert.equal(remaining.length, Math.min(6, size));
    assert.equal(new Set(remaining).size, remaining.length);
    assert.ok(remaining.every(index => index >= 0 && index < size));
  }
});
