import wall from "../src/wall";
import { emptyWallBrick } from "../src/constants";

const E = emptyWallBrick;

const emptyWall = (numColumns: number, numRows: number) =>
  new wall({ numColumns, numRows, initWallHeight: 0, initWallPropability: 0 });

test("wall has the requested size", () => {
  const w = new wall({ numColumns: 6, numRows: 8, initWallHeight: 1, initWallPropability: 0.5 });
  expect(w.numColumns).toEqual(6);
  expect(w.numRows).toEqual(8);
  expect(w.getWall().length).toEqual(8);
  expect(w.getWall().every((row) => row.length === 6)).toBe(true);
});

test("initWall fills only the bottom rows", () => {
  const w = new wall({
    numColumns: 5,
    numRows: 5,
    initWallHeight: 2,
    initWallPropability: 0.2,
    random: () => 0.5,
  });
  const rows = w.getWall();
  expect(rows.slice(0, 3).flat().every((b) => b === E)).toBe(true);
  for (const row of rows.slice(3)) {
    expect(row.filter((b) => b === E)).toHaveLength(1);
  }
});

test("a dense starting wall leaves a gap in every obstacle row", () => {
  const w = new wall({
    numColumns: 4,
    numRows: 5,
    initWallHeight: 3,
    initWallPropability: 0,
    random: () => 0.99,
  });
  for (const row of w.getWall().slice(2)) {
    expect(row).toHaveLength(4);
    expect(row[3]).toBe(E);
  }
  expect(w.check4CompletedRows()).toBe(0);
});

test("reset leaves no completed rows even when every cell rolls a brick", () => {
  const w = emptyWall(4, 4);
  w.random = () => 0.25;
  w.reset(2);
  for (const row of w.getWall().slice(2)) {
    expect(row[1]).toBe(E);
    expect(row.filter((b) => b !== E)).toHaveLength(3);
  }
  expect(w.check4CompletedRows()).toBe(0);
});

test.each([0, 1])("a %i-column wall keeps its width when random returns 1", (numColumns) => {
  const random = jest.fn(() => 1);
  const w = new wall({
    numColumns,
    numRows: 2,
    initWallHeight: 2,
    initWallPropability: 0,
    random,
  });
  for (const row of w.getWall()) {
    expect(row).toEqual(Array(numColumns).fill(E));
  }
  if (numColumns === 0) expect(random).not.toHaveBeenCalled();
  expect(w.check4CompletedRows()).toBe(0);
});

test("a row with a gap keeps its original bricks without another random draw", () => {
  const rolls = [0.9, 0.5, 0.1, 0.9, 0.5];
  const random = jest.fn(() => rolls.shift()!);
  const w = new wall({
    numColumns: 3,
    numRows: 1,
    initWallHeight: 1,
    initWallPropability: 0.2,
    random,
  });
  expect(w.getWall()[0].map((b) => b !== E)).toEqual([true, false, true]);
  expect(random).toHaveBeenCalledTimes(5);
});

test("a completed row is removed and rows above move down", () => {
  const w = emptyWall(3, 3);
  w.wall = [
    [1, E, E],
    [E, 4, E],
    [2, 2, 2],
  ];
  expect(w.check4CompletedRows()).toEqual(1);
  expect(w.getWall()).toEqual([
    [E, E, E],
    [1, E, E],
    [E, 4, E],
  ]);
});

test("two completed rows are both removed", () => {
  const w = emptyWall(2, 4);
  w.wall = [
    [E, E],
    [3, E],
    [1, 1],
    [2, 2],
  ];
  expect(w.check4CompletedRows()).toEqual(2);
  expect(w.getWall()).toEqual([
    [E, E],
    [E, E],
    [E, E],
    [3, E],
  ]);
});

test("addRow adds an empty row on top and deleteRow keeps numRows in sync", () => {
  const w = emptyWall(3, 3);
  w.wall[2] = [1, 1, E];
  w.addRow();
  expect(w.numRows).toEqual(4);
  expect(w.getWall()[0]).toEqual([E, E, E]);
  expect(w.getWall()[3]).toEqual([1, 1, E]);
  w.deleteRow();
  expect(w.numRows).toEqual(3);
  expect(w.getWall().length).toEqual(3);
  expect(w.getWall()[2]).toEqual([1, 1, E]);
});

test("setRows keeps the bottom of the wall", () => {
  const w = emptyWall(2, 3);
  w.wall[2] = [5, 5];
  w.setRows(5);
  expect(w.getWall().length).toEqual(5);
  expect(w.getWall()[4]).toEqual([5, 5]);
});
