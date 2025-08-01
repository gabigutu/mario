export interface Entity {
    posOx: number;
    posOy: number;

    tileWidth: number;
    tileHeight: number;

    facedRight: boolean;

    moveIncrement: number;

    tileCol: number;
    noTilesCol: number;

    tileRow: number;
    noTilesRow: number;

}
