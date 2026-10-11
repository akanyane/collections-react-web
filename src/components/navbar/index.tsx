import { Link } from "react-router";
import {
  Container,
  PageLink,
  PageLinks,
  Pokemon,
  RickAndMorty,
  Title1,
  Title2,
} from "./styles";

export const Navbar = () => {
  return (
    <Container>
      <Pokemon>
        <Title1>Pokémon</Title1>
        <PageLinks>
          <Link to="/pokemon-characters">
            <PageLink> Characters </PageLink>
          </Link>
          <Link to="/favorite-pokemon-characters">
            <PageLink> Favourites </PageLink>
          </Link>
        </PageLinks>
      </Pokemon>
      <RickAndMorty>
        <Title2>Rick and Morty</Title2>
        <PageLinks>
          <Link to="/rick-and-morty-characters">
            <PageLink> Characters </PageLink>
          </Link>
          <Link to="/favorite-rick-and-morty-characters">
            <PageLink> Favourites </PageLink>
          </Link>
        </PageLinks>
      </RickAndMorty>
    </Container>
  );
};
