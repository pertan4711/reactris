import { wallModelType } from "./modeltypes";
import block from "./block";
import {
  blocks,
  emptyWallBrick,
  initWallColor,
  initWallRandomColor,
} from "./constants";

export default class wall {
  numColumns: number;
  numRows: number;
  wall: number[][];
  initWallHeight: number;
  initWallPropability: number;
  random: () => number;

  constructor(wall: wallModelType) {
    this.random = wall.random ?? Math.random;
    this.numColumns = wall.numColumns;
    this.numRows = wall.numRows;
    this.initWallHeight = wall.initWallHeight;
    this.initWallPropability = wall.initWallPropability;

    this.wall = this.initWall(
      wall.numColumns,
      wall.numRows,
      wall.initWallHeight
    );
  }

  reset(height: number) {
    this.wall = this.initWall(this.numColumns, this.numRows, height);
  }

  initWall(columns: number, rows: number, height: number) {
    let tempWall = [];

    // Build empty wall
    for (let y = 0; y < rows - height; y++) {
      let row = [];
      for (let x = 0; x < columns; x++) {
        row.push(emptyWallBrick);
      }
      tempWall.push(row);
    }

    // Build wall consisting of bricks
    for (let y = rows - height + 1; y <= rows; y++) {
      let row = [];
      for (let x = 0; x < columns; x++) {
        this.random() > this.initWallPropability
          ? row.push(
              initWallRandomColor
                ? Math.floor(this.random() * blocks.length)
                : initWallColor
            )
          : row.push(emptyWallBrick);
      }
      if (columns > 0 && !row.includes(emptyWallBrick)) {
        const index = Math.floor(this.random() * columns);
        row[Math.max(0, Math.min(index, columns - 1))] = emptyWallBrick;
      }
      tempWall.push(row);
    }

    return tempWall;
  }

  /// Return Wall as an two-dimensional array there every position is either
  /// -1 which means empty or positive number of a brick of type 'BlockType' with color etc
  getWall(): number[][] {
    return this.wall;
  }

  addColumn() {
    this.numColumns++;
    for (let row = 0; row < this.numRows; row++) {
      this.wall[row].push(emptyWallBrick);
    }
  }

  deleteColumn() {
    this.numColumns--;
    for (let row = 0; row < this.numRows; row++) {
      this.wall[row].pop();
    }
  }

  buildWall() {
    const oldWall = this.wall;
    const oldRows = oldWall.length;
    const tempWall: number[][] = [];
    for (let y = 0; y < this.numRows; y++) {
      const row: number[] = [];
      // Bottom-anchor: map new row y to old row counting from the bottom,
      // so growing the board adds empty rows on top and shrinking drops
      // rows from the top (the active play area at the bottom survives).
      const oldY = oldRows - (this.numRows - y);
      for (let x = 0; x < this.numColumns; x++) {
        if (
          oldY >= 0 &&
          oldY < oldRows &&
          x < oldWall[oldY].length &&
          oldWall[oldY][x] !== emptyWallBrick
        ) {
          row.push(oldWall[oldY][x]);
        } else {
          row.push(emptyWallBrick);
        }
      }
      tempWall.push(row);
    }
    this.wall = tempWall;
  }

  setColumn(col: number) {
    this.numColumns = col;
    this.buildWall();
  }

  setRows(rows: number) {
    this.numRows = rows;
    this.buildWall();
  }

  addRow() {
    let newrow: number[] = [];
    for (let col = 0; col < this.numColumns; col++) {
      newrow.push(emptyWallBrick);
    }
    this.numRows++;
    this.wall.unshift(newrow);
  }

  deleteRow() {
    if (this.numRows <= 1) return;
    this.numRows--;
    this.wall.shift();
  }

  addBlock(block: block) {
    if (block !== null) {
      var bricks = block.getBrickPosition();
      bricks.forEach((brick) => {
        this.wall[brick.pY][brick.pX] = block.blockIndex;
        // console.log(
        //   "wall[" + brick.pY + "][" + brick.pX + "]: " + block.blockIndex
        // );
      });
    }
  }

  check4CompletedRows(): number {
    let completeRows = 0;
    for (let row = 0; row < this.numRows; row++) {
      for (let col = 0; col < this.numColumns; col++) {
        let wallbrick = this.wall[row][col];
        if (wallbrick === emptyWallBrick) {
          break;
        } else {
          if (col >= this.numColumns - 1) {
            // Whole row - Remove and increment local counter
            this.deleteCompletedRow(row);
            completeRows++;
          }
        }
      }
    }

    return completeRows;
  }

  // Remove whole row and move all above row one step down
  deleteCompletedRow(rowToDelete: number) {
    for (let row = rowToDelete - 1; row >= 0; row--) {
      for (let col = 0; col < this.numColumns; col++) {
        this.wall[row + 1][col] = this.wall[row][col];
      }
    }
    for (let col = 0; col < this.numColumns; col++) {
      this.wall[0][col] = emptyWallBrick;
    }
  }
}
