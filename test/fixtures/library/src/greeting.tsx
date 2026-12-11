export interface GreetingProps {
  name: string;
}

export function Greeting(props: GreetingProps) {
  return <p>Hello {props.name}</p>;
}
