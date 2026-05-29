/** Tests for stats functions and Express routes. */

const request = require("supertest");
const app = require("./app");
const { parseNums, mean, median, mode } = require("./stats");

// ============================================
// Stats function tests
// ============================================

describe("parseNums", () => {
  test("converts a clean comma-separated string", () => {
    expect(parseNums("1,2,3")).toEqual([1, 2, 3]);
  });

  test("handles negatives and decimals", () => {
    expect(parseNums("-1,2.5,0")).toEqual([-1, 2.5, 0]);
  });

  test("throws on empty/missing input", () => {
    expect(() => parseNums("")).toThrow("nums are required");
    expect(() => parseNums(undefined)).toThrow("nums are required");
  });

  test("throws on non-numeric items", () => {
    expect(() => parseNums("foo,2,3")).toThrow("foo is not a number");
  });
});

describe("mean", () => {
  test("computes average of integers", () => {
    expect(mean([1, 3, 5, 7])).toBe(4);
  });

  test("works for a single value", () => {
    expect(mean([10])).toBe(10);
  });

  test("handles negatives", () => {
    expect(mean([-2, 2])).toBe(0);
  });
});

describe("median", () => {
  test("odd length returns middle value", () => {
    expect(median([1, 3, 5])).toBe(3);
  });

  test("even length averages the two middle values", () => {
    expect(median([1, 2, 3, 4])).toBe(2.5);
  });

  test("works on unsorted input", () => {
    expect(median([5, 1, 3])).toBe(3);
  });
});

describe("mode", () => {
  test("returns the most frequent value", () => {
    expect(mode([1, 2, 2, 3])).toBe(2);
  });

  test("works when all values are unique", () => {
    expect(mode([1, 2, 3])).toBe(1); // first wins on tie
  });

  test("handles repeated value at the end", () => {
    expect(mode([1, 2, 3, 3, 3])).toBe(3);
  });
});

// ============================================
// Route tests
// ============================================

describe("GET /mean", () => {
  test("returns the mean for valid input", async () => {
    const res = await request(app).get("/mean?nums=1,3,5,7");
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({
      response: { operation: "mean", value: 4 },
    });
  });

  test("400 when nums missing", async () => {
    const res = await request(app).get("/mean");
    expect(res.statusCode).toBe(400);
    expect(res.body.error.message).toMatch(/required/);
  });

  test("400 when a value is not a number", async () => {
    const res = await request(app).get("/mean?nums=foo,2,3");
    expect(res.statusCode).toBe(400);
    expect(res.body.error.message).toMatch(/foo is not a number/);
  });
});

describe("GET /median", () => {
  test("returns the median", async () => {
    const res = await request(app).get("/median?nums=1,2,3,4,5");
    expect(res.body.response).toEqual({ operation: "median", value: 3 });
  });
});

describe("GET /mode", () => {
  test("returns the mode", async () => {
    const res = await request(app).get("/mode?nums=1,2,2,3,3,3");
    expect(res.body.response).toEqual({ operation: "mode", value: 3 });
  });
});

describe("GET /all", () => {
  test("returns mean, median, and mode together", async () => {
    const res = await request(app).get("/all?nums=1,2,2,3,4");
    expect(res.body.response).toMatchObject({
      operation: "all",
      mean: 2.4,
      median: 2,
      mode: 2,
    });
  });
});
