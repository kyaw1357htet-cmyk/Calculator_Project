import React from "react";
import "./Input.css";

const Input = ({ input }) => {
  return (
    <div
      className="inputText"
      aria-label="Current input"
      role="status"
      aria-live="polite"
    >
      {input}
    </div>
  );
};

export default Input;