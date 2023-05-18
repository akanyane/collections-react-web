import {Button, Container, Img, Name} from "./styles";

export const Card = (props) => {
    return (
        <Container>
            <Img src={props.img}/>
            <Name>
                {props.name}
            </Name>
            <Button onClick={props.onClick}>
                {props.button}
            </Button>
        </Container>
    )
}

// export const Card = (props) => {
//     return (
//       <div className="max-w-xs rounded overflow-hidden shadow-lg">
//         <img className="w-full" src={props.img} alt={name} />
//         <div className="px-6 py-4">
//           <div className="font-bold text-xl mb-2 text-white">{props.name}</div>
//         </div>
//       </div>
//     );
//   };
