import axios from "axios";
import { useEffect, useState } from "react";
import { Card } from "../../../components/card";
import { Pagination } from "../../../components/pagination";
import { SearchBar } from "../../../components/searchBar";
import { addRickAndMortyCharacter } from "../../../redux/actions/rickAndMorty";
import { useAppDispatch } from "../../../redux/hooks";
import type { RickAndMortyCharacter } from "../../../types";
import { Loading } from "../../loading";
import { Cards, Container } from "./styles";

interface RickAndMortyPage {
  info: {
    next: string | null;
    prev: string | null;
  };
  results: RickAndMortyCharacter[];
}

export const RickAndMortyCharacters = () => {
  const dispatch = useAppDispatch();

  const [characters, setCharacters] = useState<RickAndMortyCharacter[]>([]);
  const [currentPage, setCurrentPage] = useState(
    "https://rickandmortyapi.com/api/character/?page=1",
  );
  const [nextPage, setNextPage] = useState<string | null>(null);
  const [previousPage, setPreviousPage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    axios
      .get<RickAndMortyPage>(currentPage, { signal: controller.signal })
      .then((res) => {
        setNextPage(res.data.info.next);
        setPreviousPage(res.data.info.prev);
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
            name={character.name}
            button="Favourite"
            img={character.image}
            key={character.id}
            onClick={() => dispatch(addRickAndMortyCharacter(character))}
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
