import type { ChangeEvent } from "react";
import { Container, Input } from "./styles";

interface SearchBarProps {
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

export const SearchBar = ({ onChange }: SearchBarProps) => {
  return (
    <Container>
      <Input onChange={onChange} placeholder="Search Character" />
    </Container>
  );
};
