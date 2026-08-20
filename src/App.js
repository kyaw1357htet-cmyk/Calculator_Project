import "./App.css";
import Button from "./compoments/Button";
import Input from "./compoments/Input";
import Output from "./compoments/Output";

import { useState } from "react";

function App() {
  const [output, setOuputValue] = useState(0);
  const [input, setInputValue] = useState(0);

  function clickEventHandling(value) {
    setInputValue(value);
    if (value === "C") {
      setInputValue(0);
      setOuputValue(0);
    } else if (value === "Back") {

      //input == 'Back' ? setInputValue(0) : setInputValue(input + value)

      input.length == 1 ? setInputValue(0) :       setInputValue(input.slice(0, input.length-1))
    }
    else if(value == '='){
      setInputValue(eval(input));
      setOuputValue(input);
    }
    else{
      input == 0 ? setInputValue(value) : setInputValue(input + value);
      //input == '00' ? setInputValue(value) : setInputValue(input + value);
    }
  }
  console.log("output", output);
  console.log("input", input);
  return (
    <div className="container">
      <div className="calculator_frame">
        <Output output={output} />
        <Input input={input} />
        <Button clickEventHandling={clickEventHandling} />
      </div>
    </div>
  );
}

export default App;
