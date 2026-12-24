// Distances in metres, times in seconds. The origin is the finish, heading along +x.
// See docs/design/more-pages.md for the course tables and interpolation assumptions.
export const courses = {
  Chukyo: { lap: 1705.9, straight: 412.5, turn: -1 },
  Tokyo: { lap: 2083.1, straight: 525.9, turn: -1 },
  Nakayama: { lap: 1667.1, straight: 310, turn: 1 },
  "Nakayama outer": { lap: 1839.7, straight: 310, turn: 1 },
  Kyoto: { lap: 1894.3, straight: 403.7, turn: 1 },
};

export const races = [
  // Date, race, course, metres, going, field, gate, time, last 600, signed margin, rival, first 1000.
  ["7 Sep 1991", "Debut", "Chukyo", 1000, "good", 13, 3, 58.1, 33.1, 1.25],
  ["23 Nov 1991", "Allowance", "Tokyo", 1600, "good", 11, 9, 95.1, 35.7, 6],
  ["8 Dec 1991", "Asahi Hai Sansai Stakes", "Nakayama outer", 1600, "good", 8, 4, 94.5, 35.4, "nose", "Yamanin Miracle"],
  ["29 Mar 1992", "Spring Stakes", "Nakayama", 1800, "heavy", 14, 1, 110.1, 37.6, 7],
  ["19 Apr 1992", "Satsuki Sho", "Nakayama", 2000, "good", 17, 4, 121.4, 37.1, 2.5, "Narita Taisei", 59.8],
  ["31 May 1992", "Tokyo Yushun", "Tokyo", 2400, "yielding", 18, 15, 147.8, 37.1, 4, "Rice Shower", 61.2],
  ["18 Oct 1992", "Kyoto Shimbun Hai", "Kyoto", 2200, "good", 10, 10, 132, 35.9, 1.5, "Rice Shower"],
  ["8 Nov 1992", "Kikuka Sho", "Kyoto", 3000, "good", 18, 7, 185.2, 35.2, -1.25, "Rice Shower"],
].map(([date, name, course, metres, going, field, gate, time, last, margin, rival, split]) => ({
  date, name, course, metres, going, field, gate, time, last, margin, rival, split,
  gap: margin === "nose" ? 0.2 : margin * 2.4,
}));

export function smooth(t) {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
}

function between(points, x) {
  for (let i = 1; i < points.length; i++) {
    const [a, y] = points[i - 1];
    const [b, z] = points[i];
    if (x <= b) return y + (z - y) * smooth((x - a) / (b - a));
  }
  return points[points.length - 1][1];
}

export function courseFor(race) {
  const { lap, straight, turn } = courses[race.course];
  const bend = lap / 2 - straight;
  const radius = bend / Math.PI;
  const third = race.metres - lap / 2;
  const downhill = third + bend / 4;
  const heights = {
    Chukyo: [[0, 2], [bend + straight / 2, 3.5], [lap - straight, 0], [lap - 240, 2]],
    Tokyo: [[0, 2.7], [bend + straight / 2, 0.8], [lap / 2, 2.3], [lap - 690, 0], [lap - 460, 0.7], [lap - 300, 2.7]],
    Kyoto: [[0, 0], [bend + straight / 2, 0], [lap / 2, 4.3], [lap / 2 + bend / 2, 0]],
    Nakayama: [[0, 2.2], [bend * 0.45, 5.3], [lap - 180, 0], [lap - 70, 2.2]],
  }[race.course.split(" ")[0]];

  // Offset is positive towards the outside rail. Heading is measured from +x towards +z.
  function point(distance, offset = 0) {
    const s = ((distance - race.metres) % lap + lap) % lap;
    const second = s >= lap / 2;
    const u = second ? s - lap / 2 : s;
    const angle = Math.min(Math.PI, u / radius);
    const sign = second ? -1 : 1;
    const x = (second ? -straight : 0) + sign * ((radius + offset) * Math.sin(angle) - Math.max(0, u - bend));
    const z = turn * (radius - sign * (radius + offset) * Math.cos(angle));
    return { x, y: between(heights, s), z, heading: turn * (angle + (second ? Math.PI : 0)) };
  }
  return { lap, straight, radius, turn, point, third, downhill, first: race.metres - lap };
}

// Cubic Hermite interpolation. Ramp up from rest for three seconds, then blend
// the speeds of adjoining intervals at their shared mark.
function curve(marks) {
  const v = marks[0][1] / (marks[0][0] - 1.5);
  const knots = [[3, 1.5 * v], ...marks];
  const slopes = marks.map(([t, d], i) => (d - knots[i][1]) / (t - knots[i][0]));
  const end = slopes[slopes.length - 1];
  const speeds = slopes.map((s, i) => i ? (s + slopes[i - 1]) / 2 : v).concat(end);
  const [finish, length] = marks[marks.length - 1];
  function distance(t) {
    if (t < 3) return v * t * t / 6;
    for (let i = 0; i < marks.length; i++) {
      const [a, y] = knots[i];
      const [b, z] = marks[i];
      if (t > b) continue;
      const f = (t - a) / (b - a);
      return y + (z - y) * smooth(f) + (b - a) * f * (1 - f) * ((1 - f) * speeds[i] - f * speeds[i + 1]);
    }
    return length + (t - finish) * end;
  }
  return { distance, end };
}

export function model(race) {
  const { metres, time, last, split, rival, gap } = race;
  const course = courseFor(race);
  const kikuka = race.name === "Kikuka Sho";
  const marks = [[time - last, metres - 600], [time, metres]];
  if (split) marks.unshift([split, 1000]);
  // Bowgun's split. Estimate Bourbon three lengths behind him at this instant.
  if (kikuka) marks.unshift([59.7, 1000 - 7.2]);
  const { distance, end } = curve(marks);
  const runners = [];
  function add(name, finish, gaps) {
    runners.push({
      name, finish,
      at(t) {
        if (t >= finish) return metres;
        const d = distance(t);
        return gaps ? d - between(gaps, d) : d;
      },
    });
  }
  add("Mihono Bourbon", time);
  if (rival) {
    const gaps = [[0, 0], [180, 7.2]];
    if (race.name === "Tokyo Yushun") gaps.push([course.first, 6]);
    if (race.name === "Kyoto Shimbun Hai") gaps.push([course.downhill, 2.4]);
    if (kikuka) {
      // Both official times take precedence over converting the published margin.
      gaps.push([2900, 0], [distance(185), distance(185) - metres]);
      add(rival, 185, gaps);
      add("Kyoei Bowgun", 187.8, [[0, 0], [180, -7.2], [distance(59.7), -7.2],
        [course.downhill, 0], [distance(187.8), distance(187.8) - metres]]);
    } else {
      gaps.push([metres, gap]);
      add(rival, time + gap / end, gaps);
    }
  }
  const speed = t => (distance(t + 0.001) - distance(Math.max(0, t - 0.001))) / 0.002;
  return { race, course, runners, speed, duration: Math.max(...runners.map(r => r.finish)) };
}
