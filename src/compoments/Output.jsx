import React from "react";
import "./Output.css";

const Output = ({ output }) => {
  return (
    <div
      className="outputText"
      aria-label="Previous calculation"
      aria-live="polite"
    >
      {output}
    </div>
  );
};

export default Output;