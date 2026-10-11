import { Button, Container } from "./styles";

interface PaginationProps {
  next: () => void;
  previous: () => void;
  hasNext: boolean;
  hasPrevious: boolean;
}

export const Pagination = ({
  next,
  previous,
  hasNext,
  hasPrevious,
}: PaginationProps) => {
  return (
    <Container>
      <Button type="button" onClick={previous} disabled={!hasPrevious}>
        Previous
      </Button>
      <Button type="button" onClick={next} disabled={!hasNext}>
        Next
      </Button>
    </Container>
  );
};
