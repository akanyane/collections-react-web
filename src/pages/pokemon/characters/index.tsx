import axios from "axios";
import { useEffect, useState } from "react";
import { Card } from "../../../components/card";
import { Pagination } from "../../../components/pagination";
import { SearchBar } from "../../../components/searchBar";
import { addCharacter } from "../../../redux/actions/pokemon";
import { useAppDispatch } from "../../../redux/hooks";
import type { PokemonCharacter } from "../../../types";
import { capitalize, getPokemonImage } from "../../../utils/pokemon";
import { Loading } from "../../loading";
import { Cards, Container } from "./styles";

interface PokemonPage {
  next: string | null;
  previous: string | null;
  results: PokemonCharacter[];
}

export const PokemonCharacters = () => {
  const dispatch = useAppDispatch();

  const [characters, setCharacters] = useState<PokemonCharacter[]>([]);
  const [currentPage, setCurrentPage] = useState(
    "https://pokeapi.co/api/v2/pokemon?offset=0&limit=20",
  );
  const [nextPage, setNextPage] = useState<string | null>(null);
  const [previousPage, setPreviousPage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    axios
      .get<PokemonPage>(currentPage, { signal: controller.signal })
      .then((res) => {
        setNextPage(res.data.next);
        setPreviousPage(res.data.previous);
        setCharacters(res.data.results);
        setLoading(false);
      })
      .catch((error) => {
        if (!axios.isCancel(error)) setLoading(false);
      });
    return () => controller.abort();
  }, [currentPage]);

  const filteredCharacters = characters.filter((character) =>
    character.name.toLowerCase().includes(search.toLowerCase()),
  );

  const gotoNextPage = () => {
    if (nextPage) setCurrentPage(nextPage);
  };

  const gotoPreviousPage = () => {
    if (previousPage) setCurrentPage(previousPage);
  };

  if (loading) return <Loading />;

  return (
    <Container>
      <SearchBar onChange={(e) => setSearch(e.target.value)} />

      <Cards>
        {filteredCharacters.map((character) => (
          <Card
            name={capitalize(character.name)}
            img={getPokemonImage(character.url)}
            button="Favourite"
            key={character.name}
            onClick={() => dispatch(addCharacter(character))}
          />
        ))}
      </Cards>

      <Pagination
        next={gotoNextPage}
        previous={gotoPreviousPage}
        hasNext={nextPage !== null}
        hasPrevious={previousPage !== null}
      />
    </Container>
  );
};
