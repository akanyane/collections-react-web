import { Card } from "../../../components/card";
import { removeCharacter } from "../../../redux/actions/pokemon";
import { useAppDispatch, useAppSelector } from "../../../redux/hooks";
import { capitalize, getPokemonImage } from "../../../utils/pokemon";
import { Cards, Container } from "./styles";

export const PokemonFavourites = () => {
  const pokemons = useAppSelector((state) => state.PokemonReducer);
  const dispatch = useAppDispatch();

  return (
    <Container>
      <Cards>
        {pokemons.map((character) => (
          <Card
            name={capitalize(character.name)}
            img={getPokemonImage(character.url)}
            button="Remove"
            key={character.name}
            onClick={() => dispatch(removeCharacter(character))}
          />
        ))}
      </Cards>
    </Container>
  );
};
