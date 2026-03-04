declare global {
  type GpsEntry = {
    ID?: number;
    LATITUDE: number;
    LONGITUDE: number;
    TOURID: number;
    RECORDTIME?: Date;
  };

  type PostEntry = {
    LATITUDE: number;
    LONGITUDE: number;
    TOURID: number;
    RECORDTIME?: string;
  }

  type coord = {
    latitude: number;
    longitude: number;
  }
}

export {};