import { Entity } from "./entity";

export interface Player extends Entity {

    score: number;
    canJump: boolean;

}

