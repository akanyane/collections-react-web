import { Card } from "../../../components/card";
import { removeRickAndMortyCharacter } from "../../../redux/actions/rickAndMorty";
import { useAppDispatch, useAppSelector } from "../../../redux/hooks";
import { Cards, Container } from "./styles";

export const RickAndMortyFavourites = () => {
  const characters = useAppSelector((state) => state.RickAndMortyReducer);
  const dispatch = useAppDispatch();

  return (
    <Container>
      <Cards>
        {characters.map((character) => (
          <Card
            name={character.name}
            button="Remove"
            img={character.image}
            key={character.id}
            onClick={() => dispatch(removeRickAndMortyCharacter(character))}
          />
        ))}
      </Cards>
    </Container>
  );
};
