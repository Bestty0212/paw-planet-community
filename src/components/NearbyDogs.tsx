import { useMemo } from 'react';
import { nearbyDogsMock, type NearbyDog } from '../data/nearbyDogsMock';
import './NearbyDogs.css';

function sortByDistance(dogs: NearbyDog[]): NearbyDog[] {
  return [...dogs].sort((a, b) => a.location.distance - b.location.distance);
}

function formatDistance(miles: number): string {
  return miles === 1 ? '1.0 mile' : `${miles.toFixed(1)} miles`;
}

const NearbyDogs = () => {
  const sortedDogs = useMemo(() => sortByDistance(nearbyDogsMock), []);

  return (
    <section className="nearby-dogs">
      <h2 className="nearby-dogs__title">Nearby Dogs</h2>
      <ul className="nearby-dogs__list" role="list">
        {sortedDogs.map((dog) => (
          <li key={dog.id} className="nearby-dogs__item">
            <span className="nearby-dogs__icon" aria-hidden>🐕</span>
            <div className="nearby-dogs__info">
              <span className="nearby-dogs__name">{dog.name}</span>
              <span className="nearby-dogs__breed">{dog.breed}</span>
            </div>
            <div className="nearby-dogs__location">
              <span className="nearby-dogs__distance">
                {formatDistance(dog.location.distance)}
              </span>
              <span className="nearby-dogs__park">{dog.location.parkName}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default NearbyDogs;
