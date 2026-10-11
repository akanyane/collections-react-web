import { Button, Container, Img, Name } from "./styles";

interface CardProps {
  name: string;
  img: string;
  button: string;
  onClick: () => void;
}

export const Card = ({ name, img, button, onClick }: CardProps) => {
  return (
    <Container>
      <Img src={img} alt={name} />
      <Name>{name}</Name>
      <Button type="button" onClick={onClick}>
        {button}
      </Button>
    </Container>
  );
};
