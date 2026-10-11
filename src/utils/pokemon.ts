export const getPokemonImage = (url: string) => {
  const parts = url.split("/");
  const id = parts[parts.length - 2];
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
};

export const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);
