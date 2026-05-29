/** Statistics helper functions: mean, median, mode.
 *  Also exports parseNums(), which validates and converts a
 *  comma-separated string of numbers into an array of numbers.
 *  It throws an Error if the string contains a non-number, so
 *  the route handler can catch it and return a 400 response.
 */

/** Convert "1,2,3" -> [1, 2, 3]. Throws on bad input. */
function parseNums(numsString) {
  if (!numsString) {
    throw new Error("nums are required.");
  }

  const result = [];
  for (const item of numsString.split(",")) {
    const n = Number(item);
    if (Number.isNaN(n)) {
      throw new Error(`${item} is not a number.`);
    }
    result.push(n);
  }
  return result;
}

/** Average of all numbers */
function mean(nums) {
  if (nums.length === 0) return 0;
  const sum = nums.reduce((acc, n) => acc + n, 0);
  return sum / nums.length;
}

/** Middle value of sorted nums.
 *  If even length, average of the two middle values. */
function median(nums) {
  if (nums.length === 0) return 0;
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return (sorted[mid - 1] + sorted[mid]) / 2;
  }
  return sorted[mid];
}

/** Most frequently occurring number.
 *  If tie, returns the first one encountered. */
function mode(nums) {
  if (nums.length === 0) return 0;
  const counts = new Map();
  let topValue = nums[0];
  let topCount = 0;

  for (const n of nums) {
    const c = (counts.get(n) || 0) + 1;
    counts.set(n, c);
    if (c > topCount) {
      topCount = c;
      topValue = n;
    }
  }
  return topValue;
}

module.exports = { parseNums, mean, median, mode };
