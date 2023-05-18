import { Route, Routes } from "react-router-dom";
import {Navbar} from "./components/navbar";
import {GlobalStyle} from "./globalStyles";
import {PokemonCharacters} from "./pages/pokemon/characters";
import {PokemonFavourites} from './pages/pokemon/favourites';
import {RickAndMortyCharacters} from "./pages/rickAndMorty/characters";
import {RickAndMortyFavourites} from "./pages/rickAndMorty/favourites";


function App() {
  return (
    <>
      <GlobalStyle/> 
      <Navbar /> 

      <Routes>
        {/* <Route index element={<h1>HOME</h1>}/> */}
        <Route path="/pokemon-characters" element={<PokemonCharacters/>}/>
        <Route path="/favorite-pokemon-characters" element={<PokemonFavourites />}/>
        <Route path="/rick-and-morty-characters" element={<RickAndMortyCharacters/>}/>
        <Route path="/favorite-rick-and-morty-characters" element={<RickAndMortyFavourites />}/>
        {/* <Route exact path="/rick-and-morty-characters" element={<RickAndMortyCharacters />}/> */}
        {/* <Route  path="/favorite-rick-and-morty-characters">
          <RickAndMortyFavourites />
        </Route>
        <Route  path="/pokemon-characters">
          <PokemonCharacters/>
        </Route>
        <Route  path="/favorite-pokemon-characters"> r
          <PokemonFavourites />
        </Route> */}
      </Routes>
    </>
  );
}

export default App;
