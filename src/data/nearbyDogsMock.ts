export interface DogLocation {
  parkName: string;
  distance: number; // miles
}

export interface NearbyDog {
  id: string;
  name: string;
  breed: string;
  location: DogLocation;
}

export const nearbyDogsMock: NearbyDog[] = [
  {
    id: '1',
    name: 'Buddy',
    breed: 'Golden Retriever',
    location: { parkName: 'Riverside Park', distance: 0.3 },
  },
  {
    id: '2',
    name: 'Luna',
    breed: 'Husky',
    location: { parkName: 'Oak Grove Dog Park', distance: 1.2 },
  },
  {
    id: '3',
    name: 'Max',
    breed: 'Labrador',
    location: { parkName: 'Riverside Park', distance: 0.5 },
  },
  {
    id: '4',
    name: 'Daisy',
    breed: 'Corgi',
    location: { parkName: 'Sunset Meadows', distance: 2.1 },
  },
  {
    id: '5',
    name: 'Cooper',
    breed: 'Beagle',
    location: { parkName: 'Oak Grove Dog Park', distance: 1.8 },
  },
  {
    id: '6',
    name: 'Bella',
    breed: 'Poodle',
    location: { parkName: 'Riverside Park', distance: 0.7 },
  },
  {
    id: '7',
    name: 'Rocky',
    breed: 'German Shepherd',
    location: { parkName: 'Pine View Recreation', distance: 3.4 },
  },
  {
    id: '8',
    name: 'Chloe',
    breed: 'Shih Tzu',
    location: { parkName: 'Sunset Meadows', distance: 2.5 },
  },
];
