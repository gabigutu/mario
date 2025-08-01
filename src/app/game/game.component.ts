import { Component, HostListener } from '@angular/core';
import { Player } from '../model/player';
import { Skeleton } from '../model/skeleton';

@Component({
  selector: 'app-game',
  imports: [],
  templateUrl: './game.component.html',
  styleUrl: './game.component.css'
})
export class GameComponent {

  player = {} as Player;
  skeletons: Skeleton[] = [];
  BOARD_WIDTH = 800;
  JUMP_STEPS = 5;
  JUMP_DURATION = 100;
  FPS = 5;

  ngOnInit() {
    this.generatePlayer();
    this.generateSkeletons();

    this.gameplay();
  }

  generatePlayer() {
    this.player.posOx = 50;
    this.player.posOy = 500;
    this.player.tileWidth = 64;
    this.player.tileHeight = 64;
    this.player.facedRight = true;
    this.player.moveIncrement = 5;
    this.player.tileCol = 0;
    this.player.noTilesCol = 9;
    this.player.tileRow = 3;
    this.player.noTilesRow = 4;

    this.player.canJump = true;
  }

  generateSkeletons(num = 2) {
    for (let i = 0; i < num; i++) {
      this.skeletons[i] = {} as Skeleton;
      this.skeletons[i].posOx = this.rnd(this.player.posOx + 2 * this.player.tileWidth, this.BOARD_WIDTH - 64);
      this.skeletons[i].posOy = 500;
      this.skeletons[i].tileWidth = 64;
      this.skeletons[i].tileHeight = 64;
      this.skeletons[i].facedRight = Math.random() > 0.5 ? true : false;
      this.skeletons[i].moveIncrement = this.rnd(3, 8);
      this.skeletons[i].tileCol = 0;
      this.skeletons[i].noTilesCol = 9;
      this.skeletons[i].tileRow = this.skeletons[i].facedRight ? 3 : 1;
      this.skeletons[i].noTilesRow = 4;
    }
  }

  rnd(leftLimit: number, rightLimit: number = this.BOARD_WIDTH) {
    return Math.round(Math.random() * (rightLimit - leftLimit) + leftLimit);
  }

  @HostListener('document:keydown', ['$event'])
  keyDown(event: KeyboardEvent) {
    switch (event.code) {
      case 'ArrowRight':
        this.movePlayer(true);
        break;
      case 'ArrowLeft':
        this.movePlayer(false);
        break;
      case 'Space':
        this.playerJumps();
        break;
    }
  }

  async playerJumps() {
    if (this.player.canJump == false) {
      return;
    }
    this.player.canJump = false;
    const oldOyPos = this.player.posOy;
    const jumpHeight = this.player.tileHeight * 1.5;
    for (let i = 0; i < this.JUMP_STEPS; i++) {
      this.player.posOy -= jumpHeight / this.JUMP_STEPS;
      await this.sleep(20 * (i + 1)); // 20, 40, 60, 80, 100
    }
    setTimeout(() => {
      this.player.posOy = oldOyPos;
      this.player.canJump = true;
    }, this.JUMP_DURATION);
  }

  sleep(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  movePlayer(toRight = true) {
    switch (toRight) {
      case true: // move to the right
        if (!this.player.facedRight) {
          this.facePlayerToRight(true);
        }
        if (this.player.posOx + this.player.moveIncrement > this.BOARD_WIDTH - this.player.tileWidth) {
          return;
        }
        this.player.posOx += this.player.moveIncrement;
        this.player.tileCol++;
        if (this.player.tileCol >= this.player.noTilesCol) {
          this.player.tileCol = 0;
        }
        break;
      default: // move to the left
        if (this.player.facedRight) {
          this.facePlayerToRight(false);
        }
        if (this.player.posOx - this.player.moveIncrement < 0) {
          return;
        }
        this.player.posOx -= this.player.moveIncrement;
        this.player.tileCol++;
        if (this.player.tileCol >= this.player.noTilesCol) {
          this.player.tileCol = 0;
        }

    }
  }

  moveSkeleton(index: number, toRight = true) {
    switch (toRight) {
      case true: // move to the right
        if (!this.skeletons[index].facedRight) {
          this.faceSkeletonToRight(index, true);
        }
        if (this.skeletons[index].posOx + this.skeletons[index].moveIncrement > this.BOARD_WIDTH - this.skeletons[index].tileWidth) {
          return;
        }
        this.skeletons[index].posOx += this.skeletons[index].moveIncrement;
        this.skeletons[index].tileCol++;
        if (this.skeletons[index].tileCol >= this.skeletons[index].noTilesCol) {
          this.skeletons[index].tileCol = 0;
        }
        break;
      default: // move to the left
        if (this.skeletons[index].facedRight) {
          this.faceSkeletonToRight(index, false);
        }
        if (this.skeletons[index].posOx - this.skeletons[index].moveIncrement < 0) {
          return;
        }
        this.skeletons[index].posOx -= this.skeletons[index].moveIncrement;
        this.skeletons[index].tileCol++;
        if (this.skeletons[index].tileCol >= this.skeletons[index].noTilesCol) {
          this.skeletons[index].tileCol = 0;
        }

    }
  }

  faceSkeletonToRight(index: number, toRight = true) {
    this.skeletons[index].facedRight = toRight;
    if (toRight == true) {
      this.skeletons[index].tileRow = 3;
    } else {
      this.skeletons[index].tileRow = 1;
    }
  }

  facePlayerToRight(toRight = true) {
    this.player.facedRight = toRight;
    if (toRight == true) {
      this.player.tileRow = 3;
    } else {
      this.player.tileRow = 1;
    }
  }

  moveSkeletons() {
    for (let i = 0; i < this.skeletons.length; i++) {
      let switchDirection = Math.random(); // [0; 1)
      this.moveSkeleton(i,
        switchDirection < 0.05 ? !this.skeletons[i].facedRight : this.skeletons[i].facedRight);
    }
  }

  moveEnemies() {
    this.moveSkeletons();
    // ... 
  }

  playerCollidesWithSkeleton(index: number) {
    // left margin of skeleton collides with right margin of player?
    if (this.skeletons[index].posOx <= this.player.posOx + this.player.tileWidth && this.skeletons[index].posOx + this.skeletons[index].tileWidth > this.player.posOx + this.player.tileWidth) {
      // player collides with skeleton on right
      if (this.skeletons[index].posOy <= this.player.posOy + this.player.tileHeight) {
        console.log('smashed it');
        return false;
      }
      return true;
    }
    // [S:10]         [P:170]
    //                [P:170][S:170+64]
    // right margin of skeleton collides with left margin of player
    if (this.skeletons[index].posOx + this.skeletons[index].tileWidth >= this.player.posOx && this.skeletons[index].posOx < this.player.posOx) {
      // player collides with skeleton on left
      if (this.skeletons[index].posOy <= this.player.posOy + this.player.tileHeight) {
        console.log('smashed it 2');
        return false;
      }
      return true;
    }
    //           [S:170-64][P:170]
    //                [P:170]         [S:200]
    // top margin of skeleton collides with bottom margin of player
    return false;
  }

  checkPlayerCollisions() {
    for (let i = 0; i < this.skeletons.length; i++) {
      if (this.playerCollidesWithSkeleton(i)) {
        console.log('collision with skeleton');
      }
    }
  }

  checkCollisions() {
    this.checkPlayerCollisions();
    // ...
  }

  gameplay() {
    setInterval(() => {
      // move enemies
      this.moveEnemies();
      this.checkCollisions();
    }, 1000 / this.FPS);
  }

}
