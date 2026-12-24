import test from "node:test";
import assert from "node:assert/strict";
import { races, model } from "../race-model.js";

const results = [
  [1000, 58.1, 33.1, 3], [1600, 95.1, 35.7, 14.4], [1600, 94.5, 35.4, 0.2],
  [1800, 110.1, 37.6, 16.8], [2000, 121.4, 37.1, 6, 59.8], [2400, 147.8, 37.1, 9.6, 61.2],
  [2200, 132, 35.9, 3.6], [3000, 185.2, 35.2, -3],
];
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + " != " + b);
assert.equal(races.length, results.length);
for (const [index, race] of races.entries()) {
  test(race.name, () => {
    const [metres, time, last, margin, split] = results[index];
    const { runners, duration, course, speed } = model(race);
    const [him, rival, bowgun] = runners;
    close(him.finish, time);
    close(him.at(time), metres);
    close(him.at(time - last), metres - 600);
    close(race.gap, margin);
    if (split) close(him.at(split), 1000);
    if (rival && margin > 0) {
      close(metres - rival.at(time), margin);
      close(rival.finish, time + margin / speed(time));
    }
    if (index === 7) {
      close(bowgun.at(59.7), 1000);
      close(bowgun.finish, 187.8);
      close(rival.finish, 185);
    }
    for (const runner of runners) {
      close(runner.at(0), 0);
      close(runner.at(runner.finish), metres);
      for (let i = 1; i <= duration * 100; i++) {
        const step = runner.at(i / 100) - runner.at((i - 1) / 100);
        assert.ok(step >= 0 && step <= 0.2, runner.name + " at " + i / 100);
      }
    }
    for (let i = 1; i < time * 100; i++) {
      const t = i / 100;
      const d = him.at(t);
      if (index === 7) {
        assert.equal(d > bowgun.at(t), d > course.downhill);
        assert.equal(d < rival.at(t), d > 2900);
      } else if (rival) assert.ok(d > rival.at(t));
    }
    function gapAt(mark, other, expected) {
      let lo = 0, hi = time;
      for (let i = 0; i < 48; i++) {
        const mid = (lo + hi) / 2;
        if (him.at(mid) < mark) lo = mid;
        else hi = mid;
      }
      close(mark - other.at(hi), expected);
    }
    if (index === 5) gapAt(course.first, rival, 6);
    if (index === 6) gapAt(course.downhill, rival, 2.4);
    if (index === 7) {
      gapAt(course.downhill, bowgun, 0);
      gapAt(2900, rival, 0);
    }
    const a = course.point(metres);
    const b = course.point(metres - course.lap);
    for (const key of ["x", "y", "z"]) close(a[key], b[key]);
  });
}
