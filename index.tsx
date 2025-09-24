// index.tsx
import { h } from "./h";

const Button = ({ label, onclick }: { label: string; onclick: () => void }) => (
  <button onclick={onclick}>{label}</button>
);

const Title = ({ text }: { text: string }) => <h2>{text}</h2>;

const SubTitle = ({ text }: { text: string }) => <h3>{text}</h3>;

const App = (
  <div id="app">
    <Title text="Hello Vanilla TSX" />
    <SubTitle text="This is a subtitle" />
    <p> asdasdasd11111 </p>
    <Button label="Click me" onclick={() => alert("clicked!")} />
  </div>
);

document.body.appendChild(App);
